import cv2
from paddleocr import PaddleOCR
import numpy as np
from ultralytics import YOLO
import sys
import os

LAMBO_IMG = r"C:\Users\admin\.gemini\antigravity\brain\0dbdd961-9e6d-49c7-a05c-07714c8d9f7e\media__1778831994244.png"
BMW_IMG = r"C:\Users\admin\.gemini\antigravity\brain\0dbdd961-9e6d-49c7-a05c-07714c8d9f7e\media__1778833185138.png"

print("🚀 Khởi tạo mô hình AI (EasyOCR + Binarization) để test...")
try:
    vehicle_model = YOLO('yolov8n.pt')
    plate_model = YOLO(r"C:\Users\admin\Downloads\smart-parking-system\smart-parking-system-backend\src\services\ai\models\license_plate_detector.pt")
    ocr = PaddleOCR(use_angle_cls=True, lang='en', use_gpu=False, show_log=False)
except Exception as e:
    print(f"❌ Lỗi tải mô hình: {e}")
    sys.exit(1)

def test_image(image_path, output_name):
    print(f"\n📸 ĐANG TEST ẢNH: {output_name}")
    frame = cv2.imread(image_path)
    if frame is None: return

    plate_results = plate_model.predict(frame, conf=0.1, verbose=False)[0]
    if len(plate_results.boxes) == 0:
        print("❌ YOLO KHÔNG THẤY BIỂN SỐ!")
        return
        
    for i, p_box in enumerate(plate_results.boxes):
        px1, py1, px2, py2 = map(int, p_box.xyxy[0])
        h, w, _ = frame.shape
        pad = 5 # Giảm pad để tránh lấy viền tản nhiệt của BMW
        roi = frame[max(0, py1-pad):min(h, py2+pad), max(0, px1-pad):min(w, px2+pad)]
        if roi.size == 0: continue
        
        gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
        scale = 200 / gray.shape[0] if gray.shape[0] > 0 else 1
        resized = cv2.resize(gray, (int(gray.shape[1] * scale), 200), interpolation=cv2.INTER_CUBIC)
        
        # Binarization để lọc màu đỏ
        _, binary = cv2.threshold(resized, 0, 255, cv2.THRESH_BINARY_INV | cv2.THRESH_OTSU)
        binary = cv2.bitwise_not(binary)
        
        cv2.imwrite(f"{output_name}_crop.jpg", binary)
        
        ocr_result = ocr.ocr(binary, cls=True)
        ocr_items = ocr_result[0] if ocr_result and ocr_result[0] else []
        raw_text = "".join([item[1][0] for item in ocr_items])
        print(f"  🎯 [KẾT QUẢ PaddleOCR]: '{raw_text}'")

if __name__ == "__main__":
    test_image(LAMBO_IMG, "lamborghini")
    test_image(BMW_IMG, "bmw")

