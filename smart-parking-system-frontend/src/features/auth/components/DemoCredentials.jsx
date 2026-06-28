const DemoCredentials = () => (
  <div
    style={{
      marginTop: 20,
      padding: 16,
      borderRadius: 8,
      background: "#f9fafb",
    }}
  >
    <p
      style={{
        margin: "0 0 12px",
        color: "#374151",
        fontSize: 12,
        fontWeight: 800,
        letterSpacing: 0.5,
        textTransform: "uppercase",
      }}
    >
      Tài khoản demo:
    </p>
    <div
      style={{
        padding: "8px 12px",
        borderLeft: "3px solid #667eea",
        borderRadius: 6,
        background: "#ffffff",
        color: "#1f2937",
        fontSize: 12,
        display: "grid",
        gap: 4,
      }}
    >
      <div>
        <strong style={{ color: "#667eea", fontWeight: 800 }}>Staff:</strong>{" "}
        staff@example.com / staff123
      </div>
      <div>
        <strong style={{ color: "#667eea", fontWeight: 800 }}>Admin:</strong>{" "}
        admin@example.com / admin123
      </div>
    </div>
  </div>
);

export default DemoCredentials;
