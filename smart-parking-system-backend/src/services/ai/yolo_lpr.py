# pyrefly: ignore [missing-import]
import cv2
import requests
import time
import sys
import argparse
import base64
import os
import threading
# pyrefly: ignore [missing-import]
import easyocr
import re
# pyrefly: ignore [missing-import]
import numpy as np
# pyrefly: ignore [missing-import]
import torch
from queue import Queue
# pyrefly: ignore [missing-import]
from ultralytics import YOLO

# Cáº¥u hÃ¬nh
parser = argparse.ArgumentParser()
parser.add_argument('--device', type=str, required=True, help='Device ID')
parser.add_argument('--direction', type=str, default='in', help='in or out')
args = parser.parse_args()

DEVICE_ID = args.device
DIRECTION = args.direction
API_BASE_URL = "http://localhost:5000/api/ai"
API_KEY = "smart-parking-ai-secret-key"

print("INFO: Dang khoi tao He thong LPR (Vehicle + Plate + EasyOCR)...")
sys.stdout.flush()

# 1. Khoi tao model nhan dien Loai xe (COCO)
vehicle_model = YOLO('yolov8n.pt')

# 2. Khoi tao model nhan dien Bien so (License Plate)
plate_model = YOLO(os.path.join(os.path.dirname(__file__), 'models', 'yolov8_plate.pt'))

# 3. Khoi tao OCR (EasyOCR - á»•n Ä‘á»‹nh, khÃ´ng breaking changes)
use_gpu = torch.cuda.is_available()
ocr_reader = easyocr.Reader(['en'], gpu=use_gpu, verbose=False)

if use_gpu:
    vehicle_model.to('cuda')
    plate_model.to('cuda')

# Mapping loai xe (COCO Classes)
VEHICLE_CLASSES = {2: 'car', 3: 'motorcycle', 5: 'bus', 7: 'truck'}

class RTSPCapture:
    def __init__(self, url):
        self.url = url
        self.is_file = not (url.startswith('rtsp') or url.startswith('http'))
        self.q = Queue(maxsize=1 if not self.is_file else 0)
        self.stopped = False
        self.cap = self._open_cap()
        self.t = threading.Thread(target=self._reader)
        self.t.daemon = True
        self.t.start()

    def _open_cap(self):
        # Báº¯t buá»™c dÃ¹ng TCP transport vá»›i Hikvision â€” UDP máº·c Ä‘á»‹nh hay tháº¥t báº¡i
        import os
        os.environ['OPENCV_FFMPEG_CAPTURE_OPTIONS'] = 'rtsp_transport;tcp|buffer_size;65536'
        cap = cv2.VideoCapture(self.url, cv2.CAP_FFMPEG)
        cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        return cap

    def _reader(self):
        frame_count = 0
        consecutive_fails = 0
        while not self.stopped:
            ret, frame = self.cap.read()
            if not ret:
                if self.is_file:
                    self.stopped = True
                    break
                consecutive_fails += 1
                if consecutive_fails == 1:
                    print('[WARN] RTSP: Khong doc duoc frame. Dang thu ket noi lai...', flush=True)
                if consecutive_fails > 10:
                    print('[WARN] RTSP: Ket noi lai...', flush=True)
                    self.cap.release()
                    time.sleep(2)
                    self.cap = self._open_cap()
                    consecutive_fails = 0
                else:
                    time.sleep(0.1)
                continue
            consecutive_fails = 0
            frame_count += 1
            if frame_count % 100 == 0:
                print(f'[INFO] RTSP: Da nhan {frame_count} frames (stream OK)', flush=True)
            if not self.is_file:
                if not self.q.empty():
                    try:
                        self.q.get_nowait()
                    except:
                        pass
            self.q.put(frame)

    def read(self):
        try:
            return self.q.get(timeout=1)
        except:
            return None

