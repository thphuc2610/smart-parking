import React from "react";
import { FiSearch } from "react-icons/fi";

const SearchBlock = ({
  displayedModules,
  handleSubmit,
  inputRef,
  isSearchOpen,
  keyword,
  openModule,
  searchRef,
  setIsSearchOpen,
  setKeyword,
}) => (
  <div
    style={{
      display: "grid",
      gridTemplateRows: "auto 1fr",
      gap: 6,
      minHeight: "var(--staff-header-block-min-height)",
      padding: "var(--staff-header-padding-y) var(--staff-header-padding-x)",
      borderRight: "1px solid var(--color-border)",
    }}
  >
    <span
      style={{
        color: "var(--color-text-muted)",
        fontSize: "var(--staff-header-title-font)",
        fontWeight: 800,
        textTransform: "uppercase",
        lineHeight: 1.2,
        whiteSpace: "nowrap",
      }}
    >
      Tìm kiếm
    </span>
    <form
      onSubmit={handleSubmit}
      ref={searchRef}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        width: "100%",
        minWidth: 0,
        margin: 0,
      }}
    >
      <style>{`
        .search-dropdown::-webkit-scrollbar { display: none; }
        .search-dropdown { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      <FiSearch
        style={{
          position: "absolute",
          left: 14,
          color: "var(--color-text-muted)",
          pointerEvents: "none",
        }}
      />
      <input
        ref={inputRef}
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        onFocus={() => setIsSearchOpen(true)}
        placeholder="Tìm kiếm chức năng..."
        style={{
          width: "100%",
          minHeight: 60,
          padding: "8px 12px 8px 42px",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-sm)",
          background: "var(--color-surface-muted)",
          color: "var(--color-text)",
          font: "inherit",
          fontSize: 13,
          fontWeight: 700,
        }}
      />
      {isSearchOpen && (
        <div
          className="search-dropdown"
          style={{
            position: "absolute",
            top: 48,
            left: 0,
            right: 0,
            zIndex: 18,
            display: "grid",
            gap: 4,
            padding: 6,
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-md)",
            background: "var(--color-surface)",
            boxShadow: "0 24px 70px rgba(15, 23, 42, 0.22)",
            maxHeight: 520,
            overflowY: "auto",
          }}
        >
          {displayedModules.map((module) => {
            const Icon = module.icon;
            return (
              <button
                key={module.id}
                type="button"
                onClick={() => openModule(module.id)}
                style={{
                  border: 0,
                  borderRadius: "var(--radius-sm)",
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: 12,
                  fontFamily: "inherit",
                  display: "grid",
                  gridTemplateColumns: "18px minmax(0, 1fr) 44px",
                  alignItems: "center",
                  gap: 8,
                  minHeight: 32,
                  padding: "6px 10px",
                  background: "var(--color-surface-muted)",
                  color: "var(--color-text)",
                  textAlign: "left",
                }}
              >
                <Icon size={12} />
                <span>{module.label}</span>
                {module.shortcut && (
                  <kbd
                    style={{
                      justifySelf: "end",
                      minWidth: 30,
                      padding: "2px 6px",
                      borderRadius: 6,
                      border: "1px solid var(--color-border)",
                      background: "var(--color-surface)",
                      color: "var(--color-text-muted)",
                      fontSize: 10,
                      fontWeight: 800,
                      textAlign: "center",
                    }}
                  >
                    {module.shortcut}
                  </kbd>
                )}
              </button>
            );
          })}
          {displayedModules.length === 0 && (
            <div
              style={{
                padding: "8px 10px",
                color: "var(--color-text-muted)",
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              Không tìm thấy chức năng
            </div>
          )}
        </div>
      )}
    </form>
  </div>
);

export default SearchBlock;
