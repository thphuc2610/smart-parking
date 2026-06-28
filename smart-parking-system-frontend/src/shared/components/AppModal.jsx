import { useEffect } from "react";

const AppModal = ({
  ariaLabel,
  children,
  contentStyle,
  isOpen,
  onClose,
  panelStyle,
  zIndex = 100,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;

      event.preventDefault();
      onClose?.();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      style={{
        position: "fixed",
        inset: 0,
        zIndex,
        display: "grid",
        placeItems: "center",
        padding: 16,
        background: "rgba(15, 23, 42, 0.46)",
      }}
    >
      <div
        style={{
          display: "grid",
          width: "var(--modal-width)",
          minHeight: "var(--modal-min-height)",
          maxHeight: "var(--modal-max-height)",
          padding: "28px 30px",
          overflow: "hidden",
          border: `1px solid var(--color-border)`,
          borderRadius: "var(--radius-lg)",
          background: "var(--color-surface)",
          boxShadow: "var(--shadow-modal)",
          boxSizing: "border-box",
          ...panelStyle,
        }}
      >
        <div
          style={{
            display: "grid",
            minHeight: 0,
            overflow: "auto",
            ...contentStyle,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default AppModal;