def fix_vietnamese_plate(text):
    text = re.sub(r'[^A-Z0-9]', '', text.upper())
    if len(text) < 7:
        return None

    # Náº¿u Ä‘á»c ra 9 kÃ½ tá»± nhÆ°ng khÃ´ng pháº£i Ä‘á»‹nh dáº¡ng Ngoáº¡i giao (5 sá»‘ + 2 chá»¯ + 2 sá»‘)
    # thÃ¬ kháº£ nÄƒng cao lÃ  bá»‹ thá»«a sá»‘ 1 hoáº·c chá»¯ I á»Ÿ cuá»‘i -> Cáº¯t bá» Ä‘á»ƒ láº¥y 8 kÃ½ tá»±
    if len(text) == 9 and not re.search(r'\d{5}[A-Z]{2}\d{2}', text):
        text = text[:8]

    chars = list(text)

    # 1. Chuáº©n hÃ³a biá»ƒn TRáº®NG thÃ´ng thÆ°á»ng (7-8 kÃ½ tá»±)
    if 7 <= len(text) <= 8:
        m_to_char = {'4': 'A', '0': 'O', '8': 'B', '5': 'S', '2': 'Z', '1': 'I', '6': 'G', 'G': 'G'}
        if chars[2] in m_to_char:
            chars[2] = m_to_char[chars[2]]

        m_to_int = {'A': '4', 'O': '0', 'D': '0', 'B': '8', 'S': '5', 'Z': '2', 'I': '1', 'L': '1', 'G': '6'}
        for i in range(len(chars)):
            if i != 2 and chars[i] in m_to_int:
                chars[i] = m_to_int[chars[i]]

        res = "".join(chars)
        match = re.search(r'^(\d{2}[A-Z]\d{4,5})$', res)
        return match.group(1) if match else None

    # 2. Chuáº©n hÃ³a cho biá»ƒn NGOáº I GIAO (9 kÃ½ tá»±: 41291NG01)
    if len(text) == 9:
        res = "".join(chars)
        match = re.search(r'^(\d{5}[A-Z]{2}\d{2})$', res)
        return match.group(1) if match else None

    return None

def send_to_backend(plate, vehicle_type, full_img_b64, plate_img_b64, confidence=0.0, ocr_text="", detection_status="recognized"):
    try:
        payload = {
            "deviceId": DEVICE_ID,
            "plate": plate,
            "vehicleType": vehicle_type,
            "fullImageBase64": f"data:image/jpeg;base64,{full_img_b64}",
            "plateImageBase64": f"data:image/jpeg;base64,{plate_img_b64}",
            "direction": DIRECTION,
            "confidence": round(float(confidence) * 100, 2) if confidence <= 1 else confidence,
            "ocrText": ocr_text,
            "detectionStatus": detection_status,
        }
        headers = {"x-api-key": API_KEY, "Content-Type": "application/json"}
        response = requests.post(f"{API_BASE_URL}/detect", json=payload, headers=headers, timeout=3)
        if response.status_code >= 300:
            print(f"[WARN] Backend reject detection: {response.status_code} {response.text[:160]}", flush=True)
    except Exception as exc:
        print(f"[WARN] Khong gui duoc detection ve backend: {exc}", flush=True)

def get_device_config():
    try:
        headers = {"x-api-key": API_KEY}
        response = requests.get(f"{API_BASE_URL}/config/{DEVICE_ID}", headers=headers, timeout=5)
        return response.json().get('data', {}) if response.status_code == 200 else None
    except:
        return None

