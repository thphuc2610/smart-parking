const labelStyle = {
  color: "var(--color-text-muted)",
  fontSize: 11,
  fontWeight: 800,
  textTransform: "uppercase",
};

const inputStyle = {
  width: "100%",
  height: 34,
  padding: "7px 9px",
  border: "1px solid var(--color-border)",
  borderRadius: "var(--radius-sm)",
  background: "var(--color-surface)",
  color: "var(--color-text)",
  fontSize: 13,
  fontWeight: 800,
  outline: "none",
};

const FilterInput = ({
  autoFocus = false,
  label,
  onChange,
  type = "text",
  value,
}) => (
  <label style={{ display: "grid", gap: 4, minWidth: 0 }}>
    <span style={labelStyle}>{label}</span>
    <input
      autoFocus={autoFocus}
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      style={inputStyle}
    />
  </label>
);

const FilterSelect = ({ label, onChange, options, value }) => (
  <label style={{ display: "grid", gap: 4, minWidth: 0 }}>
    <span style={labelStyle}>{label}</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      style={inputStyle}
    >
      {options.map(([optionValue, labelText]) => (
        <option key={optionValue} value={optionValue}>
          {labelText}
        </option>
      ))}
    </select>
  </label>
);

export { FilterInput, FilterSelect };
