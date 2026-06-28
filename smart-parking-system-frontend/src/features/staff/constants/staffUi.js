export const VEHICLE_TYPE_OPTIONS = [
  ["", "Tất cả"],
  ["fourWheeler", "Ô tô"],
  ["twoWheeler", "Xe máy"],
  ["bicycle", "Xe đạp"],
];

export const EVENT_GATE_OPTIONS = [
  ["", "Cả hai"],
  ["IN", "Xe vào"],
  ["OUT", "Xe ra"],
];

export const AI_STATUS_OPTIONS = [
  ["", "Tất cả"],
  ["success", "Thành công"],
  ["ocr_error", "OCR lỗi"],
  ["unrecognized", "Không nhận diện được"],
];

export const AI_STATUS_LABELS = {
  ocr_error: "OCR lỗi",
  success: "Thành công",
  unrecognized: "Không nhận diện",
};

export const TICKET_TYPE_OPTIONS = [
  ["", "Tất cả"],
  ["single", "Lượt"],
  ["monthly", "Tháng"],
  ["booking", "Đặt trước"],
  ["walkin", "Vãng lai"],
];

export const SESSION_STATUS_OPTIONS = [
  ["", "Tất cả"],
  ["active", "Đang gửi"],
  ["completed", "Đã ra"],
];
