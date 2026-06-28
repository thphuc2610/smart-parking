import {
  FiCreditCard,
  FiCalendar,
  FiTruck,
  FiBarChart2,
  FiFileText,
  FiKey,
  FiClock,
  FiLogIn,
  FiDollarSign,
  FiList,
  FiSearch,
  FiSettings,
  FiUsers,
  FiBook,
  FiSmartphone,
  FiCpu
} from "react-icons/fi";


// Thay thế toàn bộ adminModules bằng version có validation
export const adminModules = [
  { id: "cards", label: "Thẻ", icon: FiCreditCard, shortcut: null },
  { id: "monthlyTicket", label: "Thẻ tháng", icon: FiCalendar, shortcut: "F4" },
  { id: "visitTicket", label: "Thẻ lượt", icon: FiTruck, shortcut: null },
  { id: "booking", label: "Booking", icon: FiSmartphone, shortcut: "F10" },
  { id: "overview", label: "Báo cáo thống kê", icon: FiBarChart2, shortcut: "F6" },
  { id: "lostCardLog", label: "Nhật ký xử lý mất thẻ", icon: FiKey, shortcut: null },
  { id: "monthlyLog", label: "Nhật ký xử lý thẻ tháng", icon: FiClock, shortcut: null },
  { id: "loginLog", label: "Nhật ký đăng nhập", icon: FiLogIn, shortcut: null },
  { id: "priceLog", label: "Nhật ký điều chỉnh giá thẻ", icon: FiDollarSign, shortcut: null },
  { id: "visitTicketLog", label: "Nhật ký thẻ lượt", icon: FiList, shortcut: null },
  { id: "vehicleLookup", label: "Tra cứu xe vào ra", icon: FiSearch, shortcut: "F8" },
  { id: "systemConfig", label: "Hệ thống", icon: FiSettings, shortcut: null },
  { id: "slotManagement", label: "Quản lý ô đỗ", icon: FiList, shortcut: "F9" },
  { id: "users", label: "Người dùng", icon: FiUsers, shortcut: "F10" },
  { id: "devices", label: "Thiết bị", icon: FiCpu, shortcut: null },
].filter(module => module.icon !== null); 

export const adminMenuSections = [
  {
    title: "Quản lý vé & thẻ",
    items: [
      { id: "cards", desc: "Quản lý thẻ RFID và thông tin thẻ." },
      { id: "monthlyTicket", desc: "Quản lý thẻ tháng." },
      { id: "visitTicket", desc: "Quản lý thẻ lượt." },
      { id: "booking", desc: "Quản lý đặt chỗ trước." },
      { id: "slotManagement", desc: "Quản lý và giám sát trạng thái từng slot đỗ xe." },
    ],
  },

  {
    title: "Thống kê & báo cáo",
    items: [
      { id: "overview", desc: "Thống kê tổng quan bãi xe." },
    ],
  },

  {
    title: "Nhật ký hệ thống",
    items: [
      { id: "lostCardLog", desc: "Nhật ký xử lý mất thẻ." },
      { id: "monthlyLog", desc: "Nhật ký xử lý vé tháng." },
      { id: "loginLog", desc: "Lịch sử đăng nhập hệ thống." },
      { id: "priceLog", desc: "Nhật ký thay đổi giá vé." },
      { id: "visitTicketLog", desc: "Nhật ký vé lượt." },
    ],
  },

  {
    title: "Tra cứu & hệ thống",
    items: [
      { id: "vehicleLookup", desc: "Tra cứu lịch sử xe vào ra." },
      { id: "systemConfig", desc: "Cấu hình hệ thống." },
      { id: "users", desc: "Quản lý người dùng." },
      { id: "devices", desc: "Quản lý và giám sát thiết bị." },
    ],
  },
];
export const adminControlPanelItems = adminMenuSections.flatMap((section) =>
  section.items.map((item) => ({
    ...item,
    section: section.title,
  })),
);

const uniqueById = (items) => {
  const seen = new Set();
  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }
    seen.add(item.id);
    return true;
  });
};

export const adminControlPanelItemsUnique = uniqueById(adminControlPanelItems);

export const getAdminModuleById = (moduleId) =>
  adminModules.find((module) => module.id === moduleId);

console.log(
  adminControlPanelItemsUnique.map(item => ({
    id: item.id,
    module: getAdminModuleById(item.id)
  }))
);
