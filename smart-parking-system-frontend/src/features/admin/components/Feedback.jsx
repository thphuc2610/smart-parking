import React from "react";
import { FiCheckCircle } from "react-icons/fi";
import { adminService } from "../../../infrastructure/api";
import { formatDateTime } from "../utils";

const Feedback = ({ feedbacks = [], setLoading, showMessage, refreshData }) => {
  const [filter, setFilter] = React.useState("all");

  const updateFeedbackStatus = async (feedback, status) => {
    try {
      setLoading(true);
      await adminService.updateFeedbackStatus(feedback._id, status);
      showMessage("success", "Đã cập nhật trạng thái phản hồi");
      await refreshData();
    } catch (error) {
      showMessage("error", error.response?.data?.message || "Không thể cập nhật phản hồi");
    } finally {
      setLoading(false);
    }
  };

  const filtered = feedbacks.filter(f => filter === "all" ? true : f.status === filter);

  const stats = [
    { id: "all", label: "Tổng phản hồi", value: feedbacks.length, color: "var(--color-primary)" },
    { id: "pending", label: "Chờ xử lý", value: feedbacks.filter(f => f.status !== "resolved").length, color: "#f59e0b" },
    { id: "resolved", label: "Đã xử lý", value: feedbacks.filter(f => f.status === "resolved").length, color: "#10b981" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
      <h2 style={{ margin: "0 0 4px 4px", fontSize: 20, fontWeight: 800 }}>Phản hồi khách hàng</h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 16
      }}>
        {stats.map((stat, i) => (
          <div 
            key={i} 
            onClick={() => setFilter(stat.id)}
            style={{
              background: "#fff",
              padding: "16px",
              borderRadius: 14,
              border: "1px solid var(--color-border)",
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
              cursor: "pointer",
              transition: "transform 0.2s, border-color 0.2s",
              borderColor: filter === stat.id ? stat.color : "var(--color-border)",
              transform: filter === stat.id ? "translateY(-2px)" : "none"
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.02em" }}>{stat.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gap: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 80px 2fr 150px", gap: 12, padding: "0 16px", color: "#64748b", fontSize: 11, fontWeight: 800, textTransform: "uppercase" }}>
          <span style={{ textAlign: "center" }}>Người gửi</span>
          <span style={{ textAlign: "center" }}>Chủ đề</span>
          <span style={{ textAlign: "center" }}>Đánh giá</span>
          <span style={{ textAlign: "center" }}>Nội dung</span>
          <span style={{ textAlign: "center" }}>Trạng thái</span>
        </div>

        {filtered.map((feedback) => (
          <div key={feedback._id} style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 80px 2fr 150px",
            gap: 12,
            alignItems: "center",
            padding: 16,
            background: "#fff",
            borderRadius: 14,
            border: "1px solid var(--color-border)",
            fontSize: 13,
            fontWeight: 800
          }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontWeight: 800 }}>{feedback.name || feedback.userId?.name || "-"}</div>
              <div style={{ fontSize: 11, color: "#64748b", marginTop: 4, fontWeight: 800 }}>{formatDateTime(feedback.createdAt)}</div>
            </div>
            <div style={{ textAlign: "center" }}>{feedback.subject || "-"}</div>
            <div style={{ textAlign: "center", fontWeight: 800, color: "var(--color-primary)" }}>{feedback.rating || 0}/5</div>
            <div style={{ textAlign: "center", color: "#475569", fontStyle: "italic" }}>"{feedback.message}"</div>
            <div style={{ display: "flex", justifyContent: "center" }}>
              {feedback.status === "resolved" ? (
                <span style={{ color: "#166534", fontSize: 12, fontWeight: 800 }}>ĐÃ XỬ LÝ</span>
              ) : (
                <button
                  onClick={() => updateFeedbackStatus(feedback, "resolved")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 12px",
                    borderRadius: 8,
                    background: "var(--color-primary)",
                    color: "#fff",
                    border: "none",
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  <FiCheckCircle /> GIẢI QUYẾT
                </button>
              )}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: 40, background: "#fff", borderRadius: 14, border: "1px dashed var(--color-border)", color: "#64748b", fontWeight: 800 }}>
            Không có phản hồi nào phù hợp.
          </div>
        )}
      </div>
    </div>
  );
};

export default Feedback;
