import React, { useState, useEffect, useRef } from "react";
import { FiSave, FiSettings, FiDatabase, FiPlus, FiTrash2, FiServer, FiVideo, FiMoreVertical, FiEdit2 } from "react-icons/fi";
import { deviceService } from "../../../infrastructure/api";

const defaultGeneralConfig = {
  imagePath: "D:\\Vinparking\\HinhAnh",
  deviceType: "Hikvision",
  reader: "CR501",
  saveMode: "Bấm phím",
  counter: "Không",
  readPrice: "Mở",
  backupPath: "",
  recognize: "Mở",
  audio: "Mở",
  swapLane: "Mở",
  barrierModule: "Không",
  ledTest: "Không",
  wrongPlateWarn: "Tắt",
};

const createDefaultLane = (id, title, type) => ({
  id,
  title,
  type,
  camCount: 2,
  saveIn: 30,
  saveOut: 30,
  barrier: 1,
  counter: 1,
  readerNear: "Không",
  readerNearAction: "Ẩn thông tin",
  readerNearPlus: "Không",
  readerFar: "Không",
  readerFarModule: "Answer",
  readerFarIp: "192.168.1.190",
  readerFarPort: "6000",
  cameras: [
    { label: "Camera chụp biển số Xe Máy", ip: "", port: "8000", channel: "1", user: "admin", pass: "" },
    { label: "Camera chụp người điều khiển", ip: "", port: "8000", channel: "2", user: "admin", pass: "" },
    { label: "Camera 3", ip: "", port: "8000", channel: "3", user: "admin", pass: "" },
    { label: "Camera 4", ip: "", port: "8000", channel: "4", user: "admin", pass: "" },
  ]
});