def preprocess_plate_for_ocr(roi):
    """
    TÄƒng cÆ°á»ng áº£nh biá»ƒn sá»‘ tá»« camera CCTV:
    1. PhÃ³ng to 4x Ä‘á»ƒ OCR nhÃ¬n rÃµ hÆ¡n
    2. Denoise + Sharpen
    3. Tráº£ vá» cáº£ áº£nh mÃ u vÃ  áº£nh nhá»‹ phÃ¢n Ä‘á»ƒ thá»­ cáº£ 2
    """
    h, w = roi.shape[:2]
    # PhÃ³ng to tá»‘i thiá»ƒu lÃªn 120px chiá»u cao (4x náº¿u cáº§n)
    target_h = max(120, h * 2)
    scale = target_h / h
    enlarged = cv2.resize(roi, (int(w * scale), target_h), interpolation=cv2.INTER_CUBIC)

    # Denoise nháº¹
    denoised = cv2.fastNlMeansDenoisingColored(enlarged, None, 5, 5, 7, 21)

    # Sharpen
    kernel = np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]])
    sharpened = cv2.filter2D(denoised, -1, kernel)

    # Báº£n nhá»‹ phÃ¢n (grayscale + OTSU)
    gray = cv2.cvtColor(sharpened, cv2.COLOR_BGR2GRAY)
    _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    binary_3ch = cv2.cvtColor(binary, cv2.COLOR_GRAY2BGR)

    return sharpened, binary_3ch

def run_ocr_on_plate(roi):
    """Cháº¡y EasyOCR trÃªn vÃ¹ng biá»ƒn sá»‘, tráº£ vá» (raw_text, confidence).
    Thá»­ cáº£ áº£nh mÃ u vÃ  áº£nh nhá»‹ phÃ¢n, láº¥y káº¿t quáº£ tá»‘t hÆ¡n."""
    color_img, binary_img = preprocess_plate_for_ocr(roi)

    best_text = ""
    best_conf = 0.0

    for img in [color_img, binary_img]:
        results = ocr_reader.readtext(img, detail=1, paragraph=False)
        if not results:
            continue
        text = " ".join([r[1] for r in results])
        conf = sum([r[2] for r in results]) / len(results)
        if conf > best_conf:
            best_conf = conf
            best_text = text

    return best_text, best_conf
def encode_jpg_b64(img):
    ok, buffer = cv2.imencode('.jpg', img)
    if not ok:
        return None
    return base64.b64encode(buffer).decode('utf-8')

def clamp_box(x1, y1, x2, y2, width, height):
    return (
        max(0, min(width - 1, int(x1))),
        max(0, min(height - 1, int(y1))),
        max(1, min(width, int(x2))),
        max(1, min(height, int(y2))),
    )

def crop_with_padding(frame, box, pad=15):
    h, w = frame.shape[:2]
    x1, y1, x2, y2 = box
    x1, y1, x2, y2 = clamp_box(x1 - pad, y1 - pad, x2 + pad, y2 + pad, w, h)
    if x2 <= x1 or y2 <= y1:
        return None
    return frame[y1:y2, x1:x2]

def fallback_plate_boxes_from_vehicle(vehicle_box):
    vx1, vy1, vx2, vy2 = vehicle_box
    vw = vx2 - vx1
    vh = vy2 - vy1
    return [
        (vx1 + vw * 0.30, vy1 + vh * 0.32, vx1 + vw * 0.62, vy1 + vh * 0.58),
        (vx1 + vw * 0.24, vy1 + vh * 0.28, vx1 + vw * 0.70, vy1 + vh * 0.64),
        (vx1 + vw * 0.28, vy1 + vh * 0.38, vx1 + vw * 0.66, vy1 + vh * 0.68),
    ]

def make_unknown_plate():
    return f"UNKNOWN-{int(time.time())}"

config = get_device_config()
if not config:
    print("ERROR: Khong lay duoc cau hinh thiet bi. Thoat.", flush=True)
    sys.exit(1)

rtsp = RTSPCapture(config.get('rtspUrl'))
last_sent_plate = ""
last_sent_time = 0   # Khá»Ÿi táº¡o vá» 0 Ä‘á»ƒ quÃ©t Ä‘Æ°á»£c ngay
last_seen_time = 0

