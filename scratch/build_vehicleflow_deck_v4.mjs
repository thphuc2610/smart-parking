import fs from "node:fs/promises";
import path from "node:path";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const ROOT = "C:/VehicleFlow/Source code/smart-parking-system";
const MEDIA = "C:/tmp/codex-presentations/vehicleflow-ho-thanh-phuc/tmp/docx-media";
const OUT = path.join(ROOT, "outputs", "VehicleFlow_HoThanhPhuc_Presentation_v4.pptx");
const PREVIEW = "C:/tmp/codex-presentations/vehicleflow-ho-thanh-phuc/tmp/preview-v4";
const LAYOUT = "C:/tmp/codex-presentations/vehicleflow-ho-thanh-phuc/tmp/layout-v4";
const QA = "C:/tmp/codex-presentations/vehicleflow-ho-thanh-phuc/tmp/qa-v4";
const FONT = "Times New Roman";
const W = 1280;
const H = 720;

const c = {
  ink: "#111827",
  muted: "#4b5563",
  paper: "#f8fafc",
  white: "#ffffff",
  teal: "#0f6674",
  cyan: "#00a6c8",
  green: "#20805f",
  amber: "#c47a17",
  red: "#b91c1c",
  navy: "#102a43",
  line: "#d9e3ea",
};

async function writeBlob(filePath, blob) {
  await fs.writeFile(filePath, new Uint8Array(await blob.arrayBuffer()));
}

