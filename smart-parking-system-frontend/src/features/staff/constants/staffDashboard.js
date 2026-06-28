export const STAFF_PANEL = {
  handover: "handover",
  latest: "latest",
  lookup: "lookup",
  receive: "receive",
  stats: "stats",
};

export const STAFF_PANEL_TITLES = {
  [STAFF_PANEL.handover]: "Giao ca",
  [STAFF_PANEL.latest]: "Chi tiết lượt xe",
  [STAFF_PANEL.lookup]: "Tra cứu lượt xe",
  [STAFF_PANEL.receive]: "Nhận ca",
  [STAFF_PANEL.stats]: "Bảng thống kê",
};

export const TOAST_TYPE = {
  error: "error",
  success: "success",
};

export const STAFF_MESSAGES = {
  dashboardLoadFailed: "Không thể tải dữ liệu vận hành",
  hikvisionLoadFailed: "Không thể tải dữ liệu Hikvision",
  hikvisionEmpty: "Chưa có sự kiện ANPR nào",
  handoverConfirmed: "Đã tạo biên bản giao ca, chờ nhân viên khác nhận ca",
  latestVehicleEmpty: "Chưa có lượt xe gần nhất",
  receiveSuccess: "Đã nhận ca thành công",
};

export const STAFF_SHORTCUTS = {
  closeApp: "f1",
  showStats: "f2",
  lookup: "f3",
  restartApp: "f5",
  handover: "f6",
};

export const DASHBOARD_REFRESH_INTERVAL_MS = 1500;
export const TOAST_TIMEOUT_MS = 4500;
