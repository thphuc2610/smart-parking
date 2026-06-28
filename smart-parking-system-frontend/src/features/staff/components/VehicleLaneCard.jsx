import { formatDateOnly, formatMoney, formatTime } from "../../../shared/utils";
import { vehicleTypeLabelMap, getCustomerType } from "../utils";
import LicensePlatePreview from "./LicensePlatePreview";
import VehicleInfoRow from "./VehicleInfoRow";
import LaneNotificationBox from "./LaneNotificationBox";

const entryDate = (vehicle) =>
  vehicle?.parkedAt || vehicle?.startTime || vehicle?.createdAt;

const exitDate = (vehicle) => vehicle?.exitTime || vehicle?.leftAt;

const VehicleLaneCard = ({
  lane,
  vehicle,
  hasSidePanel = false,
  isDesktopCompact = false,
}) => {
  const isEntry = lane === "entry";
  const laneDate = isEntry ? entryDate(vehicle) : exitDate(vehicle);
  const laneLabel = isEntry ? "Làn vào" : "Làn ra";
  const dateLabel = isEntry ? "Ngày vào:" : "Ngày ra:";
  const timeLabel = isEntry ? "Giờ vào:" : "Giờ ra:";
  const plateLabel = isEntry ? "Biển số vào:" : "Biển số ra:";
  const customerType = getCustomerType(vehicle);

  return (
    <div
      className={vehicle ? "lane-card-active" : ""}
      style={{
        display: "grid",
        gridTemplateRows: "auto minmax(0, 1fr)",
        gap: 12,
        minWidth: 0,
        minHeight: 0,
        height: "100%",
        boxSizing: "border-box",
        padding: "10px 12px 12px",
        border: "none",
        borderRadius: 8,
        background: vehicle ? "var(--color-surface)" : "var(--color-surface-muted)",
        boxShadow: vehicle ? "0 4px 12px rgba(0,0,0,0.15)" : "0 2px 8px rgba(0,0,0,0.05)",
        transition: "all 0.3s ease",
        position: "relative",
        animation: vehicle ? "pulse-green 1.5s ease-out" : "none"
      }}
    >
      <style>{`
        @keyframes pulse-green {
          0% { box-shadow: 0 0 0 0 rgba(0, 200, 0, 0.4); border-color: rgba(0, 200, 0, 0.6); }
          70% { box-shadow: 0 0 0 10px rgba(0, 200, 0, 0); border-color: var(--color-primary); }
          100% { box-shadow: 0 0 0 0 rgba(0, 200, 0, 0); }
        }
      `}</style>
      {/* Header with Label and Notification */}
      <div
        style={{
          display: "flex",
          alignItems: "stretch",
          gap: 12,
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "8px 16px",
            borderRadius: 6,
            background: "var(--color-primary)",
            color: "var(--color-text-on-dark)",
            fontSize: 14,
            fontWeight: 800,
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {laneLabel}
        </div>
        <LaneNotificationBox message={vehicle?.notification || ""} />
      </div>

      {/* Main Content: Info Rows (Left) + Plate (Right) */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          minWidth: 0,
          minHeight: 0,
          height: "100%",
          alignItems: "stretch",
        }}
      >
        {/* Khung trái: Các dòng thông tin */}
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateRows: "repeat(4, minmax(0, 1fr))",
            gap: 4,
            minWidth: 0,
            minHeight: 0,
            overflow: "hidden",
          }}
        >
          <VehicleInfoRow
            leftLabel={dateLabel}
            leftValue={formatDateOnly(laneDate)}
            rightLabel={timeLabel}
            rightValue={formatTime(laneDate)}
          />

          <VehicleInfoRow
            leftLabel="Loại xe:"
            leftValue={vehicleTypeLabelMap[vehicle?.vehicleType] || ""}
            rightLabel={plateLabel}
            rightValue={vehicle?.vehicleNumber || ""}
          />

          <VehicleInfoRow
            leftLabel="Loại khách:"
            leftValue={customerType}
            rightLabel="Tên khách:"
            rightValue={vehicle?.userId?.name || ""}
          />

          <VehicleInfoRow
            leftLabel="Loại vé:"
            leftValue={vehicle?.ticketType || vehicle?.bookingType || ""}
            rightLabel="Giá tiền:"
            rightTone="danger"
            rightValue={formatMoney(vehicle?.amount || vehicle?.totalAmount)}
          />
        </div>

        <div
          style={{
            flex: "0 0 150px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100px",
            alignSelf: "center",
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          <LicensePlatePreview
            isCompact={false}
            vehicle={vehicle}
          />
        </div>
      </div>
    </div>
  );
};

export default VehicleLaneCard;
