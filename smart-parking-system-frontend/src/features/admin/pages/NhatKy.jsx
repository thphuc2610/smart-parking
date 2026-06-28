import React, { useState, useMemo } from "react";
import { FiClock, FiLogIn, FiDollarSign, FiList, FiKey, FiDownload } from "react-icons/fi";
import { Section, PagedTable, HeaderCell, DataCell, EmptyTableState } from "../../../shared/components/TableParts";
import { formatDateOnly, formatTime, formatMoney } from "../../../shared/utils";
import Pagination from "../../../shared/components/Pagination";

const logTabs = [
  { id: "lostCardLog", label: "Mất thẻ", icon: FiKey },
  { id: "monthlyLog", label: "Vé tháng", icon: FiClock },
  { id: "loginLog", label: "Đăng nhập", icon: FiLogIn },
  { id: "priceLog", label: "Giá vé", icon: FiDollarSign },
  { id: "visitTicketLog", label: "Vé lượt", icon: FiList },
];

const searchStyle = {
  padding: "10px 14px",
  border: "1px solid #cbd5e1",
  borderRadius: 8,
  fontSize: 14,
  background: "#f8fafc",
  width: "100%",
  boxSizing: "border-box",
  fontWeight: 700,
  color: "#334155",
  outline: "none",
  boxShadow: "inset 0 1px 2px rgba(0,0,0,0.02)",
  transition: "all 0.2s ease",
};

const FilterInput = ({ label, value, onChange }) => (
  <div style={{ display: "grid", gap: 6 }}>
    <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>{label}</label>
    <input placeholder={`Tìm ${label.toLowerCase()}...`} value={value} onChange={(e) => onChange(e.target.value)} style={searchStyle} />
  </div>
);

const FilterSelect = ({ label, value, onChange, options }) => (
  <div style={{ display: "grid", gap: 6 }}>
    <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)} style={searchStyle}>
      {options.map(opt => <option key={opt.v} value={opt.v}>{opt.l}</option>)}
    </select>
  </div>
);

const FilterDual = ({ labelFrom, labelTo, typeFrom = "time", typeTo = "time", from, to, onFrom, onTo }) => (
  <div style={{ display: "flex", gap: 12, gridColumn: "span 2" }}>
    <div style={{ display: "grid", gap: 6, flex: 1 }}>
      <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>{labelFrom}</label>
      <input type={typeFrom} value={from} onChange={(e) => onFrom(e.target.value)} style={searchStyle} />
    </div>
    <div style={{ display: "grid", gap: 6, flex: 1 }}>
      <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>{labelTo}</label>
      <input type={typeTo} value={to} onChange={(e) => onTo(e.target.value)} style={searchStyle} />
    </div>
  </div>
);