const HeThong = () => {
  const [generalConfig, setGeneralConfig] = useState(defaultGeneralConfig);
  const [lanes, setLanes] = useState([]);
  const [availableCameras, setAvailableCameras] = useState([]);
  const [activeTab, setActiveTab] = useState('general');

  // Trạng thái cho Thêm làn xe
  const [isAddingLane, setIsAddingLane] = useState(false);
  const [newLaneName, setNewLaneName] = useState("");

  // Trạng thái cho Menu 3 chấm
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Trạng thái Custom Modal Thông Báo
  const [modalMsg, setModalMsg] = useState("");

  useEffect(() => {
    const savedConfig = localStorage.getItem('systemConfig');
    if (savedConfig) {
      try {
        const parsed = JSON.parse(savedConfig);
        if (parsed.general) setGeneralConfig(parsed.general);
        if (parsed.lanes && parsed.lanes.length > 0) {
          setLanes(parsed.lanes);
        } else {
          setLanes([createDefaultLane(1, "Làn xe trái", "Vào"), createDefaultLane(2, "Làn xe phải", "Ra")]);
        }
      } catch (e) {
        setLanes([createDefaultLane(1, "Làn xe trái", "Vào"), createDefaultLane(2, "Làn xe phải", "Ra")]);
      }
    } else {
      setLanes([createDefaultLane(1, "Làn xe trái", "Vào"), createDefaultLane(2, "Làn xe phải", "Ra")]);
    }

    const fetchDevices = async () => {
      try {
        const res = await deviceService.getDevices();
        const allDevices = res.data?.data || [];
        const camDevices = allDevices.filter(d => d.type === "camera");
        setAvailableCameras(camDevices);
      } catch (error) {
        console.error("Lỗi khi tải thiết bị:", error);
      }
    };
    fetchDevices();

    // Click outside to close menu
    const handleClickOutside = () => setActiveMenuId(null);
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleSave = () => {
    const configToSave = {
      general: generalConfig,
      lanes: lanes
    };
    localStorage.setItem('systemConfig', JSON.stringify(configToSave));
    setModalMsg("Đã lưu cấu hình hệ thống thành công!");
  };

  const handlePickFolder = async (field) => {
    try {
      // 1. Môi trường Desktop App (Electron)
      if (window.require) {
        const cp = window.require('child_process');
        const cmd = `powershell.exe -Command "$app = New-Object -ComObject Shell.Application; $folder = $app.BrowseForFolder(0, 'Chon thu muc', 0, 0); if ($folder) { $folder.Self.Path }"`;
        cp.exec(cmd, (error, stdout) => {
          const path = stdout.trim();
          if (path) updateGeneral(field, path);
        });
        return;
      }

      // 2. Môi trường Trình duyệt Web (Browser)
      if (window.showDirectoryPicker) {
        const dirHandle = await window.showDirectoryPicker();
        updateGeneral(field, `C:\\...\\${dirHandle.name}`);
        setModalMsg("Vì bạn đang chạy giao diện trên Trình duyệt Web (Chrome/Edge), trình duyệt chặn tính năng lấy đường dẫn gốc (C:\\...) để bảo mật. Mình đã thêm tính năng lấy đường dẫn chuẩn xác, bạn hãy chạy phần mềm dưới dạng Desktop App (Electron) để trải nghiệm lấy tự động 100% nhé, hoặc tạm thời gõ thêm đoạn gốc C:\\ còn thiếu.");
      } else {
        setModalMsg("Trình duyệt không hỗ trợ. Vui lòng gõ tay đường dẫn.");
      }
    } catch (err) {
      console.log("Hủy chọn thư mục:", err);
    }
  };

  const updateGeneral = (field, value) => setGeneralConfig(prev => ({ ...prev, [field]: value }));

  const updateLane = (laneId, field, value) => {
    setLanes(prev => prev.map(l => l.id === laneId ? { ...l, [field]: value } : l));
  };

  const updateCamera = (laneId, camIndex, field, value) => {
    setLanes(prev => prev.map(l => {
      if (l.id === laneId) {
        const newCameras = [...l.cameras];
        newCameras[camIndex] = { ...newCameras[camIndex], [field]: value };
        return { ...l, cameras: newCameras };
      }
      return l;
    }));
  };

  const finishAddingLane = () => {
    if (newLaneName.trim()) {
      const newId = Date.now();
      setLanes(prev => [...prev, createDefaultLane(newId, newLaneName.trim(), "Vào")]);
      setActiveTab(newId);
    }
    setIsAddingLane(false);
    setNewLaneName("");
  };

  const handleKeyDownAddLane = (e) => {
    if (e.key === "Enter") {
      finishAddingLane();
    } else if (e.key === "Escape") {
      setIsAddingLane(false);
      setNewLaneName("");
    }
  };

  const removeLane = (laneId) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa làn này không?")) {
      setLanes(prev => {
        const filtered = prev.filter(l => l.id !== laneId);
        if (activeTab === laneId) setActiveTab('general');
        return filtered;
      });
    }
    setActiveMenuId(null);
  };

  const toggleMenu = (e, laneId) => {
    e.stopPropagation();
    setActiveMenuId(activeMenuId === laneId ? null : laneId);
  };

  const activeLaneData = lanes.find(l => l.id === activeTab);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1, backgroundColor: "#f8fafc", padding: "0 8px 12px", minHeight: 0, overflow: "hidden" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 4px", flexShrink: 0 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#0f172a" }}>Cấu hình hệ thống (7.0.0.0)</h2>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={handleSave} style={{...btnStyle, background: "var(--color-primary)", color: "#fff", border: "none"}}><FiSave /> Lưu cấu hình</button>
          <button style={btnStyle} title="Chức năng đang được cập nhật"><FiSettings /> Phân quyền</button>
          <button style={btnStyle} title="Chức năng đang được cập nhật"><FiDatabase /> Quản lý dữ liệu</button>
          <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, marginLeft: 8 }}>
            <input type="checkbox" defaultChecked /> Gửi báo cáo Email
          </label>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, gap: 12, minHeight: 0 }}>
        {/* Menu bên trái */}
        <div style={{ width: 220, display: "flex", flexDirection: "column", gap: 8, background: "#fff", border: "1px solid #cbd5e1", borderRadius: 8, padding: 8, overflowY: "auto" }}>
          
          <div 
            onClick={() => setActiveTab('general')}
            style={{ ...menuItemStyle, background: activeTab === 'general' ? "#e0e7ff" : "transparent", color: activeTab === 'general' ? "var(--color-primary)" : "#475569" }}
          >
            <FiServer /> Cấu hình chung
          </div>
          
          <div style={{ height: 1, background: "#e2e8f0", margin: "4px 0" }} />
          
          {lanes.map(lane => (
            <div 
              key={lane.id}
              onClick={() => setActiveTab(lane.id)}
              style={{ ...menuItemStyle, background: activeTab === lane.id ? "#e0e7ff" : "transparent", color: activeTab === lane.id ? "var(--color-primary)" : "#475569", position: "relative" }}
            >
              <FiVideo /> 
              <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{lane.title}</span>
              
              {/* Menu 3 chấm */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 2, borderRadius: 4, cursor: "pointer" }} onClick={(e) => toggleMenu(e, lane.id)}>
                <FiMoreVertical size={14} />
              </div>
              
              {activeMenuId === lane.id && (
                <div style={{ position: "absolute", right: 8, top: 32, background: "#fff", border: "1px solid #cbd5e1", borderRadius: 6, boxShadow: "0 4px 12px rgba(0,0,0,0.1)", zIndex: 10, minWidth: 120, display: "flex", flexDirection: "column", padding: 4 }}>
                  <div style={dropdownItemStyle} onClick={(e) => { e.stopPropagation(); setActiveTab(lane.id); setActiveMenuId(null); document.getElementById(`lane-title-${lane.id}`)?.focus(); }}><FiEdit2 size={12}/> Đổi tên</div>
                  <div style={{...dropdownItemStyle, color: "#dc2626"}} onClick={(e) => { e.stopPropagation(); removeLane(lane.id); }}><FiTrash2 size={12}/> Xóa làn</div>
                </div>
              )}
            </div>
          ))}

          {isAddingLane ? (
            <div style={{ padding: "4px 8px", background: "#f1f5f9", borderRadius: 6, border: "1px dashed #cbd5e1", display: "flex", alignItems: "center" }}>
              <input 
                autoFocus 
                value={newLaneName} 
                onChange={e => setNewLaneName(e.target.value)} 
                onKeyDown={handleKeyDownAddLane}
                onBlur={finishAddingLane}
                placeholder="Nhập tên làn..."
                style={{ ...inputStyle, border: "none", background: "transparent", padding: 0, boxShadow: "none" }}
              />
            </div>
          ) : (
            <button onClick={() => setIsAddingLane(true)} style={{ ...menuItemStyle, justifyContent: "center", background: "#f1f5f9", border: "1px dashed #cbd5e1", color: "#64748b", marginTop: 8 }}>
              <FiPlus /> Thêm Làn Xe
            </button>
          )}

        </div>

        {/* Nội dung bên phải */}
        <div style={{ flex: 1, background: "#fff", border: "1px solid #cbd5e1", borderRadius: 8, padding: "20px 24px", overflowY: "auto" }}>
          
          {activeTab === 'general' ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: "var(--color-primary)", borderBottom: "2px solid #f1f5f9", paddingBottom: 10 }}>THÔNG SỐ CẤU HÌNH CHUNG</h3>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 40px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <FlexRow label="Thư mục ảnh:" labelWidth={110}>
                    <InputWithInnerButton 
                      value={generalConfig.imagePath} 
                      onChange={e => updateGeneral('imagePath', e.target.value)} 
                      btnText="Chọn" 
                      onBtnClick={() => handlePickFolder('imagePath')}
                    />
                  </FlexRow>
                  <FlexRow label="Thư mục dự phòng:" labelWidth={110}>
                    <InputWithInnerButton 
                      value={generalConfig.backupPath} 
                      onChange={e => updateGeneral('backupPath', e.target.value)} 
                      btnText="Chọn" 
                      onBtnClick={() => handlePickFolder('backupPath')}
                    />
                  </FlexRow>
                  <FlexRow label="Thiết bị:" labelWidth={110}>
                    <select style={inputStyle} value={generalConfig.deviceType} onChange={e => updateGeneral('deviceType', e.target.value)}><option>Hikvision</option><option>Dahua</option></select>
                  </FlexRow>
                  <FlexRow label="Đầu đọc thẻ:" labelWidth={110}>
                    <select style={inputStyle} value={generalConfig.reader} onChange={e => updateGeneral('reader', e.target.value)}><option>CR501</option><option>Khác</option></select>
                  </FlexRow>
                  <FlexRow label="Tổng số làn:" labelWidth={110}>
                    <input type="number" style={{...inputStyle, background: "#f8fafc"}} value={lanes.length} disabled />
                  </FlexRow>
                  <FlexRow label="Lưu lượt xe:" labelWidth={110}>
                    <select style={inputStyle} value={generalConfig.saveMode} onChange={e => updateGeneral('saveMode', e.target.value)}><option>Bấm phím</option><option>Tự động</option></select>
                  </FlexRow>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <FlexRow label="Đọc giá vé:" labelWidth={110}>
                    <select style={inputStyle} value={generalConfig.readPrice} onChange={e => updateGeneral('readPrice', e.target.value)}><option>Mở</option><option>Tắt</option></select>
                  </FlexRow>
                  <FlexRow label="Bộ đếm:" labelWidth={110}>
                    <select style={inputStyle} value={generalConfig.counter} onChange={e => updateGeneral('counter', e.target.value)}><option>Không</option><option>Có</option></select>
                  </FlexRow>
                  <FlexRow label="Nhận dạng:" labelWidth={110}>
                    <select style={inputStyle} value={generalConfig.recognize} onChange={e => updateGeneral('recognize', e.target.value)}><option>Mở</option><option>Tắt</option></select>
                  </FlexRow>
                  <FlexRow label="Âm thanh:" labelWidth={110}>
                    <select style={inputStyle} value={generalConfig.audio} onChange={e => updateGeneral('audio', e.target.value)}><option>Mở</option><option>Tắt</option></select>
                  </FlexRow>
                  <FlexRow label="Đảo làn:" labelWidth={110}>
                    <select style={inputStyle} value={generalConfig.swapLane} onChange={e => updateGeneral('swapLane', e.target.value)}><option>Mở</option><option>Tắt</option></select>
                  </FlexRow>
                  <FlexRow label="Cảnh báo sai BS:" labelWidth={110}>
                    <select style={inputStyle} value={generalConfig.wrongPlateWarn} onChange={e => updateGeneral('wrongPlateWarn', e.target.value)}><option>Tắt</option><option>Mở</option></select>
                  </FlexRow>
                </div>
              </div>
            </div>
          ) : activeLaneData ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #f1f5f9", paddingBottom: 10 }}>
                <input 
                  id={`lane-title-${activeLaneData.id}`}
                  style={{ border: "none", background: "transparent", color: "var(--color-primary)", fontSize: 18, fontWeight: 800, padding: 0, outline: "none", flex: 1 }} 
                  value={activeLaneData.title} 
                  onChange={e => updateLane(activeLaneData.id, 'title', e.target.value)} 
                />
                <button onClick={() => removeLane(activeLaneData.id)} style={{...smallBtnStyle, background: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5", padding: "6px"}} title="Xóa làn">
                  <FiTrash2 size={14} />
                </button>
              </div>

              {/* Thông số cơ bản - Căn gióng 3 cột tuyệt đối */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px 24px", background: "#f8fafc", padding: 16, borderRadius: 6, border: "1px solid #e2e8f0" }}>
                <FlexRow label="Loại làn:" labelWidth={80}>
                  <select style={inputStyle} value={activeLaneData.type} onChange={e => updateLane(activeLaneData.id, 'type', e.target.value)}><option>Vào</option><option>Ra</option><option>Vào/Ra</option></select>
                </FlexRow>
                <FlexRow label="Lưu ảnh vào:" labelWidth={80}>
                  <input type="number" style={inputStyle} value={activeLaneData.saveIn} onChange={e => updateLane(activeLaneData.id, 'saveIn', e.target.value)} />
                </FlexRow>
                <FlexRow label="ID Barrier:" labelWidth={80}>
                  <input type="number" style={inputStyle} value={activeLaneData.barrier} onChange={e => updateLane(activeLaneData.id, 'barrier', e.target.value)} />
                </FlexRow>

                <FlexRow label="Số Camera:" labelWidth={80}>
                  <select style={inputStyle} value={activeLaneData.camCount} onChange={e => updateLane(activeLaneData.id, 'camCount', parseInt(e.target.value))}><option value={2}>2</option><option value={4}>4</option></select>
                </FlexRow>
                <FlexRow label="Lưu ảnh ra:" labelWidth={80}>
                  <input type="number" style={inputStyle} value={activeLaneData.saveOut} onChange={e => updateLane(activeLaneData.id, 'saveOut', e.target.value)} />
                </FlexRow>
                <FlexRow label="ID Đếm xe:" labelWidth={80}>
                  <input type="number" style={inputStyle} value={activeLaneData.counter} onChange={e => updateLane(activeLaneData.id, 'counter', e.target.value)} />
                </FlexRow>
              </div>

              {/* Thiết bị đọc thẻ & UHF - 2 khối bằng nhau */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                <div style={{ border: "1px solid #cbd5e1", borderRadius: 6, padding: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#334155", marginBottom: 12, borderBottom: "1px solid #f1f5f9", paddingBottom: 6 }}>ĐẦU ĐỌC THẺ GẦN</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <FlexRow label="Đầu đọc 1:" labelWidth={80}>
                      <select style={inputStyle} value={activeLaneData.readerNear} onChange={e => updateLane(activeLaneData.id, 'readerNear', e.target.value)}><option>Không</option><option>COM1</option><option>COM2</option><option>COM3</option><option>COM4</option></select>
                      <button style={smallBtnStyle} title="Nhấn để kiểm tra kết nối với thiết bị COM này">Thử</button>
                    </FlexRow>
                    <FlexRow label="Đầu đọc 2:" labelWidth={80}>
                      <select style={inputStyle} value={activeLaneData.readerNearPlus} onChange={e => updateLane(activeLaneData.id, 'readerNearPlus', e.target.value)}><option>Không</option><option>COM1</option><option>COM2</option><option>COM3</option><option>COM4</option></select>
                      <button style={smallBtnStyle} title="Nhấn để kiểm tra kết nối với thiết bị COM này">Thử</button>
                    </FlexRow>
                    <FlexRow label="Sau khi lưu:" labelWidth={80}>
                      <select style={inputStyle} value={activeLaneData.readerNearAction} onChange={e => updateLane(activeLaneData.id, 'readerNearAction', e.target.value)}><option>Ẩn thông tin</option><option>Hiện thông tin</option></select>
                    </FlexRow>
                  </div>
                </div>

                <div style={{ border: "1px solid #cbd5e1", borderRadius: 6, padding: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#334155", marginBottom: 12, borderBottom: "1px solid #f1f5f9", paddingBottom: 6 }}>ĐẦU ĐỌC TẦM XA (UHF)</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <FlexRow label="Kết nối:" labelWidth={70}>
                      <select style={inputStyle} value={activeLaneData.readerFar} onChange={e => updateLane(activeLaneData.id, 'readerFar', e.target.value)}><option>Không</option><option>TCP/IP</option><option>COM</option></select>
                    </FlexRow>
                    <FlexRow label="Giao thức:" labelWidth={70}>
                      <select style={inputStyle} value={activeLaneData.readerFarModule} onChange={e => updateLane(activeLaneData.id, 'readerFarModule', e.target.value)}><option>Answer</option><option>Active</option></select>
                    </FlexRow>
                    <FlexRow label="Mạng:" labelWidth={70}>
                      <input style={inputStyle} placeholder="IP" value={activeLaneData.readerFarIp} onChange={e => updateLane(activeLaneData.id, 'readerFarIp', e.target.value)} />
                      <input style={{...inputStyle, width: 60}} placeholder="Port" value={activeLaneData.readerFarPort} onChange={e => updateLane(activeLaneData.id, 'readerFarPort', e.target.value)} />
                      <button style={smallBtnStyle} title="Nhấn để kiểm tra kết nối thiết bị TCP/IP">Thử</button>
                    </FlexRow>
                  </div>
                </div>
              </div>

              {/* Cameras */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {activeLaneData.cameras.slice(0, activeLaneData.camCount).map((cam, i) => (
                  <CameraBox 
                    key={i}
                    camIndex={i}
                    laneId={activeLaneData.id}
                    camData={cam}
                    updateCamera={updateCamera}
                    availableCameras={availableCameras}
                  />
                ))}
              </div>

            </div>
          ) : null}

        </div>
      </div>

      {/* Custom Modal Thông Báo */}
      {modalMsg && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(15, 23, 42, 0.5)", zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(2px)" }}>
          <div style={{ background: "#fff", padding: "20px 24px", borderRadius: "10px", width: "380px", maxWidth: "90%", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}>
            <h3 style={{ margin: "0 0 12px 0", fontSize: 16, color: "#0f172a", fontWeight: 800 }}>Thông báo hệ thống</h3>
            <p style={{ margin: "0 0 24px 0", color: "#475569", fontSize: 14, lineHeight: 1.5 }}>{modalMsg}</p>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button onClick={() => setModalMsg("")} style={{ padding: "8px 20px", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "6px", fontWeight: 700, cursor: "pointer", outline: "none" }}>Đồng ý</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Ô input có nút bấm lồng bên trong
const InputWithInnerButton = ({ value, onChange, btnText, onBtnClick }) => (
  <div style={{ position: "relative", display: "flex", flex: 1 }}>
    <input style={{ ...inputStyle, paddingRight: 48 }} value={value} onChange={onChange} />
    <button onClick={onBtnClick} style={{ position: "absolute", right: 2, top: 2, bottom: 2, background: "#e2e8f0", border: "none", borderRadius: 2, padding: "0 8px", fontSize: 11, fontWeight: 700, cursor: "pointer", color: "#334155" }}>
      {btnText}
    </button>
  </div>
);

const CameraBox = ({ camIndex, laneId, camData, updateCamera, availableCameras }) => {
  return (
    <div style={{ border: "1px solid #cbd5e1", borderRadius: 6, padding: "12px 14px", background: "#fff", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", gap: 4 }}>
        <input style={{ ...inputStyle, fontWeight: 800, color: "var(--color-primary)", fontSize: 13, border: "none", background: "transparent", padding: 0 }} value={camData.label} onChange={e => updateCamera(laneId, camIndex, 'label', e.target.value)} placeholder="Tên Camera..." />
        <select 
          style={{ ...inputStyle, width: 24, padding: 0, cursor: "pointer", background: "transparent", border: "none" }} 
          title="Chọn từ danh sách thiết bị có sẵn"
          onChange={e => {
            const selected = availableCameras.find(c => c.ipAddress === e.target.value);
            if (selected) {
              updateCamera(laneId, camIndex, 'ip', selected.ipAddress);
              if(selected.name) updateCamera(laneId, camIndex, 'label', selected.name);
            }
          }}
          value=""
        >
          <option value="" disabled>▼</option>
          {availableCameras.map(c => <option key={c._id} value={c.ipAddress}>{c.name} ({c.ipAddress})</option>)}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: "10px 12px" }}>
        {/* Hàng 1: IP (6) - Cổng (3) - Kênh (3) */}
        <div style={{ gridColumn: "span 6" }}>
          <FlexRow label="IP:" labelWidth={65}>
            <input style={inputStyle} value={camData.ip} onChange={e => updateCamera(laneId, camIndex, 'ip', e.target.value)} />
          </FlexRow>
        </div>
        <div style={{ gridColumn: "span 3" }}>
          <FlexRow label="Cổng:" labelWidth={50}>
            <input style={inputStyle} value={camData.port} onChange={e => updateCamera(laneId, camIndex, 'port', e.target.value)} />
          </FlexRow>
        </div>
        <div style={{ gridColumn: "span 3" }}>
          <FlexRow label="Kênh:" labelWidth={40}>
            <input style={inputStyle} value={camData.channel} onChange={e => updateCamera(laneId, camIndex, 'channel', e.target.value)} />
          </FlexRow>
        </div>
        
        {/* Hàng 2: Tài khoản (6) - Mật khẩu (6) */}
        <div style={{ gridColumn: "span 6" }}>
          <FlexRow label="Tài khoản:" labelWidth={65}>
            <input style={inputStyle} value={camData.user} onChange={e => updateCamera(laneId, camIndex, 'user', e.target.value)} />
          </FlexRow>
        </div>
        <div style={{ gridColumn: "span 6" }}>
          <FlexRow label="Mật khẩu:" labelWidth={50}>
            <input type="password" style={inputStyle} value={camData.pass} onChange={e => updateCamera(laneId, camIndex, 'pass', e.target.value)} />
          </FlexRow>
        </div>
      </div>
    </div>
  );
};

// Component FlexRow: Đổi textAlign từ right -> left
const FlexRow = ({ label, labelWidth, children }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
    <label style={{ 
      fontSize: 12, 
      fontWeight: 700, 
      color: "#475569", 
      width: labelWidth, 
      textAlign: "left", // <-- Căn lề trái theo yêu cầu
      flexShrink: 0,
      whiteSpace: "nowrap"
    }}>
      {label}
    </label>
    <div style={{ display: "flex", gap: 6, flex: 1, minWidth: 0 }}>
      {children}
    </div>
  </div>
);

const menuItemStyle = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  padding: "10px 12px",
  borderRadius: 6,
  fontSize: 13,
  fontWeight: 700,
  cursor: "pointer",
  transition: "background 0.2s"
};

const dropdownItemStyle = {
  padding: "8px 12px",
  fontSize: 12,
  fontWeight: 700,
  color: "#334155",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 8,
  borderRadius: 4
};

const inputStyle = {
  width: "100%",
  padding: "6px 8px",
  border: "1px solid #cbd5e1",
  borderRadius: 4,
  fontSize: 12,
  fontWeight: 600,
  background: "#fff",
  color: "#1e293b",
  outline: "none",
  boxSizing: "border-box"
};

const btnStyle = {
  padding: "6px 12px",
  border: "1px solid #cbd5e1",
  borderRadius: 4,
  background: "#fff",
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
  color: "#334155",
  boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
  display: "inline-flex",
  alignItems: "center",
  gap: 6
};

const smallBtnStyle = {
  padding: "4px 10px",
  border: "1px solid #cbd5e1",
  borderRadius: 4,
  background: "#e2e8f0",
  fontSize: 11,
  fontWeight: 700,
  cursor: "pointer",
  color: "#334155",
  display: "inline-flex",
  alignItems: "center",
  gap: 4
};

export default HeThong;
