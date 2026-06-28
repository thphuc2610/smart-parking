import React from "react";

const fieldStyle = {
  width: "100%",
  minHeight: 40,
  padding: "9px 11px",
  border: "1px solid #cfd8e3",
  borderRadius: 10,
  background: "#ffffff",
  color: "#0f172a",
  font: "inherit",
  fontSize: 12.5,
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.75)",
};

const cardStyle = {
  display: "grid",
  gap: 14,
  padding: 16,
  border: "1px solid #d7dee8",
  borderRadius: 16,
  background: "linear-gradient(180deg, #ffffff, #f7faff)",
  boxShadow: "0 10px 24px rgba(15, 23, 42, 0.05)",
};

const actionStyle = (primary = false) => ({
  minHeight: 36,
  padding: "8px 12px",
  border: "1px solid #cfd8e3",
  borderRadius: 10,
  background: primary ? "#1d4ed8" : "#ffffff",
  color: primary ? "#ffffff" : "#1d4ed8",
  cursor: "pointer",
  fontSize: 12.5,
  fontWeight: 800,
  boxShadow: primary ? "0 8px 18px rgba(29, 78, 216, 0.18)" : "none",
});

const FeatureWorkspace = ({ config }) => (
  <section style={{ display: "grid", gap: 12 }}>
    <div style={cardStyle}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "grid", gap: 6 }}>
          <p style={{ margin: 0, color: "#1d4ed8", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            {config.group}
          </p>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 950, lineHeight: 1.15, color: "#0f172a" }}>{config.title}</h2>
          <p style={{ margin: 0, color: "#64748b", fontSize: 12.5, lineHeight: 1.45 }}>
            {config.previewTitle || "Màn hình thao tác tập trung cho kiểm tra, cập nhật và đối soát vận hành."}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {(config.actions || ["Thêm", "Sửa", "Xóa", "Lưu"]).map((action, index) => (
            <button key={action} type="button" style={actionStyle(index === (config.actions || []).length - 1)}>
              {action}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.08fr) minmax(300px, 0.92fr)", gap: 14, alignItems: "start" }}>
        <form style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
          {(config.fields || []).map((field) => (
            <label
              key={field.name}
              style={{
                display: "grid",
                gap: 5,
                color: "#64748b",
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            >
              {field.label}
              {field.type === "select" ? (
                <select defaultValue={field.value || ""} style={fieldStyle}>
                  {(field.options || []).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  defaultValue={field.value || ""}
                  rows={3}
                  style={{
                    ...fieldStyle,
                    minHeight: 92,
                    gridColumn: "1 / -1",
                    resize: "vertical",
                  }}
                />
              ) : (
                <input type={field.type || "text"} defaultValue={field.value || ""} style={fieldStyle} />
              )}
            </label>
          ))}
        </form>

        <div style={{ display: "grid", gap: 12, padding: 14, border: "1px solid #d7dee8", borderRadius: 14, background: "#f8fafc" }}>
          <div style={{ display: "grid", gap: 4 }}>
            <h3 style={{ margin: 0, color: "#1d4ed8", fontSize: 13.5, fontWeight: 800 }}>
              {config.previewTitle || "Thông tin xử lý"}
            </h3>
            <p style={{ margin: 0, color: "#64748b", fontSize: 12.5 }}>
              Kiểm tra dữ liệu đầu vào trước khi lưu để hạn chế sai slot, sai bãi hoặc sai trạng thái.
            </p>
          </div>
          <ul style={{ display: "grid", gap: 8, margin: 0, paddingLeft: 18, color: "#334155", fontSize: 12.5, lineHeight: 1.45 }}>
            {(config.checklist || []).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div style={{ display: "grid", gap: 8, padding: 12, borderRadius: 12, background: "#ffffff", border: "1px solid #e2e8f0" }}>
            <span style={{ color: "#64748b", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase" }}>
              Gợi ý vận hành
            </span>
            <div style={{ display: "grid", gap: 6, color: "#0f172a", fontSize: 12.5, lineHeight: 1.45 }}>
              <span>• Tìm nhanh theo biển số, mã thẻ hoặc cổng xử lý.</span>
              <span>• Mọi thay đổi phải gắn với người thao tác và thời điểm.</span>
              <span>• Nên giữ trạng thái online/offline rõ ràng cho thiết bị.</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div style={cardStyle}>
      <div style={{ display: "grid", gap: 4 }}>
        <p style={{ margin: 0, color: "#1d4ed8", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Dữ liệu mẫu
        </p>
        <h2 style={{ margin: 0, fontSize: 17, fontWeight: 950 }}>{config.tableTitle || "Danh sách"}</h2>
      </div>

      <div style={{ overflow: "auto", border: "1px solid #d7dee8", borderRadius: 14, background: "#ffffff" }}>
        <table style={{ width: "100%", minWidth: 720, borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {(config.columns || []).map((column) => (
                <th
                  key={column}
                  style={{
                    padding: "10px 12px",
                    borderBottom: "1px solid #d7dee8",
                    background: "#f3f7fc",
                    color: "#475569",
                    fontSize: 10.5,
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    textAlign: "center",
                    whiteSpace: "nowrap",
                  }}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(config.rows || []).map((row, index) => (
              <tr key={`${config.title}-${index}`} style={{ background: index % 2 === 0 ? "#ffffff" : "#f9fbfe" }}>
                {row.map((cell, cellIndex) => (
                  <td
                    key={`${config.title}-${index}-${cellIndex}`}
                    style={{
                      padding: "10px 12px",
                      borderBottom: "1px solid #e2e8f0",
                      borderRight: "1px solid #edf2f7",
                      color: "#0f172a",
                      fontSize: 12.5,
                      textAlign: "center",
                      verticalAlign: "middle",
                    }}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </section>
);

export default FeatureWorkspace;
