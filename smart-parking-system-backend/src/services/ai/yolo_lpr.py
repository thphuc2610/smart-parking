"""
=============================================================
 Smart Parking — LPR Worker (Production Grade)
 Pipeline: RTSP → YOLO Plate → 5s OCR Window → Backend
=============================================================
 Trạng thái (State Machine):
   IDLE       → chờ biển số xuất hiện
   COLLECTING → thu thập OCR liên tục trong 5 giây
   COOLDOWN   → nghỉ 5 giây cho xe đi qua, rồi về IDLE
=============================================================
"""

import sys
import os
import time
import argparse
import threading
import base64
import re
from queue import Queue
from collections import Counter

# pyrefly: ignore [missing-import]
import cv2
# pyrefly: ignore [missing-import]
import numpy as np
import requests

# ── Pyrefly / Pylance ignore ─────────────────────────────────
import easyocr          # pyrefly: ignore
from ultralytics import YOLO  # pyrefly: ignore

# ── Tham số dòng lệnh ────────────────────────────────────────
parser = argparse.ArgumentParser()
parser.add_argument('--device', required=True, help='MongoDB Device ID')
parser.add_argument('--direction', default='in', choices=['in', 'out'])
args = parser.parse_args()

DEVICE_ID = args.device
DIRECTION = args.direction

# ── Cấu hình API ─────────────────────────────────────────────
API_BASE_URL  = os.environ.get('AI_API_BASE_URL', 'http://localhost:5000/api/ai')
API_KEY       = os.environ.get('AI_API_KEY', 'smart-parking-ai-secret-key')

# ── Hằng số pipeline ─────────────────────────────────────────
COLLECTION_WINDOW       = 1.0   # giây thu thập OCR tối đa (sẽ gửi sớm nếu tìm được)
COOLDOWN_TIME           = 5.0   # giây nghỉ sau khi chốt + gửi biển số
FRAME_SKIP              = 2     # xử lý 1/2 frame (cân bằng tốc độ vs CPU)
MIN_PLATE_LEN           = 5     # độ dài tối thiểu sau làm sạch (biển VN chuẩn >= 5 ký tự)
MIN_OCR_CONF            = 0.28  # ngưỡng confidence tối thiểu
QUICK_CONFIRM_COUNT     = 2     # nếu cùng 1 biển xuất hiện N lần → gửi ngay không cần đợi
QUICK_CONFIRM_CONF      = 0.50  # confidence để quick-confirm

# ── Load models ───────────────────────────────────────────────
print("INFO: Dang khoi tao He thong LPR (Vehicle + Plate + EasyOCR)...", flush=True)

_model_dir = os.path.join(os.path.dirname(__file__), 'models')
vehicle_model = YOLO(os.path.join(_model_dir, 'yolov8n.pt'))
plate_model   = YOLO(os.path.join(_model_dir, 'yolov8_plate.pt'))

# EasyOCR: chỉ nhận A-Z và 0-9 (loại bỏ hoàn toàn ký tự nhiễu)
ocr_reader = easyocr.Reader(
    ['en'],
    gpu=False,
    verbose=False,
    recognizer=True,
)

VEHICLE_CLASSES = {2: 'car', 3: 'motorcycle', 5: 'bus', 7: 'truck'}


# ═══════════════════════════════════════════════════════════════
#  RTSP Capture (thread riêng, tự kết nối lại)
# ═══════════════════════════════════════════════════════════════
class RTSPCapture:
    def __init__(self, url: str):
        self.url = url
        self.is_file = not (url.startswith('rtsp') or url.startswith('http'))
        self.q: Queue = Queue(maxsize=1 if not self.is_file else 0)
        self.stopped = False
        self.cap = self._open()
        t = threading.Thread(target=self._reader, daemon=True)
        t.start()

    def _open(self):
        os.environ['OPENCV_FFMPEG_CAPTURE_OPTIONS'] = (
            'rtsp_transport;tcp|buffer_size;65536'
        )
        cap = cv2.VideoCapture(self.url, cv2.CAP_FFMPEG)
        cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        return cap

    def _reader(self):
        frame_count = 0
        fails = 0
        while not self.stopped:
            ret, frame = self.cap.read()
            if not ret:
                fails += 1
                if fails == 1:
                    print('[WARN] RTSP mat ket noi, dang thu lai...', flush=True)
                if fails > 15:
                    self.cap.release()
                    time.sleep(2)
                    self.cap = self._open()
                    fails = 0
                else:
                    time.sleep(0.1)
                continue
            fails = 0
            frame_count += 1
            if frame_count % 150 == 0:
                print(f'[INFO] RTSP: {frame_count} frames (OK)', flush=True)
            if not self.is_file:
                if not self.q.empty():
                    try:
                        self.q.get_nowait()
                    except Exception:
                        pass
            self.q.put(frame)

    def read(self):
        try:
            return self.q.get(timeout=2)
        except Exception:
            return None

    def stop(self):
        self.stopped = True
        self.cap.release()


