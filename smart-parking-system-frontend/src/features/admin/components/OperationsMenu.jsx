import React from "react";
import { adminControlPanelItemsUnique, getAdminModuleById } from "../constants";

const getGridSize = (itemCount) => {
  if (itemCount <= 16) return { columns: 4, rows: 4 };
  if (itemCount <= 24) return { columns: 4, rows: 6 };
  if (itemCount <= 32) return { columns: 5, rows: 7 };
  return { columns: 6, rows: Math.ceil(itemCount / 6) };
};

const OperationsMenu = ({ onNavigate }) => {
  const { columns, rows } = getGridSize(adminControlPanelItemsUnique.length);

  return (
    <section
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        gridAutoFlow: "row",
        gap: 10,
        minHeight: 0,
        height: "100%",
      }}
    >
      {adminControlPanelItemsUnique.map((item) => {
        const module = getAdminModuleById(item.id);

        if (!module || !module.icon) {
          console.warn("Module not found:", item.id);
          return null;
        }
        
        const Icon = module.icon;
        return (
          <button
            type="button"
            key={`${item.section}-${item.id}`}
            onClick={() => onNavigate(item.id)}
            style={{
              border: 0,
              borderRadius: "var(--radius-md)",
              cursor: "pointer",
              fontWeight: 800,
              fontFamily: "inherit",
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              width: "100%",
              height: "100%",
              minHeight: 0,
              boxSizing: "border-box",
              padding: "10px 10px",
              borderColor: "transparent",
              background: "linear-gradient(180deg, #ffffff, #f8fafc)",
              boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
              color: "var(--color-text)",
              textAlign: "left",
            }}
          >
            <Icon
              style={{
                width: 32,
                height: 32,
                flex: "0 0 auto",
                padding: 6,
                borderRadius: 12,
                background: "rgba(37, 99, 235, 0.1)",
                color: "var(--color-primary)",
              }}
            />
            <span style={{ minWidth: 0, overflow: "hidden" }}>
              <strong
                style={{
                  display: "block",
                  overflow: "hidden",
                  marginTop: 0,
                  color: "var(--color-primary)",
                  fontSize: 12.5,
                  lineHeight: 1.1,
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {module.label}
              </strong>
              <small
                style={{
                  display: "-webkit-box",
                  overflow: "hidden",
                  marginTop: 3,
                  color: "#475569",
                  fontSize: 10,
                  fontWeight: 800,
                  lineHeight: 1.2,
                  WebkitBoxOrient: "vertical",
                  WebkitLineClamp: 2,
                }}
              >
                {item.desc}
              </small>
            </span>
          </button>
        );
      })}
    </section>
  );
};

export default OperationsMenu;