async function readAsset(filePath) {
  const bytes = await fs.readFile(filePath);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

async function repoImg(rel) {
  return readAsset(path.join(ROOT, rel));
}

async function mediaImg(name) {
  return readAsset(path.join(MEDIA, name));
}

function shape(slide, cfg) {
  return slide.shapes.add({
    line: { style: "solid", fill: "none", width: 0 },
    ...cfg,
  });
}

function text(slide, value, pos, style = {}) {
  const t = shape(slide, {
    geometry: "textbox",
    position: pos,
    fill: "none",
  });
  t.text = value;
  t.text.style = {
    typeface: FONT,
    fontSize: 24,
    color: c.ink,
    ...style,
  };
  return t;
}

function title(slide, value, kicker = "VEHICLEFLOW") {
  text(slide, kicker, { left: 72, top: 42, width: 460, height: 28 }, {
    fontSize: 17,
    bold: true,
    color: c.teal,
  });
  text(slide, value, { left: 72, top: 78, width: 850, height: 58 }, {
    fontSize: 40,
    bold: true,
    color: c.ink,
  });
  shape(slide, {
    geometry: "rect",
    position: { left: 72, top: 148, width: 110, height: 5 },
    fill: c.cyan,
  });
}

function footer(slide, n) {
  text(slide, "Đồ án tốt nghiệp - Hồ Thanh Phúc", { left: 72, top: 668, width: 480, height: 24 }, {
    fontSize: 17,
    color: "#6b7280",
  });
  text(slide, String(n).padStart(2, "0"), { left: 1158, top: 660, width: 54, height: 30 }, {
    fontSize: 18,
    bold: true,
    alignment: "right",
    color: "#6b7280",
  });
}

function bullets(slide, items, pos, style = {}) {
  text(slide, items.map((x) => `• ${x}`).join("\n"), pos, {
    fontSize: 25,
    color: c.muted,
    lineSpacingMultiple: 1.12,
    ...style,
  });
}

function panel(slide, pos, fill = c.white) {
  shape(slide, {
    geometry: "roundRect",
    position: pos,
    fill,
    line: { style: "solid", fill: c.line, width: 1 },
    borderRadius: "rounded-lg",
    shadow: "shadow-sm",
  });
}

function metric(slide, label, value, x, y, color) {
  panel(slide, { left: x, top: y, width: 245, height: 112 });
  text(slide, value, { left: x + 20, top: y + 18, width: 205, height: 40 }, {
    fontSize: 34,
    bold: true,
    color,
    alignment: "center",
  });
  text(slide, label, { left: x + 20, top: y + 66, width: 205, height: 26 }, {
    fontSize: 19,
    color: c.muted,
    alignment: "center",
  });
}

async function image(slide, source, pos, alt, fit = "cover") {
  slide.images.add({
    blob: source.includes("/") ? await repoImg(source) : await mediaImg(source),
    contentType: "image/png",
    alt,
    fit,
    position: pos,
  });
}

function darkBand(slide, width = 560) {
  shape(slide, {
    geometry: "rect",
    position: { left: 0, top: 0, width, height: H },
    fill: c.teal,
  });
}

function step(slide, n, label, detail, x, y, w, color) {
  shape(slide, {
    geometry: "ellipse",
    position: { left: x, top: y + 8, width: 50, height: 50 },
    fill: color,
  });
  text(slide, String(n), { left: x, top: y + 18, width: 50, height: 28 }, {
    fontSize: 24,
    bold: true,
    color: c.white,
    alignment: "center",
  });
  text(slide, label, { left: x + 68, top: y, width: w - 68, height: 34 }, {
    fontSize: 29,
    bold: true,
    color: c.ink,
  });
  text(slide, detail, { left: x + 68, top: y + 42, width: w - 68, height: 54 }, {
    fontSize: 22,
    color: c.muted,
  });
}

function arrow(slide, x1, y1, x2, y2) {
  const width = Math.max(1, x2 - x1 - 10);
  shape(slide, {
    geometry: "rect",
    position: { left: x1 + 5, top: y1 - 1, width, height: 2 },
    fill: "#9aa9b5",
  });
  shape(slide, {
    geometry: "triangle",
    position: { left: x2 - 12, top: y2 - 7, width: 14, height: 14 },
    fill: "#9aa9b5",
    rotation: 90,
  });
}

const deck = Presentation.create({ slideSize: { width: W, height: H } });
function applyThemeBackdrop(s) {
  s.background.fill = "#edf7f8";
  shape(s, { geometry: "rect", position: { left: 0, top: 0, width: W, height: H }, fill: "#edf7f8" });
  shape(s, { geometry: "rect", position: { left: 0, top: 0, width: W, height: 18 }, fill: c.teal });
  shape(s, { geometry: "rect", position: { left: 0, top: 18, width: W, height: 4 }, fill: c.cyan });
  shape(s, { geometry: "rect", position: { left: 0, top: 642, width: W, height: 78 }, fill: "#e2f1f3" });
  shape(s, { geometry: "rect", position: { left: 0, top: 642, width: W, height: 3 }, fill: "#c8dde2" });
  shape(s, { geometry: "rect", position: { left: 1185, top: 22, width: 95, height: 620 }, fill: "#d8eef2" });
  shape(s, { geometry: "rect", position: { left: 1210, top: 22, width: 70, height: 620 }, fill: "#cce8ed" });
}

function base() {
  const s = deck.slides.add();
  applyThemeBackdrop(s);
  return s;
}

// 1. Cover
{
  const s = base();
  await image(s, "outputs/assets/parking-hero-3d.png", { left: 430, top: 0, width: 850, height: 720 }, "3D smart parking hero");
  darkBand(s, 560);
  text(s, "ĐỒ ÁN TỐT NGHIỆP", { left: 70, top: 72, width: 360, height: 30 }, {
    fontSize: 21,
    bold: true,
    color: "#bff4ff",
  });
  text(s, "Xây dựng hệ thống quản lý xe ra vào nhà máy", { left: 70, top: 138, width: 410, height: 245 }, {
    fontSize: 53,
    bold: true,
    color: c.white,
  });
  text(s, "VehicleFlow - Smart Parking System", { left: 70, top: 416, width: 410, height: 36 }, {
    fontSize: 27,
    color: "#e0fbff",
  });
  text(s, "Hồ Thanh Phúc\nGVHD: TS. Hoàng Văn Quý\nTP. Hồ Chí Minh, 07/2026", { left: 70, top: 555, width: 400, height: 94 }, {
    fontSize: 23,
    color: c.white,
    lineSpacingMultiple: 1.12,
  });
}

// 2. Problem
{
  const s = base();
  title(s, "Vấn đề của bãi xe truyền thống", "BỐI CẢNH");
  await image(s, "outputs/assets/parking-hero-3d.png", { left: 750, top: 118, width: 430, height: 390 }, "3D smart parking illustration", "cover");
  text(s, "Xe phải dừng lâu ở cổng, dữ liệu phụ thuộc con người và quản lý khó biết trạng thái bãi theo thời gian thực.", { left: 72, top: 196, width: 610, height: 105 }, {
    fontSize: 31,
    bold: true,
    color: c.ink,
  });
  bullets(s, ["Ùn tắc khi quẹt thẻ hoặc kiểm tra thủ công.", "Sai lệch biển số, lượt xe và doanh thu.", "Không có dữ liệu slot realtime cho người dùng."], { left: 95, top: 350, width: 610, height: 130 });
  footer(s, 2);
}

// 3. Objectives
{
  const s = base();
  title(s, "Mục tiêu của VehicleFlow", "GIẢI PHÁP");
  metric(s, "Nhận diện biển số", "AI LPR", 92, 210, c.teal);
  metric(s, "Điều khiển cổng", "MQTT", 378, 210, c.green);
  metric(s, "Quản lý phiên đỗ", "Session", 664, 210, c.amber);
  metric(s, "Giám sát realtime", "Dashboard", 950, 210, c.cyan);
  text(s, "Một luồng xử lý số khép kín", { left: 150, top: 404, width: 980, height: 42 }, {
    fontSize: 36,
    bold: true,
    alignment: "center",
  });
  text(s, "Nhận diện → xác thực → mở barrier → ghi nhận → báo cáo", { left: 170, top: 466, width: 940, height: 38 }, {
    fontSize: 31,
    color: c.teal,
    bold: true,
    alignment: "center",
  });
  text(s, "Mục tiêu cuối cùng là giảm thao tác thủ công, tăng tính chính xác và minh bạch hóa vận hành bãi xe.", { left: 175, top: 538, width: 930, height: 56 }, {
    fontSize: 25,
    color: c.muted,
    alignment: "center",
  });
  footer(s, 3);
}

// 4. Users
{
  const s = base();
  title(s, "Ba nhóm người dùng chính", "PHÂN HỆ");
  const cols = [
    ["User", "Tìm bãi gần nhất\nĐặt chỗ và thanh toán\nXem lịch sử booking", c.green],
    ["Staff", "Theo dõi camera\nXác nhận xe vào/ra\nXử lý cảnh báo tại cổng", c.cyan],
    ["Admin", "Quản lý bãi xe\nThiết bị, thẻ, tài khoản\nThống kê và nhật ký", c.teal],
  ];
  let x = 90;
  for (const [head, body, color] of cols) {
    panel(s, { left: x, top: 205, width: 330, height: 270 });
    shape(s, { geometry: "rect", position: { left: x, top: 205, width: 330, height: 10 }, fill: color });
    text(s, head, { left: x + 26, top: 248, width: 278, height: 48 }, {
      fontSize: 38,
      bold: true,
      color,
      alignment: "center",
    });
    text(s, body, { left: x + 35, top: 326, width: 260, height: 104 }, {
      fontSize: 25,
      color: c.muted,
      alignment: "center",
      lineSpacingMultiple: 1.16,
    });
    x += 395;
  }
  footer(s, 4);
}

// 5. Simple architecture
{
  const s = base();
  title(s, "Kiến trúc tổng quan dễ hiểu", "KIẾN TRÚC");
  const y = 240;
  const boxes = [
    ["Web / Electron", "Admin, Staff, User", 78, c.teal],
    ["Backend API", "Express, JWT, Services", 355, c.cyan],
    ["MongoDB", "Booking, Slot, Session", 632, c.green],
    ["AI + IoT", "YOLO, Hikvision, MQTT", 909, c.amber],
  ];
  for (const [head, body, x, color] of boxes) {
    panel(s, { left: x, top: y, width: 230, height: 150 });
    text(s, head, { left: x + 18, top: y + 28, width: 194, height: 36 }, {
      fontSize: 29,
      bold: true,
      color,
      alignment: "center",
    });
    text(s, body, { left: x + 18, top: y + 82, width: 194, height: 34 }, {
      fontSize: 22,
      color: c.muted,
      alignment: "center",
    });
  }
  arrow(s, 308, y + 75, 355, y + 75);
  arrow(s, 585, y + 75, 632, y + 75);
  arrow(s, 862, y + 75, 909, y + 75);
  text(s, "Thiết kế theo lớp: giao diện gửi yêu cầu tới API, backend xử lý nghiệp vụ và đồng bộ dữ liệu với AI/camera/thiết bị.", { left: 150, top: 472, width: 980, height: 64 }, {
    fontSize: 27,
    color: c.ink,
    alignment: "center",
  });
  footer(s, 5);
}

// 6. Tech
{
  const s = base();
  title(s, "Công nghệ triển khai", "TECH STACK");
  await image(s, "image_10.png", { left: 845, top: 138, width: 240, height: 165 }, "ESP32 IoT controller", "contain");
  await image(s, "image_36.png", { left: 825, top: 370, width: 310, height: 160 }, "Camera Hikvision", "contain");
  const items = [
    ["Backend", "Node.js, Express.js, JWT, BCrypt"],
    ["Database", "MongoDB, Mongoose, GeoJSON"],
    ["Frontend", "React 19, Context API, Electron"],
    ["AI / IoT", "Python YOLOv8, PaddleOCR, MQTT Aedes"],
  ];
  let y = 182;
  for (const [head, body] of items) {
    text(s, head, { left: 90, top: y, width: 210, height: 34 }, {
      fontSize: 31,
      bold: true,
      color: c.teal,
    });
    text(s, body, { left: 315, top: y + 2, width: 430, height: 32 }, {
      fontSize: 27,
      color: c.ink,
    });
    shape(s, { geometry: "rect", position: { left: 90, top: y + 48, width: 650, height: 1.5 }, fill: c.line });
    y += 92;
  }
  footer(s, 6);
}

// 7. Data
{
  const s = base();
  title(s, "Dữ liệu cốt lõi của hệ thống", "DATABASE");
  await image(s, "docs/diagrams/erd.png", { left: 720, top: 138, width: 440, height: 420 }, "ERD hệ thống", "contain");
  text(s, "Không trình bày toàn bộ ERD khi thuyết trình; chỉ cần nhớ 4 cụm dữ liệu chính.", { left: 72, top: 185, width: 570, height: 70 }, {
    fontSize: 29,
    bold: true,
    color: c.ink,
  });
  bullets(s, ["Người dùng và phương tiện", "Bãi xe, khu vực và slot", "Booking, payment và parking session", "Thiết bị, camera và sự kiện ANPR"], { left: 100, top: 300, width: 550, height: 170 });
  text(s, "Booking chuyển thành ParkingSession khi xe vào bãi; Slot đổi trạng thái theo vòng đời đặt chỗ.", { left: 100, top: 530, width: 540, height: 64 }, {
    fontSize: 26,
    color: c.teal,
    bold: true,
  });
  footer(s, 7);
}

// 8. Booking
{
  const s = base();
  title(s, "Luồng đặt chỗ", "BOOKING");
  step(s, 1, "Tìm bãi", "Người dùng gửi vị trí, hệ thống trả bãi gần nhất.", 115, 205, 480, c.green);
  step(s, 2, "Chọn slot", "Chọn loại xe, thời gian và vị trí đỗ còn trống.", 115, 335, 480, c.cyan);
  step(s, 3, "Thanh toán", "Booking được xác nhận và slot chuyển sang reserved.", 115, 465, 480, c.amber);
  await image(s, "image_06.png", { left: 720, top: 182, width: 430, height: 300 }, "Màn hình đăng nhập Parking Console", "contain");
  text(s, "Kết quả: khách đến bãi đã có slot được giữ trước.", { left: 708, top: 520, width: 460, height: 50 }, {
    fontSize: 30,
    bold: true,
    color: c.teal,
    alignment: "center",
  });
  footer(s, 8);
}

// 9. AI entry
{
  const s = base();
  await image(s, "outputs/assets/ai-workflow-3d.png", { left: 0, top: 0, width: 1280, height: 720 }, "3D AI workflow illustration");
  shape(s, { geometry: "rect", position: { left: 0, top: 0, width: 620, height: 720 }, fill: c.navy });
  text(s, "Luồng xe vào tự động", { left: 70, top: 78, width: 460, height: 58 }, {
    fontSize: 44,
    bold: true,
    color: c.white,
  });
  shape(s, { geometry: "rect", position: { left: 70, top: 154, width: 110, height: 5 }, fill: c.cyan });
  bullets(s, ["Camera nhận diện biển số.", "Backend so khớp booking đã thanh toán.", "Hợp lệ: mở barrier và tạo ParkingSession."], { left: 94, top: 235, width: 440, height: 150 }, {
    fontSize: 29,
    color: "#e0f2fe",
  });
  text(s, "Không hợp lệ → Staff nhận cảnh báo để xử lý thủ công.", { left: 92, top: 452, width: 430, height: 70 }, {
    fontSize: 30,
    bold: true,
    color: "#bff4ff",
  });
  text(s, "AI LPR + MQTT Barrier", { left: 90, top: 585, width: 420, height: 36 }, {
    fontSize: 28,
    bold: true,
    color: c.white,
  });
}

// 10. Exit
{
  const s = base();
  title(s, "Luồng xe ra và tính phí", "EXIT");
  await image(s, "image_38.png", { left: 760, top: 162, width: 360, height: 400 }, "Sơ đồ AI LPR rút gọn từ báo cáo", "contain");
  step(s, 1, "Nhận diện tại cổng ra", "Đọc biển số và tìm phiên đỗ đang active.", 92, 200, 560, c.teal);
  step(s, 2, "Tính phí", "Dựa trên thời gian vào, thời gian ra và quy tắc quá giờ.", 92, 340, 560, c.amber);
  step(s, 3, "Hoàn tất", "Xác nhận thanh toán, mở barrier và giải phóng slot.", 92, 480, 560, c.green);
  footer(s, 10);
}

// 11. IoT and device
{
  const s = base();
  title(s, "Camera, barrier và thiết bị IoT", "TÍCH HỢP THIẾT BỊ");
  await image(s, "image_09.png", { left: 78, top: 176, width: 330, height: 290 }, "Barrier và camera", "contain");
  await image(s, "image_26.png", { left: 475, top: 210, width: 330, height: 210 }, "Camera Hikvision", "contain");
  await image(s, "image_10.png", { left: 875, top: 200, width: 250, height: 190 }, "ESP32 board", "contain");
  text(s, "Hikvision ISAPI", { left: 70, top: 502, width: 350, height: 34 }, { fontSize: 30, bold: true, color: c.teal, alignment: "center" });
  text(s, "Camera ANPR", { left: 470, top: 502, width: 350, height: 34 }, { fontSize: 30, bold: true, color: c.teal, alignment: "center" });
  text(s, "ESP32 / MQTT", { left: 830, top: 502, width: 350, height: 34 }, { fontSize: 30, bold: true, color: c.teal, alignment: "center" });
  text(s, "Các thiết bị gửi sự kiện và nhận lệnh điều khiển qua backend, giúp Staff giám sát tập trung.", { left: 150, top: 582, width: 980, height: 40 }, { fontSize: 26, alignment: "center", color: c.muted });
  footer(s, 11);
}

// 12. UI demo
{
  const s = base();
  title(s, "Giao diện vận hành", "DEMO");
  await image(s, "image_12.png", { left: 70, top: 166, width: 520, height: 285 }, "Dashboard quản trị", "contain");
  await image(s, "image_22.png", { left: 690, top: 166, width: 520, height: 285 }, "Dashboard staff", "contain");
  text(s, "Admin Dashboard", { left: 70, top: 485, width: 520, height: 34 }, { fontSize: 30, bold: true, color: c.teal, alignment: "center" });
  text(s, "Staff Monitor", { left: 690, top: 485, width: 520, height: 34 }, { fontSize: 30, bold: true, color: c.teal, alignment: "center" });
  text(s, "Quản lý dữ liệu, theo dõi xe ra vào, xem camera và xử lý cảnh báo trên cùng hệ thống.", { left: 145, top: 570, width: 990, height: 42 }, { fontSize: 27, color: c.ink, alignment: "center" });
  footer(s, 12);
}

// 13. Results
{
  const s = base();
  title(s, "Kết quả đạt được", "KẾT QUẢ");
  metric(s, "Ảnh trong báo cáo", "43", 120, 210, c.teal);
  metric(s, "Bảng mô tả", "48", 392, 210, c.green);
  metric(s, "Phân hệ chính", "3", 664, 210, c.amber);
  metric(s, "API module", "11", 936, 210, c.cyan);
  bullets(s, ["Hoàn thiện luồng booking, vào bãi, ra bãi và quản trị.", "Tích hợp camera Hikvision, AI LPR và điều khiển barrier.", "Có dashboard cho Admin và Staff để theo dõi vận hành."], { left: 205, top: 430, width: 890, height: 120 }, {
    fontSize: 29,
    alignment: "center",
  });
  footer(s, 13);
}

// 14. Future
{
  const s = base();
  title(s, "Hạn chế và hướng phát triển", "ĐÁNH GIÁ");
  text(s, "Hạn chế hiện tại", { left: 95, top: 198, width: 470, height: 40 }, { fontSize: 35, bold: true, color: c.red });
  bullets(s, ["Thanh toán còn ở mức mô phỏng.", "Chưa có native mobile app.", "Cảm biến slot vật lý chưa mở rộng hàng loạt."], { left: 116, top: 268, width: 500, height: 145 });
  text(s, "Hướng phát triển", { left: 705, top: 198, width: 470, height: 40 }, { fontSize: 35, bold: true, color: c.green });
  bullets(s, ["Kết nối thanh toán ngân hàng thật.", "Quản lý đa bãi xe trên cloud.", "Indoor navigation và nhận diện nâng cao."], { left: 726, top: 268, width: 500, height: 145 });
  shape(s, { geometry: "rect", position: { left: 640, top: 190, width: 2, height: 260 }, fill: c.line });
  text(s, "Mục tiêu tiếp theo: đưa VehicleFlow từ mô hình đồ án sang hệ thống triển khai thực tế ổn định và mở rộng được.", { left: 150, top: 530, width: 980, height: 70 }, {
    fontSize: 31,
    bold: true,
    color: c.teal,
    alignment: "center",
  });
  footer(s, 14);
}

// 15. Conclusion
{
  const s = base();
  await image(s, "outputs/assets/parking-hero-3d.png", { left: 620, top: 0, width: 660, height: 720 }, "3D smart parking hero");
  shape(s, { geometry: "rect", position: { left: 0, top: 0, width: 760, height: 720 }, fill: c.teal });
  text(s, "K\u1ebft lu\u1eadn", { left: 76, top: 90, width: 520, height: 62 }, {
    fontSize: 54,
    bold: true,
    color: c.white,
  });
  text(s, "VehicleFlow t\u1ef1 \u0111\u1ed9ng h\u00f3a quy tr\u00ecnh xe ra v\u00e0o b\u1eb1ng c\u00e1ch k\u1ebft h\u1ee3p AI nh\u1eadn di\u1ec7n bi\u1ec3n s\u1ed1, IoT \u0111i\u1ec1u khi\u1ec3n barrier v\u00e0 dashboard gi\u00e1m s\u00e1t realtime.", { left: 80, top: 210, width: 620, height: 130 }, {
    fontSize: 34,
    color: c.white,
  });
  bullets(s, ["Nhanh h\u01a1n", "\u00cdt sai s\u00f3t h\u01a1n", "D\u1eef li\u1ec7u minh b\u1ea1ch h\u01a1n"], { left: 110, top: 410, width: 540, height: 120 }, {
    fontSize: 31,
    color: "#e0fbff",
  });
  text(s, "H\u1ec7 th\u1ed1ng c\u00f3 th\u1ec3 m\u1edf r\u1ed9ng cho nh\u00e0 m\u00e1y, t\u00f2a nh\u00e0 v\u00e0 chu\u1ed7i b\u00e3i xe.", { left: 80, top: 570, width: 620, height: 58 }, {
    fontSize: 31,
    bold: true,
    color: c.white,
  });
}

// 16. Thank you
{
  const s = base();
  await image(s, "outputs/assets/thank-you-3d.png", { left: 0, top: 0, width: 1280, height: 720 }, "3D thank you background");
  shape(s, { geometry: "rect", position: { left: 0, top: 0, width: 1280, height: 720 }, fill: c.teal });
  shape(s, { geometry: "roundRect", position: { left: 150, top: 138, width: 585, height: 360 }, fill: c.white, line: { style: "solid", fill: c.line, width: 1 }, borderRadius: "rounded-2xl", shadow: "shadow-lg" });
  text(s, "C\u1ea3m \u01a1n", { left: 200, top: 205, width: 480, height: 70 }, {
    fontSize: 62,
    bold: true,
    color: c.teal,
    alignment: "center",
  });
  text(s, "K\u00ednh mong th\u1ea7y c\u00f4 g\u00f3p \u00fd \u0111\u1ec3 \u0111\u1ec1 t\u00e0i \u0111\u01b0\u1ee3c ho\u00e0n thi\u1ec7n h\u01a1n", { left: 212, top: 315, width: 455, height: 74 }, {
    fontSize: 31,
    color: c.ink,
    alignment: "center",
  });
  text(s, "H\u1ed3 Thanh Ph\u00fac", { left: 245, top: 420, width: 390, height: 34 }, {
    fontSize: 28,
    bold: true,
    color: c.teal,
    alignment: "center",
  });
}

await fs.mkdir(path.dirname(OUT), { recursive: true });
await fs.mkdir(PREVIEW, { recursive: true });
await fs.mkdir(LAYOUT, { recursive: true });
await fs.mkdir(QA, { recursive: true });

for (const [index, slide] of deck.slides.items.entries()) {
  const stem = `slide-${String(index + 1).padStart(2, "0")}`;
  const png = await deck.export({ slide, format: "png", scale: 1 });
  await writeBlob(path.join(PREVIEW, `${stem}.png`), png);
  const layout = await slide.export({ format: "layout" });
  await fs.writeFile(path.join(LAYOUT, `${stem}.layout.json`), await layout.text(), "utf8");
}

const pptx = await PresentationFile.exportPptx(deck);
await pptx.save(OUT);
console.log(OUT);


