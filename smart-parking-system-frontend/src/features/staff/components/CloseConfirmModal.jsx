import { AppModal } from "../../../shared/components";

const CloseConfirmModal = ({
  confirmLabel = "Đóng",
  description = "Bạn có chắc muốn đóng phần mềm không?",
  isOpen,
  onCancel,
  onConfirm,
  title = "Xác nhận đóng phần mềm",
}) => {
  if (!isOpen) return null;

  return (
    <AppModal
      ariaLabel={title}
      isOpen={isOpen}
      onClose={onCancel}
      contentStyle={{
        gridTemplateRows: "1fr auto",
        alignContent: "stretch",
        gap: 22,
      }}
    >
      <div
        style={{
          display: "grid",
          alignContent: "center",
          gap: 12,
        }}
      >
        <div style={{ display: "grid", gap: 8 }}>
          <strong
            style={{
              color: "var(--color-text)",
              fontSize: 24,
              fontWeight: 800,
              lineHeight: 1.2,
            }}
          >
            {title}
          </strong>
          <span
            style={{
              color: "var(--color-text-muted)",
              fontSize: 16,
              fontWeight: 800,
              lineHeight: 1.45,
            }}
          >
            {description}
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 10,
        }}
      >
        <button
          type="button"
          onClick={onCancel}
          style={{
            minWidth: 108,
            height: 40,
            padding: "8px 16px",
            border: 0,
            borderRadius: "var(--radius-sm)",
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 800,
            background: "var(--color-danger-soft)",
            color: "var(--color-primary)",
          }}
        >
          Hủy
        </button>
        <button
          type="button"
          onClick={onConfirm}
          style={{
            minWidth: 108,
            height: 40,
            padding: "8px 16px",
            border: 0,
            borderRadius: "var(--radius-sm)",
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 800,
            background: "var(--color-danger)",
            color: "#ffffff",
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </AppModal>
  );
};

export default CloseConfirmModal;
