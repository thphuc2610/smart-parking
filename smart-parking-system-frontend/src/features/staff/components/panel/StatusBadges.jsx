import { AI_STATUS_LABELS } from "../../constants";
import { getStatusLabel } from "../../utils";

const StatusBadge = ({ vehicle }) => {
  const completed = vehicle?.sessionStatus === "completed";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 74,
        padding: "4px 8px",
        borderRadius: "var(--radius-sm)",
        background: completed ? "#dcfce7" : "var(--color-primary-light)",
        color: completed ? "var(--color-success)" : "var(--color-primary)",
        fontSize: 12,
        fontWeight: 800,
        whiteSpace: "nowrap",
      }}
    >
      {getStatusLabel(vehicle)}
    </span>
  );
};

const AiStatusBadge = ({ status }) => {
  const color =
    status === "success"
      ? "var(--color-success)"
      : status === "ocr_error"
        ? "var(--color-danger)"
        : "var(--color-text-muted)";
  const background =
    status === "success"
      ? "#dcfce7"
      : status === "ocr_error"
        ? "var(--color-danger-soft)"
        : "var(--color-surface-muted)";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 92,
        padding: "4px 8px",
        borderRadius: "var(--radius-sm)",
        background,
        color,
        fontSize: 12,
        fontWeight: 800,
        whiteSpace: "nowrap",
      }}
    >
      {AI_STATUS_LABELS[status] || status}
    </span>
  );
};

export { AiStatusBadge, StatusBadge };
