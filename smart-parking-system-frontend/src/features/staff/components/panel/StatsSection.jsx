import {
  PAYMENT_GROUPS,
  TICKET_GROUPS,
  VEHICLE_REVENUE_GROUPS,
} from "../../constants";
import { formatDateOnly, formatMoney, formatTime } from "../../../../shared/utils";
import { getVehicleGroup } from "../../utils";
import {
  buildBreakdown,
  getPaymentMethod,
  getTicketType,
  getVehicleAmount,
  isLostTicket,
  pickNumber,
  resolveGroup,
} from "../../utils";
import {
  Section,
} from "../../../../shared/components";

const GridWidget = ({ rows }) => (
  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
    {rows.map(([label, value, tone]) => (
      <div key={label} style={{ 
        background: "#f8fafc", 
        border: "1px solid var(--color-border)", 
        borderRadius: 8, 
        padding: "10px 12px", 
        display: "flex", 
        flexDirection: "column", 
        gap: 4 
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>{label}</div>
        <div style={{ fontSize: 15, fontWeight: 800, color: tone === "danger" ? "var(--color-danger)" : "var(--color-primary)", wordBreak: "break-word" }}>{value}</div>
      </div>
    ))}
  </div>
);

const BreakdownList = ({ rows }) => {
  const total = rows.reduce((sum, row) => sum + row.amount, 0) || 1;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {rows.map(({ amount, label }) => {
        const pct = Math.round((amount / total) * 100);
        return (
          <div key={label} style={{ background: "#fff", border: "1px solid var(--color-border)", borderRadius: 8, padding: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13, fontWeight: 700 }}>
              <span style={{ color: "#334155" }}>{label}</span>
              <span style={{ color: amount > 0 ? "var(--color-danger)" : "#94a3b8" }}>{formatMoney(amount)}</span>
            </div>
            <div style={{ height: 6, background: "#e2e8f0", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ width: `${pct}%`, height: "100%", background: amount > 0 ? "var(--color-primary)" : "transparent", borderRadius: 3 }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const sectionWrapStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 10,
  minWidth: 0,
};

const statusColorMap = {
  matched: "#166534",
  manual_review: "#b45309",
  approved: "#166534",
  pending: "#475569",
  open: "#0f766e",
  online: "#166534",
  offline: "#991b1b",
  maintenance: "#b45309",
};

const StatusPill = ({ value }) => {
  const normalized = String(value || "").trim();
  const background = statusColorMap[normalized] || "#334155";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 72,
        padding: "5px 10px",
        borderRadius: 999,
        background,
        color: "#fff",
        fontSize: 11,
        fontWeight: 800,
        textTransform: "uppercase",
        letterSpacing: 0.4,
      }}
    >
      {normalized || "unknown"}
    </span>
  );
};

const StatsSection = ({
  currentStaff,
  dashboardSnapshot,
  dashboardStats,
  hikvisionCameraContext,
  hikvisionMonitor,
  onOpenHikvisionBarrier,
  vehicles = [],
}) => {
  const shift =
    dashboardSnapshot?.shift || dashboardSnapshot?.currentShift || {};

  const shiftVehicles = Array.isArray(shift.vehicles)
    ? shift.vehicles
    : vehicles;

  const shiftRevenue = pickNumber(
    shift.revenue,
    shift.totalRevenue,
    shiftVehicles.reduce((sum, vehicle) => sum + getVehicleAmount(vehicle), 0),
  );

  const handoverAmount =
    shift.handoverAmount ?? shift.cashHandover ?? shift.handoverMoney;

  const isHandoverClosed =
    handoverAmount !== undefined && handoverAmount !== null;

  const dailySummaryRows = [
    ["Tổng xe vào", dashboardStats.entry.total],
    ["Tổng xe ra", dashboardStats.exit.total],
    ["Xe còn trong bãi", dashboardStats.inside.total],
    ["Doanh thu ngày", formatMoney(dashboardStats.revenue), "danger"],
    [
      "Mất vé",
      pickNumber(
        dashboardSnapshot?.lostTicketCount,
        dashboardSnapshot?.stats?.lostTicketCount,
        vehicles.filter(isLostTicket).length,
      ),
    ],
    [
      "Mở barrier thủ công",
      pickNumber(
        dashboardSnapshot?.manualBarrierOpenCount,
        dashboardSnapshot?.manualBarrierCount,
        dashboardSnapshot?.stats?.manualBarrierOpenCount,
        dashboardSnapshot?.stats?.manualBarrierCount,
      ),
    ],
  ];

  const breakdownSections = [
    {
      title: "Doanh thu theo phương thức thanh toán",
      table: <BreakdownList rows={buildBreakdown(vehicles, PAYMENT_GROUPS, (vehicle) =>
        resolveGroup(getPaymentMethod(vehicle), PAYMENT_GROUPS, null),
      )} />,
    },
    {
      title: "Doanh thu theo loại xe",
      table: (
        <BreakdownList
          rows={buildBreakdown(
            vehicles,
            VEHICLE_REVENUE_GROUPS,
            getVehicleGroup,
          )}
        />
      ),
    },
    {
      title: "Doanh thu theo loại vé",
      table: <BreakdownList rows={buildBreakdown(vehicles, TICKET_GROUPS, (vehicle) =>
        resolveGroup(getTicketType(vehicle), TICKET_GROUPS, "walkin"),
      )} />,
    },
  ];

  const shiftSummaryRows = [
    [
      "Lượt xe trong ca",
      pickNumber(shift.vehicleCount, shift.totalVehicles, shiftVehicles.length),
    ],
    ["Doanh thu trong ca", formatMoney(shiftRevenue), "danger"],
    [
      "Nhân viên trực ca",
      shift.staffName || currentStaff?.name || currentStaff?.email || "",
    ],
    [
      "Tiền bàn giao",
      isHandoverClosed ? formatMoney(handoverAmount) : "Chưa chốt",
      isHandoverClosed ? "danger" : undefined,
    ],
  ];

  const hikvisionEvents = Array.isArray(hikvisionMonitor?.events)
    ? hikvisionMonitor.events
    : [];
  const hikvisionDevices = Array.isArray(hikvisionMonitor?.devices)
    ? hikvisionMonitor.devices
    : [];
  const hikvisionStats = hikvisionMonitor?.stats || {};
  const hikvisionLatestEvent = hikvisionEvents[0];
  const hikvisionBarrierDevice = hikvisionDevices.find(
    (device) => device.type === "barrier",
  );
  const hikvisionPrimaryCamera = hikvisionDevices.find(
    (device) => device.type === "camera",
  );
  const hikvisionSnapshotUrl =
    hikvisionCameraContext?.snapshotUrl ||
    hikvisionLatestEvent?.snapshotUrl ||
    hikvisionLatestEvent?.plateCropUrl ||
    "";
  const hikvisionLiveUrl =
    hikvisionCameraContext?.liveStreamUrl ||
    hikvisionPrimaryCamera?.config?.hikvision?.liveStreamUrl ||
    "";

  const hikvisionSummaryRows = [
    ["Tổng sự kiện", hikvisionStats.total || 0],
    ["Khớp booking", hikvisionStats.matched || 0],
    ["Chờ xử lý", hikvisionStats.manualReview || 0],
    ["Thiết bị online", hikvisionStats.onlineDeviceCount || 0],
  ];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 18,
        minHeight: 0,
        paddingBottom: 10,
      }}
    >
      <div style={sectionWrapStyle}>
        <Section title="Báo cáo ngày">
          <GridWidget rows={dailySummaryRows} />
        </Section>
      </div>

      {breakdownSections.map(({ title, table }) => (
        <div key={title} style={sectionWrapStyle}>
          <Section title={title}>{table}</Section>
        </div>
      ))}

      <div style={sectionWrapStyle}>
        <Section title="Báo cáo ca">
          <GridWidget rows={shiftSummaryRows} />
        </Section>
      </div>

      {/* 
      {hikvisionMonitor ? (
        <div style={sectionWrapStyle}>
          <Section title="Hikvision ANPR">
            ...
          </Section>
        </div>
      ) : null} 
      */}
    </div>
  );
};

export default StatsSection;
