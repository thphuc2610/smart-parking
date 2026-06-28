import React from "react";

const LaneNotificationBox = ({ message }) => {
  return (
    <div
      style={{
        flex: 1,
        height: 44,
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        borderRadius: 6,
        background: "var(--color-primary-light)",
        border: "1px solid var(--color-primary-soft)",
        color: "var(--color-danger)",
        fontSize: 16,
        fontWeight: 800,
        overflow: "hidden",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis",
      }}
    >
      {message}
    </div>
  );
};

export default LaneNotificationBox;
