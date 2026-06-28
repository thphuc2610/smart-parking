const AuthErrorBanner = ({ message }) => {
  if (!message) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        marginBottom: 24,
        padding: "12px 16px",
        border: "1px solid #fecaca",
        borderLeft: "4px solid #ef4444",
        borderRadius: 8,
        background: "#fee2e2",
        color: "#991b1b",
        fontSize: 14,
        fontWeight: 800,
      }}
    >
      <span style={{ flexShrink: 0, fontSize: 18 }}>!</span>
      <span>{message}</span>
    </div>
  );
};

export default AuthErrorBanner;
