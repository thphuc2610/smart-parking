import { AppModal } from "../../../shared/components";
import { vehicleTypeLabelMap } from "../utils";

const BookingNoticeModal = ({
  bookingNotice,
  countdown,
  onClose,
  onViewDetails,
}) => {
  if (!bookingNotice) return null;

  return (
    <AppModal
      ariaLabel="Thông báo booking mới"
      isOpen={Boolean(bookingNotice)}
      onClose={onClose}
      panelStyle={{ border: `2px solid var(--color-primary)` }}
      contentStyle={{
        gridTemplateColumns: "1fr auto",
        alignContent: "center",
        gap: 20,
      }}
      zIndex={30}
    >
      <div>
        <span
          style={{
            color: "var(--color-primary)",
            fontSize: 12,
            fontWeight: 800,
            textTransform: "uppercase",
          }}
        >
          Booking mới
        </span>
        <h2 style={{ margin: "7px 0", color: "var(--color-text)", fontSize: 34 }}>
          {bookingNotice.vehicleNumber || "Xe đang chờ vào"}
        </h2>
        <p style={{ margin: 0, color: "var(--color-text-muted)", fontWeight: 800 }}>
          {bookingNotice.userId?.name || "Khách hàng"} -{" "}
          {vehicleTypeLabelMap[bookingNotice.vehicleType] || "Loại xe chưa rõ"}{" "}
          - {bookingNotice.slotId?.slotNumber || "Chưa rõ vị trí"}
        </p>
      </div>
      <div
        style={{
          display: "grid",
          width: 86,
          height: 86,
          placeItems: "center",
          borderRadius: "50%",
          background: "var(--color-primary-soft)",
          color: "var(--color-primary)",
          fontSize: 26,
          fontWeight: 800,
        }}
      >
        {countdown}s
      </div>
      <div
        style={{
          gridColumn: "1 / -1",
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <button
          type="button"
          onClick={onViewDetails}
          style={{
            padding: "10px 14px",
            border: 0,
            borderRadius: "var(--radius-md)",
            background: "var(--color-primary)",
            color: "#ffffff",
            cursor: "pointer",
            fontWeight: 800,
          }}
        >
          Xem chi tiết
        </button>
        <button
          type="button"
          onClick={onClose}
          style={{
            padding: "10px 14px",
            border: 0,
            borderRadius: "var(--radius-md)",
            background: "var(--color-primary-light)",
            color: "var(--color-text)",
            cursor: "pointer",
            fontWeight: 800,
          }}
        >
          Đóng Esc
        </button>
      </div>
    </AppModal>
  );
};

export default BookingNoticeModal;