const NhatKy = ({
  activeTab = "lostCardLog",
  cards = [],
  monthlyVehicles = [],
  visitorVehicles = [],
  operations = {},
}) => {
  const [currentTab, setCurrentTab] = useState(activeTab === "systemLogs" ? "lostCardLog" : activeTab);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Search states
  const [searchCard, setSearchCard] = useState("");
  const [searchPlate, setSearchPlate] = useState("");
  const [searchCustomer, setSearchCustomer] = useState("");
  const [searchStaff, setSearchStaff] = useState("");
  const [searchAccount, setSearchAccount] = useState("");
  const [searchType, setSearchType] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [searchDate, setSearchDate] = useState(() => {
    return sessionStorage.getItem("nhatky_searchDate") || new Date().toISOString().substring(0, 7);
  });

  React.useEffect(() => {
    sessionStorage.setItem("nhatky_searchDate", searchDate);
  }, [searchDate]);

  // === DATA SOURCES FROM DB ===

  // Lost Card Log: cards that are inactive (locked/lost)
  const lostCardData = useMemo(() => {
    return cards.filter(c => c.status === "inactive").map((c, i) => ({
      _id: c._id,
      cardCode: c.cardCode || "-",
      vehicleNumber: c.vehicleId?.vehicleNumber || "-",
      customerName: c.userId?.name || "-",
      time: c.updatedAt || c.createdAt,
      staff: c.updatedBy?.name || c.createdBy?.name || "-",
      cardStatus: "ĐÃ KHÓA",
      fine: c.depositAmount || 50000,
    }));
  }, [cards]);

  // Monthly Log: monthly vehicles (renewals/registrations)
  const monthlyLogData = useMemo(() => {
    return monthlyVehicles.map(v => ({
      _id: v._id,
      cardCode: v.cardId?.cardCode || v.vehicleNumber || "-",
      vehicleNumber: v.vehicleNumber || v.vehicleId?.vehicleNumber || "-",
      customerName: v.userId?.name || "-",
      oldExpiry: v.previousExpiredAt || v.createdAt,
      newExpiry: v.expiredAt,
      staff: v.updatedBy?.name || v.createdBy?.name || "-",
      action: v.previousExpiredAt ? "Gia hạn" : "Đăng ký mới",
      payment: v.amount || v.monthlyPrice || 150000,
    }));
  }, [monthlyVehicles]);

  // Visitor Ticket Log: visitor sessions with payment data
  const visitTicketData = useMemo(() => {
    return visitorVehicles.map(v => ({
      _id: v._id,
      cardCode: v.cardId?.cardCode || v.sessionCode || "-",
      vehicleNumber: v.vehicleNumber || "-",
      staff: v.staffId?.name || v.createdBy?.name || "-",
      vehicleType: v.vehicleType === "car" ? "Ô tô" : "Xe máy",
      vehicleTypeRaw: v.vehicleType,
      entryTime: v.entryTime,
      exitTime: v.exitTime,
      payment: (v.totalAmount || 0) + (v.fineAmount || 0),
    }));
  }, [visitorVehicles]);

  // Login Log: from operations recent data or empty (no dedicated login log model yet)
  const loginLogData = useMemo(() => [], []);

  // Price Log: no dedicated price change model yet
  const priceLogData = useMemo(() => [], []);

  const uniqueStaffs = useMemo(() => {
    const staffs = new Set();
    [...lostCardData, ...monthlyLogData, ...visitTicketData].forEach(item => {
      if (item.staff && item.staff !== "-") {
        staffs.add(item.staff);
      }
    });
    return Array.from(staffs).sort();
  }, [lostCardData, monthlyLogData, visitTicketData]);

  // === FILTERING ===
  const filteredData = useMemo(() => {
    let data = [];
    switch (currentTab) {
      case "lostCardLog": data = lostCardData; break;
      case "monthlyLog": data = monthlyLogData; break;
      case "loginLog": data = loginLogData; break;
      case "priceLog": data = priceLogData; break;
      case "visitTicketLog": data = visitTicketData; break;
      default: return [];
    }

    return data.filter(item => {
      // Text filters
      if (currentTab === "lostCardLog") {
        if (searchCard && !item.cardCode?.toLowerCase().includes(searchCard.toLowerCase())) return false;
        if (searchPlate && !item.vehicleNumber?.toLowerCase().includes(searchPlate.toLowerCase())) return false;
        if (searchCustomer && !item.customerName?.toLowerCase().includes(searchCustomer.toLowerCase())) return false;
        if (searchStaff && item.staff !== searchStaff) return false;
        if (searchDate) {
          const itemDate = new Date(item.time).toISOString().substring(0, 7);
          if (itemDate !== searchDate) return false;
        }
        if (fromDate) {
          const itemTime = new Date(item.time).getHours() * 60 + new Date(item.time).getMinutes();
          const fromParts = fromDate.split(":");
          const fromTime = parseInt(fromParts[0]) * 60 + parseInt(fromParts[1]);
          if (itemTime < fromTime) return false;
        }
        if (toDate) {
          const itemTime = new Date(item.time).getHours() * 60 + new Date(item.time).getMinutes();
          const toParts = toDate.split(":");
          const toTime = parseInt(toParts[0]) * 60 + parseInt(toParts[1]);
          if (itemTime > toTime) return false;
        }
      }
      if (currentTab === "monthlyLog") {
        if (searchCard && !item.cardCode?.toLowerCase().includes(searchCard.toLowerCase())) return false;
        if (searchPlate && !item.vehicleNumber?.toLowerCase().includes(searchPlate.toLowerCase())) return false;
        if (searchCustomer && !item.customerName?.toLowerCase().includes(searchCustomer.toLowerCase())) return false;
        if (searchType !== "all" && ((searchType === "renew" && item.action !== "Gia hạn") || (searchType === "register" && item.action !== "Đăng ký mới"))) return false;
        if (searchDate) {
          const itemDate = new Date(item.newExpiry).toISOString().substring(0, 7);
          if (itemDate !== searchDate) return false;
        }
        if (fromDate) {
          if (!item.oldExpiry) return false;
          const itemDate = new Date(item.oldExpiry).toISOString().split("T")[0];
          if (itemDate !== fromDate) return false;
        }
        if (toDate) {
          if (!item.newExpiry) return false;
          const itemDate = new Date(item.newExpiry).toISOString().split("T")[0];
          if (itemDate !== toDate) return false;
        }
      }
      if (currentTab === "visitTicketLog") {
        if (searchCard && !item.cardCode?.toLowerCase().includes(searchCard.toLowerCase())) return false;
        if (searchPlate && !item.vehicleNumber?.toLowerCase().includes(searchPlate.toLowerCase())) return false;
        if (searchStaff && item.staff !== searchStaff) return false;
        if (searchType !== "all" && item.vehicleTypeRaw !== searchType) return false;
        if (searchDate) {
          const itemDate = new Date(item.entryTime).toISOString().substring(0, 7);
          if (itemDate !== searchDate) return false;
        }
        if (fromDate) {
          const itemTime = new Date(item.entryTime).getHours() * 60 + new Date(item.entryTime).getMinutes();
          const fromParts = fromDate.split(":");
          const fromTime = parseInt(fromParts[0]) * 60 + parseInt(fromParts[1]);
          if (itemTime < fromTime) return false;
        }
        if (toDate) {
          if (!item.exitTime) return false;
          const itemTime = new Date(item.exitTime).getHours() * 60 + new Date(item.exitTime).getMinutes();
          const toParts = toDate.split(":");
          const toTime = parseInt(toParts[0]) * 60 + parseInt(toParts[1]);
          if (itemTime > toTime) return false;
        }
      }
      if (currentTab === "loginLog") {
        if (searchAccount && !item.account?.toLowerCase().includes(searchAccount.toLowerCase())) return false;
        if (searchCustomer && !item.fullName?.toLowerCase().includes(searchCustomer.toLowerCase())) return false;
        if (searchDate) {
          const itemDate = new Date(item.time).toISOString().substring(0, 7);
          if (itemDate !== searchDate) return false;
        }
        if (fromDate) {
          const itemTime = new Date(item.time).getHours() * 60 + new Date(item.time).getMinutes();
          const fromParts = fromDate.split(":");
          const fromTime = parseInt(fromParts[0]) * 60 + parseInt(fromParts[1]);
          if (itemTime < fromTime) return false;
        }
        if (toDate) {
          const itemTime = new Date(item.time).getHours() * 60 + new Date(item.time).getMinutes();
          const toParts = toDate.split(":");
          const toTime = parseInt(toParts[0]) * 60 + parseInt(toParts[1]);
          if (itemTime > toTime) return false;
        }
      }
      if (currentTab === "priceLog") {
        if (searchStaff && item.modifier !== searchStaff) return false;
        if (searchType !== "all" && item.ticketType !== searchType) return false;
        if (searchDate) {
          const itemDate = new Date(item.time).toISOString().substring(0, 7);
          if (itemDate !== searchDate) return false;
        }
        if (fromDate) {
          const itemTime = new Date(item.time).getHours() * 60 + new Date(item.time).getMinutes();
          const fromParts = fromDate.split(":");
          const fromTime = parseInt(fromParts[0]) * 60 + parseInt(fromParts[1]);
          if (itemTime < fromTime) return false;
        }
        if (toDate) {
          const itemTime = new Date(item.time).getHours() * 60 + new Date(item.time).getMinutes();
          const toParts = toDate.split(":");
          const toTime = parseInt(toParts[0]) * 60 + parseInt(toParts[1]);
          if (itemTime > toTime) return false;
        }
      }
      return true;
    });
  }, [currentTab, lostCardData, monthlyLogData, loginLogData, priceLogData, visitTicketData,
      searchCard, searchPlate, searchCustomer, searchStaff, searchAccount, searchType, fromDate, toDate, searchDate]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const resetFilters = () => {
    setSearchCard(""); setSearchPlate(""); setSearchCustomer("");
    setSearchStaff(""); setSearchAccount(""); setSearchType("all");
    setFromDate(""); setToDate(""); setCurrentPage(1);
  };

  const handleExportExcel = () => {
    if (filteredData.length === 0) {
      alert("Không có dữ liệu để xuất!");
      return;
    }

    let exportData = [];
    if (currentTab === "lostCardLog") {
      exportData = filteredData.map((item, index) => ({
        "STT": index + 1,
        "Mã thẻ": item.cardCode,
        "Biển số xe": item.vehicleNumber,
        "Khách hàng": item.customerName,
        "Thời gian": `${formatTime(item.time)} - ${formatDateOnly(item.time)}`,
        "Nhân viên": item.staff,
        "Trạng thái thẻ": item.cardStatus,
        "Tiền phạt (VNĐ)": item.fine
      }));
    } else if (currentTab === "monthlyLog") {
      exportData = filteredData.map((item, index) => ({
        "STT": index + 1,
        "Mã thẻ": item.cardCode,
        "Biển số xe": item.vehicleNumber,
        "Khách hàng": item.customerName,
        "Thời hạn cũ": formatDateOnly(item.oldExpiry),
        "Thời hạn mới": formatDateOnly(item.newExpiry),
        "Nhân viên": item.staff,
        "Hành động": item.action,
        "Thanh toán (VNĐ)": item.payment
      }));
    } else if (currentTab === "visitTicketLog") {
      exportData = filteredData.map((item, index) => ({
        "STT": index + 1,
        "Mã thẻ": item.cardCode,
        "Biển số xe": item.vehicleNumber,
        "Nhân viên": item.staff,
        "Loại xe": item.vehicleType,
        "Giờ vào": item.entryTime ? `${formatTime(item.entryTime)} - ${formatDateOnly(item.entryTime)}` : "-",
        "Giờ ra": item.exitTime ? `${formatTime(item.exitTime)} - ${formatDateOnly(item.exitTime)}` : "-",
        "Thanh toán (VNĐ)": item.payment
      }));
    } else if (currentTab === "loginLog") {
      exportData = filteredData.map((item, index) => ({
        "STT": index + 1,
        "Tài khoản": item.account,
        "Họ tên": item.fullName,
        "Vai trò": item.role,
        "Thời gian": `${formatTime(item.time)} - ${formatDateOnly(item.time)}`,
        "Địa chỉ IP": item.ip,
        "Thiết bị": item.device,
        "Trạng thái": item.status === "success" ? "THÀNH CÔNG" : "THẤT BẠI"
      }));
    } else if (currentTab === "priceLog") {
      exportData = filteredData.map((item, index) => ({
        "STT": index + 1,
        "Loại vé": item.ticketType,
        "Người điều chỉnh": item.modifier,
        "Thời gian": `${formatTime(item.time)} - ${formatDateOnly(item.time)}`,
        "Nhóm xe": item.vehicleGroup,
        "Giá cũ (VNĐ)": item.oldPrice,
        "Giá mới (VNĐ)": item.newPrice,
        "Lý do": item.reason
      }));
    }

    import('xlsx').then((XLSX) => {
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "NhatKy");
      XLSX.writeFile(workbook, `NhatKy_${currentTab}_${new Date().getTime()}.xlsx`);
    });
  };


  const renderFilters = () => {
    switch (currentTab) {
      case "lostCardLog":
        return (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
            <FilterInput label="Mã thẻ" value={searchCard} onChange={setSearchCard} />
            <FilterInput label="Biển số" value={searchPlate} onChange={setSearchPlate} />
            <FilterInput label="Khách hàng" value={searchCustomer} onChange={setSearchCustomer} />
            <FilterSelect label="Nhân viên" value={searchStaff} onChange={setSearchStaff} options={[{v:"", l:"Tất cả"}, ...uniqueStaffs.map(s => ({v: s, l: s}))]} />
            <FilterDual labelFrom="Thời gian từ" labelTo="Thời gian đến" from={fromDate} to={toDate} onFrom={setFromDate} onTo={setToDate} />
          </div>
        );
      case "monthlyLog":
        return (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
            <FilterInput label="Mã thẻ" value={searchCard} onChange={setSearchCard} />
            <FilterInput label="Biển số" value={searchPlate} onChange={setSearchPlate} />
            <FilterInput label="Khách hàng" value={searchCustomer} onChange={setSearchCustomer} />
            <FilterSelect label="Hành động" value={searchType} onChange={setSearchType} options={[{v:"all", l:"Tất cả"}, {v:"renew", l:"Gia hạn"}, {v:"register", l:"Đăng ký mới"}]} />
            <FilterDual typeFrom="date" typeTo="date" labelFrom="Hạn cũ" labelTo="Hạn mới" from={fromDate} to={toDate} onFrom={setFromDate} onTo={setToDate} />
          </div>
        );
      case "loginLog":
        return (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
            <FilterInput label="Tài khoản" value={searchAccount} onChange={setSearchAccount} />
            <FilterInput label="Họ tên" value={searchCustomer} onChange={setSearchCustomer} />
            <FilterSelect label="Vai trò" value={searchType} onChange={setSearchType} options={[{v:"all", l:"Tất cả"}, {v:"admin", l:"Admin"}, {v:"staff", l:"Nhân viên"}]} />
            <FilterInput label="Địa chỉ IP" value={searchCard} onChange={setSearchCard} />
            <FilterDual labelFrom="Thời gian từ" labelTo="Thời gian đến" from={fromDate} to={toDate} onFrom={setFromDate} onTo={setToDate} />
          </div>
        );
      case "priceLog":
        return (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
            <FilterSelect label="Loại vé" value={searchType} onChange={setSearchType} options={[{v:"all", l:"Tất cả"}, {v:"casual", l:"Vé lượt"}, {v:"monthly", l:"Vé tháng"}]} />
            <FilterSelect label="Người điều chỉnh" value={searchStaff} onChange={setSearchStaff} options={[{v:"", l:"Tất cả"}, ...uniqueStaffs.map(s => ({v: s, l: s}))]} />
            <FilterDual labelFrom="Thời gian từ" labelTo="Thời gian đến" from={fromDate} to={toDate} onFrom={setFromDate} onTo={setToDate} />
          </div>
        );
      case "visitTicketLog":
        return (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
            <FilterInput label="Mã thẻ" value={searchCard} onChange={setSearchCard} />
            <FilterInput label="Biển số" value={searchPlate} onChange={setSearchPlate} />
            <FilterSelect label="Loại xe" value={searchType} onChange={setSearchType} options={[{v:"all", l:"Tất cả"}, {v:"car", l:"Ô tô"}, {v:"motorbike", l:"Xe máy"}]} />
            <FilterSelect label="Nhân viên" value={searchStaff} onChange={setSearchStaff} options={[{v:"", l:"Tất cả"}, ...uniqueStaffs.map(s => ({v: s, l: s}))]} />
            <FilterDual labelFrom="Giờ vào" labelTo="Giờ ra" from={fromDate} to={toDate} onFrom={setFromDate} onTo={setToDate} />
          </div>
        );
      default: return null;
    }
  };

  const renderTableContent = () => {
    switch (currentTab) {
      case "lostCardLog":
        return (
          <>
            <thead>
              <tr>
                <HeaderCell alignCenter>STT</HeaderCell>
                <HeaderCell alignCenter>Mã thẻ</HeaderCell>
                <HeaderCell alignCenter>Biển số xe</HeaderCell>
                <HeaderCell alignCenter>Tên Khách Hàng</HeaderCell>
                <HeaderCell alignCenter>Thời gian</HeaderCell>
                <HeaderCell alignCenter>Nhân viên</HeaderCell>
                <HeaderCell alignCenter>Trạng thái thẻ</HeaderCell>
                <HeaderCell alignCenter>Tiền phạt</HeaderCell>
              </tr>
            </thead>
            <tbody>
              {currentData.map((item, index) => (
                <tr key={item._id} style={{ fontWeight: 800 }}>
                  <DataCell alignCenter>{(currentPage - 1) * itemsPerPage + index + 1}</DataCell>
                  <DataCell alignCenter>{item.cardCode}</DataCell>
                  <DataCell alignCenter>{item.vehicleNumber}</DataCell>
                  <DataCell alignCenter>{item.customerName}</DataCell>
                  <DataCell alignCenter>{formatTime(item.time)} - {formatDateOnly(item.time)}</DataCell>
                  <DataCell alignCenter>{item.staff}</DataCell>
                  <DataCell alignCenter><span style={{ color: "#991b1b" }}>{item.cardStatus}</span></DataCell>
                  <DataCell alignCenter money>{formatMoney(item.fine)}</DataCell>
                </tr>
              ))}
              {currentData.length === 0 && (
                <tr><td colSpan="8" style={{ padding: 0 }}><EmptyTableState>Không có dữ liệu mất thẻ.</EmptyTableState></td></tr>
              )}
            </tbody>
          </>
        );
      case "monthlyLog":
        return (
          <>
            <thead>
              <tr>
                <HeaderCell alignCenter>STT</HeaderCell>
                <HeaderCell alignCenter>Mã thẻ</HeaderCell>
                <HeaderCell alignCenter>Biển số xe</HeaderCell>
                <HeaderCell alignCenter>Tên Khách Hàng</HeaderCell>
                <HeaderCell alignCenter>Thời hạn cũ</HeaderCell>
                <HeaderCell alignCenter>Thời hạn mới</HeaderCell>
                <HeaderCell alignCenter>Nhân viên</HeaderCell>
                <HeaderCell alignCenter>Hành động</HeaderCell>
                <HeaderCell alignCenter>THANH TOÁN</HeaderCell>
              </tr>
            </thead>
            <tbody>
              {currentData.map((item, index) => (
                <tr key={item._id} style={{ fontWeight: 800 }}>
                  <DataCell alignCenter>{(currentPage - 1) * itemsPerPage + index + 1}</DataCell>
                  <DataCell alignCenter>{item.cardCode}</DataCell>
                  <DataCell alignCenter>{item.vehicleNumber}</DataCell>
                  <DataCell alignCenter>{item.customerName}</DataCell>
                  <DataCell alignCenter>{formatDateOnly(item.oldExpiry)}</DataCell>
                  <DataCell alignCenter>{formatDateOnly(item.newExpiry)}</DataCell>
                  <DataCell alignCenter>{item.staff}</DataCell>
                  <DataCell alignCenter>{item.action}</DataCell>
                  <DataCell alignCenter money>{formatMoney(item.payment)}</DataCell>
                </tr>
              ))}
              {currentData.length === 0 && (
                <tr><td colSpan="9" style={{ padding: 0 }}><EmptyTableState>Không có dữ liệu vé tháng.</EmptyTableState></td></tr>
              )}
            </tbody>
          </>
        );
      case "loginLog":
        return (
          <>
            <thead>
              <tr>
                <HeaderCell alignCenter>STT</HeaderCell>
                <HeaderCell alignCenter>Tài khoản</HeaderCell>
                <HeaderCell alignCenter>Họ tên</HeaderCell>
                <HeaderCell alignCenter>Vai trò</HeaderCell>
                <HeaderCell alignCenter>Thời gian</HeaderCell>
                <HeaderCell alignCenter>Địa chỉ IP</HeaderCell>
                <HeaderCell alignCenter>Thiết bị</HeaderCell>
                <HeaderCell alignCenter>TRẠNG THÁI</HeaderCell>
              </tr>
            </thead>
            <tbody>
              {currentData.map((item, index) => (
                <tr key={item._id || index} style={{ fontWeight: 800 }}>
                  <DataCell alignCenter>{(currentPage - 1) * itemsPerPage + index + 1}</DataCell>
                  <DataCell alignCenter>{item.account}</DataCell>
                  <DataCell alignCenter>{item.fullName}</DataCell>
                  <DataCell alignCenter>{item.role}</DataCell>
                  <DataCell alignCenter>{formatTime(item.time)} - {formatDateOnly(item.time)}</DataCell>
                  <DataCell alignCenter>{item.ip}</DataCell>
                  <DataCell alignCenter>{item.device}</DataCell>
                  <DataCell alignCenter>
                    <span style={{ color: item.status === "success" ? "#166534" : "#991b1b" }}>
                      {item.status === "success" ? "THÀNH CÔNG" : "THẤT BẠI"}
                    </span>
                  </DataCell>
                </tr>
              ))}
              {currentData.length === 0 && (
                <tr><td colSpan="8" style={{ padding: 0 }}><EmptyTableState>Chưa có dữ liệu đăng nhập.</EmptyTableState></td></tr>
              )}
            </tbody>
          </>
        );
      case "priceLog":
        return (
          <>
            <thead>
              <tr>
                <HeaderCell alignCenter>STT</HeaderCell>
                <HeaderCell alignCenter>Loại vé</HeaderCell>
                <HeaderCell alignCenter>Người điều chỉnh</HeaderCell>
                <HeaderCell alignCenter>Thời gian</HeaderCell>
                <HeaderCell alignCenter>Nhóm xe</HeaderCell>
                <HeaderCell alignCenter>Giá cũ</HeaderCell>
                <HeaderCell alignCenter>Giá mới</HeaderCell>
                <HeaderCell alignCenter>Lý do thay đổi</HeaderCell>
              </tr>
            </thead>
            <tbody>
              {currentData.map((item, index) => (
                <tr key={item._id || index} style={{ fontWeight: 800 }}>
                  <DataCell alignCenter>{(currentPage - 1) * itemsPerPage + index + 1}</DataCell>
                  <DataCell alignCenter>{item.ticketType}</DataCell>
                  <DataCell alignCenter>{item.modifier}</DataCell>
                  <DataCell alignCenter>{formatTime(item.time)} - {formatDateOnly(item.time)}</DataCell>
                  <DataCell alignCenter>{item.vehicleGroup}</DataCell>
                  <DataCell alignCenter money>{formatMoney(item.oldPrice)}</DataCell>
                  <DataCell alignCenter money>{formatMoney(item.newPrice)}</DataCell>
                  <DataCell alignCenter>{item.reason}</DataCell>
                </tr>
              ))}
              {currentData.length === 0 && (
                <tr><td colSpan="8" style={{ padding: 0 }}><EmptyTableState>Chưa có dữ liệu điều chỉnh giá.</EmptyTableState></td></tr>
              )}
            </tbody>
          </>
        );
      case "visitTicketLog":
        return (
          <>
            <thead>
              <tr>
                <HeaderCell alignCenter>STT</HeaderCell>
                <HeaderCell alignCenter>Mã thẻ</HeaderCell>
                <HeaderCell alignCenter>Biển số xe</HeaderCell>
                <HeaderCell alignCenter>Nhân viên</HeaderCell>
                <HeaderCell alignCenter>Loại xe</HeaderCell>
                <HeaderCell alignCenter>Giờ vào</HeaderCell>
                <HeaderCell alignCenter>Giờ ra</HeaderCell>
                <HeaderCell alignCenter>THANH TOÁN</HeaderCell>
              </tr>
            </thead>
            <tbody>
              {currentData.map((item, index) => (
                <tr key={item._id} style={{ fontWeight: 800 }}>
                  <DataCell alignCenter>{(currentPage - 1) * itemsPerPage + index + 1}</DataCell>
                  <DataCell alignCenter>{item.cardCode}</DataCell>
                  <DataCell alignCenter>{item.vehicleNumber}</DataCell>
                  <DataCell alignCenter>{item.staff}</DataCell>
                  <DataCell alignCenter>{item.vehicleType}</DataCell>
                  <DataCell alignCenter>{item.entryTime ? `${formatTime(item.entryTime)} - ${formatDateOnly(item.entryTime)}` : "-"}</DataCell>
                  <DataCell alignCenter>{item.exitTime ? `${formatTime(item.exitTime)} - ${formatDateOnly(item.exitTime)}` : "--:--:--"}</DataCell>
                  <DataCell alignCenter money>{formatMoney(item.payment)}</DataCell>
                </tr>
              ))}
              {currentData.length === 0 && (
                <tr><td colSpan="8" style={{ padding: 0 }}><EmptyTableState>Không có dữ liệu vé lượt.</EmptyTableState></td></tr>
              )}
            </tbody>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, color: "#1e293b" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 4px" }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>NHẬT KÝ HỆ THỐNG</h2>
        
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={handleExportExcel}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 20px",
              background: "#166534",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              fontWeight: 800,
              fontSize: 13,
              cursor: "pointer",
              height: 38
            }}
          >
            <FiDownload /> Xuất Excel
          </button>
          
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input 
              type="month" 
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
              style={{
                padding: "8px 12px",
                border: "1px solid #cbd5e1",
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 800,
                color: "#334155",
                outline: "none",
                height: 38,
                boxSizing: "border-box"
              }}
            />
            <button
              onClick={() => setSearchDate(new Date().toISOString().substring(0, 7))}
              disabled={searchDate === new Date().toISOString().substring(0, 7)}
              style={{
                padding: "8px 16px",
                background: searchDate === new Date().toISOString().substring(0, 7) ? "#e2e8f0" : "var(--color-primary)",
                color: searchDate === new Date().toISOString().substring(0, 7) ? "#94a3b8" : "#fff",
                border: "none",
                borderRadius: 10,
                fontWeight: 800,
                fontSize: 13,
                cursor: searchDate === new Date().toISOString().substring(0, 7) ? "default" : "pointer",
                boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                transition: "all 0.2s ease",
                height: 38,
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              HIỆN TẠI
            </button>
          </div>
        </div>
      </header>

      <div style={{ 
        display: "flex", 
        gap: 8, 
        padding: "4px",
        background: "#fff",
        borderRadius: 14,
        border: "1px solid var(--color-border)",
        width: "fit-content"
      }}>
        {logTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => { setCurrentTab(tab.id); resetFilters(); }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              border: "none",
              borderRadius: 10,
              background: currentTab === tab.id ? "var(--color-primary)" : "transparent",
              color: currentTab === tab.id ? "#fff" : "#64748b",
              fontSize: 13,
              fontWeight: 800,
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            <tab.icon /> {tab.label}
          </button>
        ))}
      </div>

      <div style={{ padding: "0 4px" }}>
        {renderFilters()}
      </div>

      <Section>
        <PagedTable
          pagination={
            <Pagination
              page={currentPage}
              pageSize={itemsPerPage}
              setPage={setCurrentPage}
              total={filteredData.length}
            />
          }
        >
          {renderTableContent()}
        </PagedTable>
      </Section>
    </div>
  );
};

export default NhatKy;
