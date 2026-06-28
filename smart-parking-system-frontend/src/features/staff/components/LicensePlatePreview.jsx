import { getLicensePlateImage } from "../utils";

const LicensePlatePreview = ({
  isCompact = false,
  isPanelDesktop = false,
  size = "card",
  vehicle,
}) => {
  const imageUrl = getLicensePlateImage(vehicle);
  const isTable = size === "table";
  const containerStyle = isTable
    ? {
      display: "inline-grid",
      minWidth: 80,
      maxWidth: "100%",
      minHeight: 0,
      boxSizing: "border-box",
      placeItems: "center",
      overflow: "hidden",
      padding: 0,
      border: "none",
      background: "transparent",
      color: "var(--color-text)",
    }
    : {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "100%",
      height: isPanelDesktop ? 160 : "100%",
      minHeight: 0,
      boxSizing: "border-box",
      overflow: "hidden",
      padding: isCompact ? 4 : 6,
      border: "1px solid var(--color-border-strong)",
      borderRadius: 6,
      background: "var(--color-surface-placeholder)",
      color: "var(--color-text)",
    };

  return (
    <div style={containerStyle}>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt="Biển số xe"
          style={{
            display: "block",
            width: isTable ? "auto" : "100%",
            maxWidth: "100%",
            height: isTable ? 30 : "100%",
            maxHeight: "100%",
            objectFit: "contain",
            background: "var(--color-dark)",
          }}
        />
      ) : (
        <strong
          style={{
            padding: isTable
              ? "0 4px"
              : isPanelDesktop
                ? "2px 6px"
                : isCompact
                  ? "6px 8px"
                  : "8px 12px",
            color: "var(--color-text)",
            fontWeight: 800,
            letterSpacing: isTable ? 0.4 : 0,
            textAlign: "center",
            whiteSpace: "normal",
            wordBreak: "break-word",
            overflowWrap: "break-word",
          }}
        >
          {vehicle?.vehicleNumber}
        </strong>
      )}
    </div>
  );
};

export default LicensePlatePreview;
