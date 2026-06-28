import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const Pagination = ({ page, pageSize, setPage, total }) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  
  // Hiển thị STT bên trái: "1-15 / 100"
  const start = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, total);

  // Logic hiển thị các nút trang: < 1 | đang chọn | trang cuối >
  const getPages = () => {
    const pages = [];
    pages.push(1); // Trang đầu

    if (safePage > 1 && safePage < totalPages) {
      if (safePage > 2) pages.push("...");
      pages.push(safePage); // Trang đang chọn
    }

    if (totalPages > 1) {
      if (totalPages - safePage > 1) pages.push("...");
      pages.push(totalPages); // Trang cuối
    }

    // Loại bỏ trùng lặp (nếu safePage là 1 hoặc totalPages)
    return [...new Set(pages)];
  };

  const navButton = (Icon, label, disabled, onClick) => (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 32,
        height: 32,
        border: "1px solid var(--color-border)",
        borderRadius: 8,
        background: disabled ? "#f8fafc" : "#fff",
        color: disabled ? "#cbd5e1" : "#1e293b",
        cursor: disabled ? "not-allowed" : "pointer",
        fontWeight: 800,
        opacity: disabled ? 0.6 : 1,
        transition: "all 0.2s"
      }}
    >
      <Icon size={16} />
    </button>
  );

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        padding: "10px 16px",
        borderTop: "1px solid var(--color-border)",
        background: "#fff",
        color: "#64748b",
        fontSize: 13,
        fontWeight: 800,
      }}
    >
      {/* Hiển thị bên trái */}
      <div style={{ color: "#1e293b" }}>
        {total > 0 ? `${start} - ${end} / ${total}` : "0 / 0"}
      </div>

      {/* Điều hướng bên phải */}
      <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        {navButton(FiChevronLeft, "Trang trước", safePage <= 1, () =>
          setPage(safePage - 1),
        )}
        
        {getPages().map((item, index) => (
          item === "..." ? (
            <span key={`dots-${index}`} style={{ padding: "0 4px", color: "#cbd5e1" }}>...</span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => setPage(item)}
              style={{
                minWidth: 32,
                height: 32,
                border: "1px solid",
                borderColor: item === safePage ? "var(--color-primary)" : "var(--color-border)",
                borderRadius: 8,
                background: item === safePage ? "var(--color-primary)" : "#fff",
                color: item === safePage ? "#fff" : "#1e293b",
                cursor: "pointer",
                fontWeight: 800,
                fontSize: 13,
                transition: "all 0.2s"
              }}
            >
              {item}
            </button>
          )
        ))}

        {navButton(FiChevronRight, "Trang sau", safePage >= totalPages, () =>
          setPage(safePage + 1),
        )}
      </div>
    </div>
  );
};

export default Pagination;