# Cáº¥u hÃ¬nh Báº§u chá»n (Voting System) â€” NgÆ°á»¡ng tháº¥p Ä‘á»ƒ dá»… nháº­n diá»‡n hÆ¡n
BUFFER_SIZE = 3       # Chá»‰ cáº§n 3 máº«u thá»­ (nhanh hÆ¡n)
WINNER_THRESHOLD = 2  # Pháº£i Ä‘Ãºng 2/3 láº§n lÃ  chá»‘t (dá»… hÆ¡n)
COOLDOWN_TIME = 5.0   # Sau khi chá»‘t, nghá»‰ 5 giÃ¢y má»›i quÃ©t xe tiáº¿p theo
detection_buffer = {}

print("âœ… LPR SYSTEM READY (Vehicle + Plate + EasyOCR)", flush=True)

while True:
    frame = rtsp.read()
    if frame is None:
        continue
    curr_time = time.time()

    # Chá»‰ Ã¡p dá»¥ng Cooldown náº¿u thá»±c sá»± vá»«a gá»­i biá»ƒn sá»‘ thÃ nh cÃ´ng
    if last_sent_time > 0 and (curr_time - last_sent_time < COOLDOWN_TIME):
        continue

    # 1. Nháº­n diá»‡n LOAI XE
    vehicle_results = vehicle_model.predict(frame, conf=0.3, verbose=False)[0]
    detected_vehicles = []
    for box in vehicle_results.boxes:
        cls = int(box.cls[0])
        if cls in VEHICLE_CLASSES:
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            detected_vehicles.append({'bbox': (x1, y1, x2, y2), 'type': VEHICLE_CLASSES[cls]})

    if len(detected_vehicles) > 0:
        if int(curr_time) % 3 == 0:
            print(f"  [DEBUG YOLO] Thay {len(detected_vehicles)} xe trong khung hinh.")

    # 2. Nhan dien BIEN SO. Neu model plate hut, crop fallback tu bbox xe.
    plate_results = plate_model.predict(frame, conf=0.08, verbose=False)[0]

    fh, fw = frame.shape[:2]
    def is_valid_plate(px1, py1, px2, py2):
        bw, bh = px2 - px1, py2 - py1
        if bh <= 0 or bw <= 0:
            return False
        aspect = bw / bh
        area = bw * bh
        if not (0.7 <= aspect <= 6.5):
            return False
        if area < 350:
            return False
        if py1 < fh * 0.03:
            return False
        return True

    plate_candidates = []
    raw_plate_count = len(plate_results.boxes)
    for p_box in plate_results.boxes:
        px1, py1, px2, py2 = map(int, p_box.xyxy[0])
        conf = float(p_box.conf[0]) if p_box.conf is not None else 0.0
        if is_valid_plate(px1, py1, px2, py2):
            plate_candidates.append({"bbox": (px1, py1, px2, py2), "source": "plate_model", "conf": conf})

    if raw_plate_count > 0 and int(curr_time * 2) % 8 == 0:
        print(f"  [DEBUG YOLO] Plate boxes raw={raw_plate_count}, valid={len(plate_candidates)}", flush=True)

    if not plate_candidates and detected_vehicles:
        # Fallback for fixed rear/entry camera: try likely plate zones on the biggest vehicle.
        biggest_vehicle = max(
            detected_vehicles,
            key=lambda v: (v['bbox'][2] - v['bbox'][0]) * (v['bbox'][3] - v['bbox'][1]),
        )
        for box in fallback_plate_boxes_from_vehicle(biggest_vehicle['bbox']):
            px1, py1, px2, py2 = clamp_box(*box, fw, fh)
            if is_valid_plate(px1, py1, px2, py2):
                plate_candidates.append({"bbox": (px1, py1, px2, py2), "source": "vehicle_fallback", "conf": 0.0})
        if plate_candidates and curr_time - last_seen_time > 1.0:
            print(f"  [DEBUG FALLBACK] Dung crop bien so tu bbox xe: {len(plate_candidates)} ung vien", flush=True)

    if len(plate_candidates) == 0:
        if curr_time - last_seen_time > 2.0:
            detection_buffer = {}
    else:
        last_seen_time = curr_time
        best_attempt = None

        for candidate in plate_candidates:
            px1, py1, px2, py2 = candidate["bbox"]

            vehicle_type = 'unknown'
            for v in detected_vehicles:
                vx1, vy1, vx2, vy2 = v['bbox']
                if px1 >= vx1 - 40 and py1 >= vy1 - 40 and px2 <= vx2 + 40 and py2 <= vy2 + 40:
                    vehicle_type = v['type']
                    break

            roi = crop_with_padding(frame, (px1, py1, px2, py2), pad=18)
            if roi is None or roi.size == 0:
                continue

            raw_text, avg_conf = run_ocr_on_plate(roi)
            plate = fix_vietnamese_plate(raw_text)

            if raw_text:
                print(f"  [DEBUG OCR] {candidate['source']} doc: '{raw_text}' -> {plate or 'INVALID'} (Conf: {avg_conf:.2f})", flush=True)

            score = (avg_conf or 0.0) + (0.35 if plate else 0.0) + (0.1 if candidate["source"] == "plate_model" else 0.0)
            if best_attempt is None or score > best_attempt["score"]:
                best_attempt = {
                    "plate": plate,
                    "raw_text": raw_text,
                    "avg_conf": avg_conf,
                    "roi": roi,
                    "vehicle_type": vehicle_type,
                    "source": candidate["source"],
                    "score": score,
                }

            if plate and avg_conf > 0.15:
                print(f"  [Dang phan tich...] {plate} (Conf: {avg_conf:.2f})", flush=True)
                if "samples" not in detection_buffer:
                    detection_buffer["samples"] = []
                detection_buffer["samples"].append({"plate": plate, "conf": avg_conf, "roi": roi, "vehicle_type": vehicle_type, "raw_text": raw_text})

                if len(detection_buffer["samples"]) >= BUFFER_SIZE:
                    counts = {}
                    for s in detection_buffer["samples"]:
                        p = s["plate"]
                        counts[p] = counts.get(p, 0) + 1

                    best_plate = max(counts, key=counts.get)
                    winner_count = counts[best_plate]

                    if winner_count >= WINNER_THRESHOLD:
                        winning_samples = [s for s in detection_buffer["samples"] if s["plate"] == best_plate]
                        best_conf = sum([s["conf"] for s in winning_samples]) / winner_count
                        best_sample = max(winning_samples, key=lambda s: s["conf"])
                        print(f"[CHOT]: {best_plate} (Tan suat: {winner_count}/{BUFFER_SIZE}, Tin cay: {best_conf:.2f})", flush=True)

                        plate_b64 = encode_jpg_b64(best_sample["roi"])
                        full_b64 = encode_jpg_b64(frame)
                        if plate_b64 and full_b64:
                            threading.Thread(
                                target=send_to_backend,
                                args=(best_plate, best_sample["vehicle_type"], full_b64, plate_b64, best_conf, best_sample["raw_text"], "recognized"),
                            ).start()
                            last_sent_plate = best_plate
                            last_sent_time = curr_time

                    detection_buffer = {}

        # If OCR cannot form a valid plate, still send the best crop so the staff screen has evidence.
        if best_attempt and not best_attempt["plate"] and curr_time - last_sent_time > COOLDOWN_TIME:
            plate_b64 = encode_jpg_b64(best_attempt["roi"])
            full_b64 = encode_jpg_b64(frame)
            if plate_b64 and full_b64:
                unknown_plate = make_unknown_plate()
                print(f"[MANUAL REVIEW]: Khong doc duoc bien so, gui anh crop {unknown_plate} ({best_attempt['source']})", flush=True)
                threading.Thread(
                    target=send_to_backend,
                    args=(unknown_plate, best_attempt["vehicle_type"], full_b64, plate_b64, best_attempt["avg_conf"], best_attempt["raw_text"], "manual_review"),
                ).start()
                last_sent_plate = unknown_plate
                last_sent_time = curr_time
                detection_buffer = {}

    time.sleep(0.001)