# ═══════════════════════════════════════════════════════════════
#  Tiện ích OCR
# ═══════════════════════════════════════════════════════════════

# ── Thư mục lưu ảnh debug biển số ────────────────────────────
_DEBUG_DIR = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'debug_plates')
os.makedirs(_DEBUG_DIR, exist_ok=True)
_debug_counter = 0


def _crop_and_correct(roi: np.ndarray) -> np.ndarray:
    """
    Cắt chặt và nắn thẳng ảnh biển số:
    1. Phóng to nếu cần (min 120px chiều cao)
    2. CLAHE để tăng tương phản
    3. Phát hiện contour biển số → perspective transform nếu có
    4. Trả về ảnh đã chuẩn hóa
    """
    h, w = roi.shape[:2]

    # Bước 1: Phóng to về chiều cao tối thiểu 150px
    if h < 150:
        scale = 150.0 / h
        roi = cv2.resize(roi, (int(w * scale), int(h * scale)),
                         interpolation=cv2.INTER_CUBIC)
        h, w = roi.shape[:2]

    # Bước 2: Tăng tương phản CLAHE
    lab = cv2.cvtColor(roi, cv2.COLOR_BGR2LAB)
    l_ch, a_ch, b_ch = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(4, 4))
    l_ch = clahe.apply(l_ch)
    roi = cv2.cvtColor(cv2.merge([l_ch, a_ch, b_ch]), cv2.COLOR_LAB2BGR)

    # Bước 3: Thử perspective correction bằng contour
    gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    edged = cv2.Canny(blur, 50, 200)
    contours, _ = cv2.findContours(edged, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    best_rect = None
    best_area = 0
    for cnt in contours:
        peri = cv2.arcLength(cnt, True)
        approx = cv2.approxPolyDP(cnt, 0.02 * peri, True)
        if len(approx) == 4:
            area = cv2.contourArea(approx)
            if area > best_area and area > (h * w * 0.2):
                best_rect = approx
                best_area = area

    if best_rect is not None:
        # Sắp xếp 4 góc: TL, TR, BR, BL
        pts = best_rect.reshape(4, 2).astype(np.float32)
        rect = np.zeros((4, 2), dtype=np.float32)
        s = pts.sum(axis=1)
        rect[0] = pts[np.argmin(s)]   # top-left
        rect[2] = pts[np.argmax(s)]   # bottom-right
        diff = np.diff(pts, axis=1)
        rect[1] = pts[np.argmin(diff)]  # top-right
        rect[3] = pts[np.argmax(diff)]  # bottom-left

        # Tính kích thước output
        wa = np.linalg.norm(rect[1] - rect[0])
        wb = np.linalg.norm(rect[2] - rect[3])
        ha = np.linalg.norm(rect[3] - rect[0])
        hb = np.linalg.norm(rect[2] - rect[1])
        out_w = int(max(wa, wb))
        out_h = int(max(ha, hb))

        if out_w > 0 and out_h > 0:
            dst = np.array([[0, 0], [out_w-1, 0],
                            [out_w-1, out_h-1], [0, out_h-1]], dtype=np.float32)
            M = cv2.getPerspectiveTransform(rect, dst)
            roi = cv2.warpPerspective(roi, M, (out_w, out_h))
            h, w = roi.shape[:2]

    # Bước 4: Scale lên chuẩn 400px chiều rộng (giữ tỷ lệ)
    target_w = 400
    scale = target_w / w
    roi = cv2.resize(roi, (target_w, int(h * scale)), interpolation=cv2.INTER_CUBIC)

    return roi


def _make_variants(roi: np.ndarray, save_debug: bool = True):
    """
    Từ crop biển số → tạo 3 biến thể cho OCR:
    - base   : ảnh màu đã nắn thẳng + phóng to
    - otsu   : nhị phân nền trắng chữ đen
    - otsu_inv: nhị phân đảo (nền tối chữ trắng) — fix 8↔0, 3↔2
    """
    global _debug_counter

    base = _crop_and_correct(roi)

    # Lưu ảnh debug để kiểm tra
    if save_debug:
        _debug_counter += 1
        dbg_path = os.path.join(_DEBUG_DIR, f'plate_{_debug_counter:04d}.jpg')
        cv2.imwrite(dbg_path, base)
        print(f'  [DEBUG] Anh crop bien so: {dbg_path}', flush=True)

    gray = cv2.cvtColor(base, cv2.COLOR_BGR2GRAY)
    k = np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]], dtype=np.float32)
    sharp = cv2.filter2D(gray, -1, k)
    _, otsu = cv2.threshold(sharp, 0, 255,
                            cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    otsu_inv = cv2.bitwise_not(otsu)

    return [otsu, otsu_inv, base]   # luôn thử cả 3



# Map chữ → số tại vị trí digit (0,1,3+)
# Thêm K→4 (4 bị đọc nhầm là K trong một số font biển số)
_L2D = {
    'O':'0', 'I':'1', 'Q':'0', 'A':'4',
    'S':'5', 'B':'8', 'D':'0', 'G':'9',
    'Z':'2', 'K':'4', 'H':'4', 'U':'0',
    'T':'1', 'L':'1', 'J':'1',
}
# Map số → chữ tại vị trí letter (2)
_D2L = {'0':'O','1':'I','4':'A','5':'S','8':'B','9':'G'}



def correct_plate_text(text: str) -> str:
    """
    Sửa lỗi EasyOCR thông minh:
    - Biển dân sự: 2 ký tự đầu là SỐ. Ký tự thứ 3 là CHỮ. Ký tự thứ 4 (không ép, có thể chữ/số). Ký tự thứ 5 trở đi là SỐ.
    - Biển quân đội: 2 ký tự đầu là CHỮ. Ký tự thứ 3 trở đi là SỐ.
    """
    if len(text) < 5:
        return text
    chars = list(text)

    # Nếu 2 ký tự đầu là chữ cái (biển Quân Đội, ví dụ KP1234)
    if (chars[0].isalpha() or chars[0] in _D2L) and (chars[1].isalpha() or chars[1] in _D2L):
        for i in (0, 1):
            if chars[i] in _D2L: chars[i] = _D2L[chars[i]]
        for i in range(2, len(chars)):
            if chars[i] in _L2D: chars[i] = _L2D[chars[i]]
        return ''.join(chars)

    # Nếu là biển thông thường (Dân sự): 2 ký tự đầu phải là SỐ
    for i in (0, 1):
        if chars[i] in _L2D: chars[i] = _L2D[chars[i]]
        
    # Ký tự thứ 3 (index 2) luôn là CHỮ CÁI
    if chars[2] in _D2L: chars[2] = _D2L[chars[2]]

    # KHÔNG ép kiểu cho index 3 (vì có thể là chữ như LD, hoặc số như 15A1)
    
    # Đối với biển dân sự, các ký tự từ index 4 trở đi CHẮC CHẮN LÀ SỐ
    for i in range(4, len(chars)):
        if chars[i] in _L2D: chars[i] = _L2D[chars[i]]

    return ''.join(chars)



def run_ocr(roi: np.ndarray):
    """
    Chạy EasyOCR trên 3 biến thể ảnh (OTSU, OTSU_INV, Color).
    Không early-exit — luôn thử cả 3 và lấy kết quả confidence cao nhất.
    Áp dụng correct_plate_text() sau khi làm sạch.
    """
    best_text = ''
    best_conf = 0.0

    for img in _make_variants(roi):
        results = ocr_reader.readtext(
            img,
            detail=1,
            paragraph=False,
            allowlist='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
        )
        if not results:
            continue

        # Sắp xếp: trên→dưới, trái→phải — đọc biển 2 dòng đúng thứ tự
        try:
            results = sorted(results, key=lambda r: (r[0][0][1], r[0][0][0]))
        except Exception:
            pass

        raw   = ''.join(r[1] for r in results)
        conf  = sum(r[2] for r in results) / len(results)
        
        # Bỏ qua correct_plate_text ép vị trí, chỉ lấy chữ và số
        clean = re.sub(r'[^A-Z0-9]', '', raw.upper())
        clean = correct_plate_text(clean)

        # Chọn kết quả confidence cao nhất trong 3 biến thể
        if len(clean) >= MIN_PLATE_LEN and conf > best_conf:
            best_conf = conf
            best_text = clean

    return best_text, best_conf




def clean_text(text: str) -> str:
    return re.sub(r'[^A-Z0-9]', '', text.upper())


# ═══════════════════════════════════════════════════════════════
#  Kiểm tra hình học biển số (lọc false positive)
# ═══════════════════════════════════════════════════════════════
def is_plate_geometry_valid(px1, py1, px2, py2, fh, fw):
    bw, bh = px2 - px1, py2 - py1
    if bh == 0:
        return False
    aspect = bw / bh
    area   = bw * bh
    # Biển số Việt Nam: 1 hàng (2:1 đến 6:1) hoặc 2 hàng vuông (≈1.0–1.8)
    if not (0.9 <= aspect <= 7.0):   return False
    if area < 1200:                   return False   # quá nhỏ
    if py1 < fh * 0.04:              return False   # logo/chữ trên tường góc trên
    return True


# ═══════════════════════════════════════════════════════════════
#  Gửi kết quả lên backend
# ═══════════════════════════════════════════════════════════════
def encode_image(img: np.ndarray) -> str:
    ok, buf = cv2.imencode('.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 80])
    return base64.b64encode(buf.tobytes()).decode() if ok else ''


def send_to_backend(plate: str, vehicle_type: str,
                    full_img: np.ndarray, plate_img: np.ndarray):
    try:
        payload = {
            'deviceId':         DEVICE_ID,
            'plate':            plate,
            'vehicleType':      vehicle_type,
            'fullImageBase64':  f'data:image/jpeg;base64,{encode_image(full_img)}',
            'plateImageBase64': f'data:image/jpeg;base64,{encode_image(plate_img)}',
            'direction':        DIRECTION,
        }
        headers = {'x-api-key': API_KEY, 'Content-Type': 'application/json'}
        r = requests.post(f'{API_BASE_URL}/detect', json=payload,
                          headers=headers, timeout=3)
        if r.status_code == 200:
            print(f'[OK] Da gui bien so: {plate} ({vehicle_type})', flush=True)
        else:
            print(f'[WARN] Backend tra ve {r.status_code}', flush=True)
    except Exception as e:
        print(f'[WARN] Khong gui duoc backend: {e}', flush=True)


# ═══════════════════════════════════════════════════════════════
#  Lấy cấu hình camera từ backend
# ═══════════════════════════════════════════════════════════════
def get_device_config():
    try:
        headers = {'x-api-key': API_KEY}
        r = requests.get(f'{API_BASE_URL}/config/{DEVICE_ID}',
                         headers=headers, timeout=5)
        return r.json().get('data', {}) if r.status_code == 200 else None
    except Exception:
        return None


# ═══════════════════════════════════════════════════════════════
#  KHỞI ĐỘNG
# ═══════════════════════════════════════════════════════════════
config = get_device_config()
if not config:
    print('ERROR: Khong lay duoc cau hinh thiet bi. Thoat.', flush=True)
    sys.exit(1)

rtsp_url = config.get('rtspUrl', '')
rtsp = RTSPCapture(rtsp_url)

print('✅ LPR SYSTEM READY (Vehicle + Plate + EasyOCR)', flush=True)
print(f'   Device : {DEVICE_ID}', flush=True)
print(f'   Direction: {DIRECTION}', flush=True)
print(f'   RTSP   : {rtsp_url[:40]}...', flush=True)
print(f'   Window : {COLLECTION_WINDOW}s thu thap + {COOLDOWN_TIME}s cooldown', flush=True)

# ═══════════════════════════════════════════════════════════════
#  VÒNG LẶP CHÍNH — State Machine
#
#  STATE = 'IDLE'
#    → Phát hiện biển số hợp lệ
#    → Ghi nhớ frame_number_start, bắt đầu thu thập
#    → STATE = 'COLLECTING'
#
#  STATE = 'COLLECTING'
#    → Liên tục OCR biển số trong COLLECTION_WINDOW giây
#    → Sau 5 giây → chọn kết quả tốt nhất → gửi backend
#    → STATE = 'COOLDOWN'
#
#  STATE = 'COOLDOWN'
#    → Bỏ qua tất cả frame trong COOLDOWN_TIME giây
#    → STATE = 'IDLE'
# ═══════════════════════════════════════════════════════════════

STATE = 'IDLE'
collect_start   = 0.0
cooldown_start  = 0.0
frame_counter   = 0

# Bảo vệ gửi trùng biển số (xe đứng lâu vượt cooldown)
last_sent_plate  = ''     # biển số vừa gửi gần đây nhất
last_sent_time   = 0.0    # thời điểm gửi
SAME_PLATE_GUARD = 25.0  # bỏ qua nếu cùng biển trong vòng 25 giây

# Kết quả OCR thu thập: list of (text, conf)
ocr_candidates = []
best_full_img  = None
best_plate_img = None
best_vehicle   = 'unknown'

while True:
    raw_frame = rtsp.read()
    if raw_frame is None:
        continue

    frame_counter += 1
    now = time.time()

    # ── COOLDOWN: bỏ qua mọi xử lý ─────────────────────────
    if STATE == 'COOLDOWN':
        elapsed = now - cooldown_start
        if elapsed >= COOLDOWN_TIME:
            print(f'[INFO] Cooldown xong. Cho xe tiep theo...', flush=True)
            STATE = 'IDLE'
            ocr_candidates = []
            best_full_img  = None
            best_plate_img = None
            best_vehicle   = 'unknown'
        continue  # bỏ qua xử lý frame trong cooldown

    # ── Skip frame để tiết kiệm CPU ─────────────────────────
    if frame_counter % FRAME_SKIP != 0:
        continue

    frame = raw_frame
    fh, fw = frame.shape[:2]

    # ── COLLECTING: kiểm tra timeout 3s ─────────────────────
    if STATE == 'COLLECTING':
        elapsed = now - collect_start
        if elapsed >= COLLECTION_WINDOW:
            # ── Hết cửa sổ 3s → chốt kết quả tốt nhất ──────
            if ocr_candidates:
                # Lấy text có tần suất cao nhất (nếu nhiều text khác nhau)
                text_counts = Counter(t for t, c in ocr_candidates)
                most_common_text, most_common_count = text_counts.most_common(1)[0]

                # Lấy confidence trung bình của text phổ biến nhất
                confs = [c for t, c in ocr_candidates if t == most_common_text]
                avg_conf = sum(confs) / len(confs)

                # --- CHỐNG FALSE POSITIVE (NHIỄU 1 FRAME) ---
                # Nếu biển số ngắn (< 7 ký tự), xuất hiện 1 lần và conf thấp thì mới coi là nhiễu.
                # Biển số dài (ví dụ 15A39902) thì khả năng là thật rất cao nên vẫn lấy.
                if most_common_count < 2 and avg_conf < 0.65 and len(most_common_text) < 7:
                    print(
                        f'[WARN] Bien so "{most_common_text}" chi nhan duoc 1 lan (conf={avg_conf:.2f}). '
                        f'Nhieu 1-frame, bo qua.',
                        flush=True
                    )
                else:
                    print(
                        f'[CHOT] "{most_common_text}" | conf={avg_conf:.2f} | '
                        f'{len(confs)}/{len(ocr_candidates)} khop',
                        flush=True
                    )

                    # Kiểm tra trùng biển số gần đây (xe đứng lâu vượt cooldown)
                    if most_common_text == last_sent_plate and (now - last_sent_time) < SAME_PLATE_GUARD:
                        print(
                            f'[SKIP] Trung bien so "{most_common_text}" (da gui '
                            f'{now - last_sent_time:.0f}s truoc). Bo qua.',
                            flush=True
                        )
                    else:
                        send_to_backend(
                            most_common_text, best_vehicle,
                            best_full_img if best_full_img is not None else frame,
                            best_plate_img if best_plate_img is not None else frame,
                        )
                        last_sent_plate = most_common_text
                        last_sent_time  = now
            else:
                print('[WARN] Het window nhung khong doc duoc bien so. Reset.', flush=True)

            cooldown_start = now
            STATE = 'COOLDOWN'
            continue

    # ── DETECT biển số trong frame hiện tại ─────────────────
    plate_results = plate_model.predict(frame, conf=0.15, verbose=False)[0]

    # Lọc hình học
    valid_boxes = []
    for b in plate_results.boxes:
        px1, py1, px2, py2 = map(int, b.xyxy[0])
        if is_plate_geometry_valid(px1, py1, px2, py2, fh, fw):
            valid_boxes.append((px1, py1, px2, py2, float(b.conf[0])))

    if not valid_boxes:
        # Nếu đang COLLECTING mà mất biển → vẫn tiếp tục đợi đủ 5s
        continue

    # ── Có biển hợp lệ → chuyển sang COLLECTING nếu IDLE ──
    if STATE == 'IDLE':
        print('[INFO] Phat hien bien so! Bat dau cua so 5 giay...', flush=True)
        collect_start  = now
        ocr_candidates = []
        STATE = 'COLLECTING'

    # ── Detect loại xe ───────────────────────────────────────
    vehicle_results = vehicle_model.predict(frame, conf=0.3, verbose=False)[0]
    detected_vehicles = []
    for vb in vehicle_results.boxes:
        cls = int(vb.cls[0])
        if cls in VEHICLE_CLASSES:
            x1, y1, x2, y2 = map(int, vb.xyxy[0])
            detected_vehicles.append({
                'bbox': (x1, y1, x2, y2),
                'type': VEHICLE_CLASSES[cls],
            })

    # ── OCR từng biển hợp lệ ────────────────────────────────
    for (px1, py1, px2, py2, plate_conf) in valid_boxes:
        pad = 12
        roi = frame[
            max(0, py1 - pad):min(fh, py2 + pad),
            max(0, px1 - pad):min(fw, px2 + pad),
        ]
        if roi.size == 0:
            continue

        text, conf = run_ocr(roi)

        if not text or conf < MIN_OCR_CONF or len(text) < MIN_PLATE_LEN:
            print(f'  [OCR] Bo qua: "{text}" conf={conf:.2f}', flush=True)
            continue

        print(f'  [OCR] "{text}" | conf={conf:.2f} | YOLO_conf={plate_conf:.2f}', flush=True)
        ocr_candidates.append((text, conf))

        # Cập nhật ảnh đại diện nếu confidence tốt hơn
        if best_plate_img is None or conf > max((c for _, c in ocr_candidates), default=0):
            best_full_img  = frame.copy()
            best_plate_img = roi.copy()

        # ── QUICK CONFIRM: gửi ngay nếu đủ bằng chứng ───────────────
        if len(ocr_candidates) >= QUICK_CONFIRM_COUNT:
            last_n = ocr_candidates[-QUICK_CONFIRM_COUNT:]
            counts = Counter(t for t, c in last_n)
            top_text, top_count = counts.most_common(1)[0]
            if top_count >= QUICK_CONFIRM_COUNT:
                avg_conf = sum(c for t, c in last_n if t == top_text) / top_count
                # Kiểm tra trùng biển số (xe đứng lâu vượt cooldown)
                if top_text == last_sent_plate and (now - last_sent_time) < SAME_PLATE_GUARD:
                    print(
                        f'[SKIP] Trung bien so "{top_text}" (da gui '
                        f'{now - last_sent_time:.0f}s truoc). Bo qua.',
                        flush=True
                    )
                else:
                    print(
                        f'[QUICK] "{top_text}" | conf={avg_conf:.2f} | '
                        f'{top_count}/{QUICK_CONFIRM_COUNT} khop - gui ngay!',
                        flush=True
                    )
                    send_to_backend(
                        top_text, best_vehicle,
                        best_full_img if best_full_img is not None else frame,
                        best_plate_img if best_plate_img is not None else frame,
                    )
                    last_sent_plate = top_text
                    last_sent_time  = now
                cooldown_start = now
                STATE = 'COOLDOWN'
                ocr_candidates = []
                best_full_img  = None
                best_plate_img = None
                best_vehicle   = 'unknown'
                break

        # ── Xác định loại xe tương ứng ───────────────────────────────
        v_type = 'unknown'
        best_overlap = -1
        for v in detected_vehicles:
            vx1, vy1, vx2, vy2 = v['bbox']
            ix1 = max(px1, vx1 - 50);  iy1 = max(py1, vy1 - 50)
            ix2 = min(px2, vx2 + 50);  iy2 = min(py2, vy2 + 50)
            if ix2 > ix1 and iy2 > iy1:
                overlap = (ix2 - ix1) * (iy2 - iy1)
                if overlap > best_overlap:
                    best_overlap = overlap
                    v_type = v['type']
        if v_type == 'unknown' and detected_vehicles:
            plate_cx = (px1 + px2) / 2
            plate_cy = (py1 + py2) / 2
            nearest = min(detected_vehicles,
                          key=lambda v: abs((v['bbox'][0]+v['bbox'][2])/2 - plate_cx)
                                      + abs((v['bbox'][1]+v['bbox'][3])/2 - plate_cy))
            v_type = nearest['type']
        if v_type != 'unknown':
            best_vehicle = v_type
        print(f'  [Vehicle] Loại xe: {best_vehicle}', flush=True)
