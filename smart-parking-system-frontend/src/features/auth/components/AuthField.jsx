const AuthField = ({
  autoComplete,
  disabled,
  icon,
  id,
  label,
  name,
  onChange,
  onTogglePassword,
  placeholder,
  showPassword,
  type,
  value,
}) => {
  const isPassword = type === "password";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <label
        htmlFor={id}
        style={{
          color: "#374151",
          fontSize: 14,
          fontWeight: 800,
          letterSpacing: 0.5,
          textTransform: "uppercase",
        }}
      >
        {label}
      </label>
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: 14,
            fontSize: 18,
            pointerEvents: "none",
          }}
        >
          {icon}
        </span>
        <input
          type={isPassword && showPassword ? "text" : type}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          style={{
            width: "100%",
            padding: isPassword ? "12px 70px 12px 45px" : "12px 14px 12px 45px",
            border: "2px solid #e5e7eb",
            borderRadius: 8,
            background: disabled ? "#f3f4f6" : "#f9fafb",
            color: disabled ? "#9ca3af" : "#172033",
            cursor: disabled ? "not-allowed" : "text",
            fontSize: 14,
          }}
        />
        {isPassword && (
          <button
            type="button"
            onClick={onTogglePassword}
            disabled={disabled}
            style={{
              position: "absolute",
              right: 12,
              padding: "4px 8px",
              border: 0,
              background: "none",
              color: "#1f2937",
              cursor: disabled ? "not-allowed" : "pointer",
              fontSize: 14,
              opacity: disabled ? 0.5 : 1,
            }}
          >
            {showPassword ? "Ẩn" : "Hiện"}
          </button>
        )}
      </div>
    </div>
  );
};

export default AuthField;
