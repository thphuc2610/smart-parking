import React from 'react';

const Modal = ({ title, isOpen, children, width = 550, error }) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
      background: "rgba(15, 23, 42, 0.3)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000
    }}>
      <div style={{
        background: "#fff", width: width, borderRadius: 16, padding: 24,
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
        maxHeight: "90vh", overflowY: "auto",
        boxSizing: "border-box"
      }}>
        {error && (
          <div style={{ marginBottom: 16, padding: "10px", background: "#fee2e2", color: "#b91c1c", borderRadius: 8, fontSize: 13, fontWeight: 600, border: "1px solid #f87171" }}>
            {error}
          </div>
        )}
        {title && <h3 style={{ margin: "0 0 20px 0", fontSize: 18, fontWeight: 800, color: "#1e293b" }}>{title}</h3>}
        
        {children}
      </div>
    </div>
  );
};

export default Modal;
