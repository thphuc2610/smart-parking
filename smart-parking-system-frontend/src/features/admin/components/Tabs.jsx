import React from 'react';

const Tabs = ({ modules, activeModule, onChange }) => (
  <nav
    aria-label="Chức năng máy quản lý"
    style={{
      display: "grid",
      gap: 8,
      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    }}
  >
    {modules.map((module) => {
      const Icon = module.icon;
      return (
        <button
          key={module.id}
          style={{
            display: "grid",
            gridTemplateColumns: "20px 1fr",
            gap: 8,
            alignItems: "center",
            padding: "10px 12px",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-sm)",
            background: activeModule === module.id ? "var(--color-primary-light)" : "var(--color-surface)",
            color: activeModule === module.id ? "var(--color-primary)" : "var(--color-text)",
            cursor: "pointer",
            fontWeight: 800,
            textAlign: "left",
          }}
          onClick={() => onChange(module.id)}
          type="button"
        >
          <Icon />
          <span>{module.label}</span>
        </button>
      );
    })}
  </nav>
);

export default Tabs;
