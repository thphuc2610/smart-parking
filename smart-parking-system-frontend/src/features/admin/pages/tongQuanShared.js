import React from "react";

const safeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const getOccupancyStatus = (occupancy) => {
  if (occupancy < 60) {
    return {
      tone: "success",
      label: "Dư địa tốt",
      hint: "Bãi còn nhiều chỗ trống, vận hành thoáng.",
    };
  }

  if (occupancy < 85) {
    return {
      tone: "warning",
      label: "Khai thác cao",
      hint: "Lưu lượng tốt, cần theo dõi phân bổ chỗ đỗ.",
    };
  }

  return {
    tone: "danger",
    label: "Gần đầy",
    hint: "Cần ưu tiên điều phối để tránh quá tải.",
  };
};

const getProductivityStatus = (overdueRate) => {
  if (overdueRate <= 5) {
    return {
      tone: "success",
      label: "Nhịp xử lý tốt",
      hint: "Tỷ lệ quá giờ thấp, dòng xe được xử lý ổn định.",
    };
  }

  if (overdueRate <= 12) {
    return {
      tone: "warning",
      label: "Cần theo dõi",
      hint: "Có dấu hiệu xe lưu lại lâu hơn mức kỳ vọng.",
    };
  }

  return {
    tone: "danger",
    label: "Áp lực cao",
    hint: "Số xe quá giờ tăng, nên kiểm tra điều phối.",
  };
};

const getQualityStatus = (deviceRate) => {
  if (deviceRate >= 95) {
    return {
      tone: "success",
      label: "Hạ tầng ổn định",
      hint: "Phần lớn thiết bị đang online và sẵn sàng.",
    };
  }

  if (deviceRate >= 80) {
    return {
      tone: "warning",
      label: "Một số điểm cần chú ý",
      hint: "Tỷ lệ online tốt nhưng vẫn còn thiết bị cần kiểm tra.",
    };
  }

  return {
    tone: "danger",
    label: "Thiết bị gián đoạn",
    hint: "Hạ tầng cần được rà soát để tránh ảnh hưởng trải nghiệm.",
  };
};

const toneStyles = {
  success: {
    badgeBg: "#dcfce7",
    badgeColor: "#166534",
    rail: "#22c55e",
    accent: "#16a34a",
  },
  warning: {
    badgeBg: "#fef3c7",
    badgeColor: "#92400e",
    rail: "#f59e0b",
    accent: "#d97706",
  },
  danger: {
    badgeBg: "#fee2e2",
    badgeColor: "#991b1b",
    rail: "#ef4444",
    accent: "#dc2626",
  },
  info: {
    badgeBg: "#dbeafe",
    badgeColor: "#1e40af",
    rail: "#3b82f6",
    accent: "#2563eb",
  },
  slate: {
    badgeBg: "#e2e8f0",
    badgeColor: "#334155",
    rail: "#64748b",
    accent: "#475569",
  },
};

const StatusBadge = ({ tone = "slate", children }) => {
  const theme = toneStyles[tone] || toneStyles.slate;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        width: "fit-content",
        padding: "5px 10px",
        borderRadius: 999,
        background: theme.badgeBg,
        color: theme.badgeColor,
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: 0.2,
      }}
    >
      {children}
    </span>
  );
};

const MetricCard = ({ title, value, caption, hint, tone = "slate" }) => {
  const theme = toneStyles[tone] || toneStyles.slate;
  return (
    <article
      style={{
        display: "grid",
        gap: 10,
        minHeight: 150,
        padding: 16,
        border: "1px solid rgba(148, 163, 184, 0.24)",
        borderRadius: 18,
        background: "rgba(255, 255, 255, 0.9)",
        boxShadow: "0 14px 34px rgba(15, 23, 42, 0.08)",
        backdropFilter: "blur(6px)",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "grid", gap: 4 }}>
          <span
            style={{
              color: "#475569",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 0.7,
              textTransform: "uppercase",
            }}
          >
            {title}
          </span>
          <strong
            style={{
              color: "#0f172a",
              fontSize: 28,
              fontWeight: 800,
              lineHeight: 1,
            }}
          >
            {value}
          </strong>
        </div>
        <span
          style={{
            minWidth: 12,
            height: 12,
            marginTop: 4,
            borderRadius: 999,
            background: theme.rail,
            boxShadow: `0 0 0 6px ${theme.badgeBg}`,
          }}
        />
      </div>
      <div
        style={{
          display: "grid",
          gap: 8,
          padding: 12,
          borderRadius: 14,
          background: "linear-gradient(180deg, rgba(248, 250, 252, 0.96), rgba(241, 245, 249, 0.92))",
        }}
      >
        <StatusBadge tone={tone}>{caption}</StatusBadge>
        <p style={{ margin: 0, color: "#475569", fontSize: 12.5, lineHeight: 1.55 }}>{hint}</p>
      </div>
    </article>
  );
};

const ProgressRow = ({ label, value, max = 100, tone = "info", hint }) => {
  const theme = toneStyles[tone] || toneStyles.info;
  const percent = clamp(max > 0 ? Math.round((value / max) * 100) : 0, 0, 100);

  return (
    <div style={{ display: "grid", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <span style={{ color: "#334155", fontSize: 13, fontWeight: 800 }}>{label}</span>
        <strong style={{ color: "#0f172a", fontSize: 13, fontWeight: 800 }}>{value}</strong>
      </div>
      <div
        style={{
          height: 10,
          borderRadius: 999,
          background: "#e2e8f0",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: "100%",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${theme.rail}, ${theme.accent})`,
          }}
        />
      </div>
      <span style={{ color: "#64748b", fontSize: 12, lineHeight: 1.45 }}>{hint}</span>
    </div>
  );
};

export {
  clamp,
  getOccupancyStatus,
  getProductivityStatus,
  getQualityStatus,
  safeNumber,
  StatusBadge,
  MetricCard,
  ProgressRow,
};
