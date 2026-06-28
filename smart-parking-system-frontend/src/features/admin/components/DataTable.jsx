import React from "react";
import { Pagination } from "../../../shared/components";

/**
 * Generic Data Table component for Admin features
 * @param {Array} columns - Array of { header, key, render, align, width }
 * @param {Array} data - Current page data
 * @param {Boolean} loading - Loading state
 * @param {Object} pagination - { page, pageSize, setPage, total }
 */
const DataTable = ({ columns, data, loading, pagination }) => {
  return (
    <div style={{
      background: "#fff",
      borderRadius: 14,
      border: "1px solid var(--color-border)",
      overflow: "hidden",
      boxShadow: "0 4px 12px rgba(15, 23, 42, 0.05)",
      display: "flex",
      flexDirection: "column"
    }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid var(--color-border)" }}>
              {columns.map((col, idx) => (
                <th key={idx} style={{ 
                  padding: "14px 16px", 
                  fontSize: 11, 
                  fontWeight: 800, 
                  color: "#64748b", 
                  textTransform: "uppercase",
                  textAlign: col.align || "left",
                  width: col.width || "auto"
                }}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody style={{ opacity: loading ? 0.5 : 1, transition: "opacity 0.2s" }}>
            {data.map((row, rowIdx) => (
              <tr key={row._id || rowIdx} style={{ borderBottom: "1px solid #f1f5f9", transition: "background 0.2s" }}>
                {columns.map((col, colIdx) => (
                  <td key={colIdx} style={{ 
                    padding: "16px", 
                    textAlign: col.align || "left" 
                  }}>
                    {col.render ? col.render(row, rowIdx + 1 + (pagination.page - 1) * pagination.pageSize) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
            {!loading && data.length === 0 && (
              <tr>
                <td colSpan={columns.length} style={{ padding: "40px", textAlign: "center", color: "#64748b", fontWeight: 800 }}>
                  Không có dữ liệu để hiển thị.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.total > pagination.pageSize && (
        <Pagination 
          page={pagination.page}
          pageSize={pagination.pageSize}
          setPage={pagination.setPage}
          total={pagination.total}
        />
      )}
    </div>
  );
};

export default DataTable;
