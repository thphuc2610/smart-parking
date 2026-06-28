import { formatDateOnly, formatTime } from "../../../../shared/utils";
import {
  DataCell,
  EmptyTableState,
  HeaderCell,
  PanelSectionLayout,
  Section,
} from "../../../../shared/components";

const formatValue = (value, fallback = "-") =>
  value === null || value === undefined || value === "" ? fallback : value;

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

const SummaryCard = ({ label, value, tone = "default", hint }) => {
  const borderColor =
    tone === "success"
      ? "#bbf7d0"
      : tone === "warning"
        ? "#fde68a"
        : tone === "danger"
          ? "#fecaca"
          : "var(--color-border)";
  const color =
    tone === "success"
      ? "#166534"
      : tone === "warning"
        ? "#92400e"
        : tone === "danger"
          ? "#b91c1c"
          : "var(--color-text)";

  return (
    <div
      style={{
        display: "grid",
        gap: 6,
        minHeight: 92,
        padding: 12,
        border: `1px solid ${borderColor}`,
        borderRadius: "var(--radius-md)",
        background: "var(--color-surface)",
        boxShadow: "var(--shadow-panel)",
      }}
    >
      <div
        style={{
          color: "var(--color-text-muted)",
          fontSize: 12,
          fontWeight: 800,
          textTransform: "uppercase",
          letterSpacing: 0.4,
        }}
      >
        {label}
      </div>
      <div style={{ color, fontSize: 24, fontWeight: 800, lineHeight: 1.05 }}>
        {value}
      </div>
      {hint ? (
        <div style={{ color: "var(--color-text-muted)", fontSize: 12 }}>{hint}</div>
      ) : null}
    </div>
  );
};

const EventTable = ({ events, onOpenBarrier }) => {
  if (!events.length) {
    return <EmptyTableState>{`Chưa có sự kiện ANPR nào.`}</EmptyTableState>;
  }

  return (
    <div
      style={{
        minWidth: 0,
        overflow: "auto",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-md)",
        background: "var(--color-surface)",
      }}
    >
      <table
        style={{
          width: "100%",
          minWidth: 860,
          borderCollapse: "separate",
          borderSpacing: 0,
        }}
      >
        <thead>
          <tr>
            <HeaderCell alignCenter>Ngày</HeaderCell>
            <HeaderCell alignCenter>Giờ</HeaderCell>
            <HeaderCell alignCenter>Biển số</HeaderCell>
            <HeaderCell alignCenter>Camera</HeaderCell>
            <HeaderCell alignCenter>Làn</HeaderCell>
            <HeaderCell alignCenter>Độ tin cậy</HeaderCell>
            <HeaderCell alignCenter>Trạng thái</HeaderCell>
            <HeaderCell alignCenter>Barrier</HeaderCell>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => {
            const deviceName = event.deviceId?.name || event.deviceName || "-";
            const laneValue =
              event.laneNo === null || event.laneNo === undefined
                ? "-"
                : event.laneNo;
            const confidenceValue =
              event.confidenceLevel === null || event.confidenceLevel === undefined
                ? "-"
                : `${event.confidenceLevel}%`;

            return (
              <tr key={event._id}>
                <DataCell alignCenter noWrap>
                  {formatDateOnly(event.createdAt)}
                </DataCell>
                <DataCell alignCenter noWrap>
                  {formatTime(event.createdAt)}
                </DataCell>
                <DataCell alignCenter noWrap strong>
                  {formatValue(event.plateNumber)}
                </DataCell>
                <DataCell alignCenter noWrap>{formatValue(deviceName)}</DataCell>
                <DataCell alignCenter noWrap>{laneValue}</DataCell>
                <DataCell alignCenter noWrap>{confidenceValue}</DataCell>
                <DataCell alignCenter noWrap>
                  <StatusPill value={event.reviewStatus || event.eventState} />
                </DataCell>
                <DataCell alignCenter noWrap>
                  {event.deviceId?.type === "barrier" ? (
                    <button
                      type="button"
                      onClick={() => onOpenBarrier?.(event.deviceId, event)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: 34,
                        padding: "0 12px",
                        border: "1px solid var(--color-primary)",
                        borderRadius: "var(--radius-sm)",
                        background: "var(--color-primary)",
                        color: "#fff",
                        cursor: "pointer",
                        fontSize: 12,
                        fontWeight: 800,
                      }}
                    >
                      Mở barrier
                    </button>
                  ) : (
                    "-"
                  )}
                </DataCell>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const DeviceList = ({ devices, onOpenBarrier }) => {
  if (!devices.length) {
    return (
      <EmptyTableState>Chưa cấu hình thiết bị Hikvision nào cho bãi này.</EmptyTableState>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 10,
      }}
    >
      {devices.map((device) => {
        const isBarrier = device.type === "barrier";

        return (
          <div
            key={device._id}
            style={{
              display: "grid",
              gap: 8,
              padding: 12,
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-md)",
              background: "var(--color-surface)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                alignItems: "flex-start",
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    color: "var(--color-text)",
                    fontSize: 14,
                    fontWeight: 800,
                    overflowWrap: "anywhere",
                  }}
                >
                  {device.name}
                </div>
                <div style={{ color: "var(--color-text-muted)", fontSize: 12 }}>
                  {device.code || device.type}
                </div>
              </div>
              <StatusPill value={device.status} />
            </div>

            <div style={{ color: "var(--color-text-muted)", fontSize: 12 }}>
              {device.locationLabel || formatValue(device.ipAddress)}
            </div>

            <div style={{ color: "var(--color-text-muted)", fontSize: 12 }}>
              Bãi: {device.parkingId?.name || "-"}
            </div>

            {isBarrier ? (
              <button
                type="button"
                onClick={() => onOpenBarrier?.(device, null)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: 34,
                  padding: "0 12px",
                  border: "1px solid var(--color-primary)",
                  borderRadius: "var(--radius-sm)",
                  background: "var(--color-primary)",
                  color: "#fff",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                Mở barrier
              </button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const HikvisionSection = ({ hikvisionMonitor, onOpenHikvisionBarrier }) => {
  const events = Array.isArray(hikvisionMonitor?.events) ? hikvisionMonitor.events : [];
  const devices = Array.isArray(hikvisionMonitor?.devices) ? hikvisionMonitor.devices : [];
  const stats = hikvisionMonitor?.stats || {};
  const latestEvent = events[0];

  return (
    <PanelSectionLayout>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 10,
        }}
      >
        <SummaryCard
          label="Tổng sự kiện"
          value={stats.total || 0}
          hint="ANPR, barrier và review"
        />
        <SummaryCard
          label="Khớp booking"
          value={stats.matched || 0}
          tone="success"
          hint="Biển số đã match"
        />
        <SummaryCard
          label="Chờ xử lý"
          value={stats.manualReview || 0}
          tone="warning"
          hint="Cần staff kiểm tra"
        />
        <SummaryCard
          label="Thiết bị online"
          value={stats.onlineDeviceCount || 0}
          tone="success"
          hint={`${stats.cameraCount || 0} camera / ${stats.barrierCount || 0} barrier`}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: latestEvent ? "1.1fr 0.9fr" : "1fr",
          gap: 12,
          minHeight: 0,
        }}
      >
        <Section title="Sự kiện ANPR gần nhất">
          {latestEvent ? (
            <div style={{ display: "grid", gap: 12 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                  gap: 10,
                  padding: 12,
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)",
                  background: "var(--color-surface)",
                }}
              >
                <SummaryCard
                  label="Biển số"
                  value={latestEvent.plateNumber || "-"}
                  tone={latestEvent.reviewStatus === "matched" ? "success" : "default"}
                />
                <SummaryCard
                  label="Camera"
                  value={latestEvent.deviceId?.name || "-"}
                />
                <SummaryCard
                  label="Làn"
                  value={formatValue(latestEvent.laneNo)}
                />
                <SummaryCard
                  label="Confidence"
                  value={
                    latestEvent.confidenceLevel === null || latestEvent.confidenceLevel === undefined
                      ? "-"
                      : `${latestEvent.confidenceLevel}%`
                  }
                  tone={latestEvent.confidenceLevel >= 80 ? "success" : "warning"}
                />
                <SummaryCard
                  label="Trạng thái"
                  value={latestEvent.reviewStatus || latestEvent.eventState || "-"}
                />
                <SummaryCard
                  label="Thời gian"
                  value={`${formatDateOnly(latestEvent.createdAt)} ${formatTime(latestEvent.createdAt)}`}
                />
              </div>

              {/* 📸 HIỂN THỊ ẢNH TỪ AI */}
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 12 }}>
                <div style={{ border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", overflow: "hidden", background: "#000" }}>
                  <div style={{ padding: "4px 8px", background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: 10, fontWeight: 800, textTransform: "uppercase" }}>Ảnh toàn cảnh</div>
                  <img 
                    src={latestEvent.snapshotUrl || latestEvent.entryImageUrl} 
                    alt="Overview" 
                    style={{ width: "100%", height: 180, objectFit: "contain" }}
                    onError={(e) => { e.target.src = "https://placehold.co/640x360/000/fff?text=No+Overview"; }}
                  />
                </div>
                <div style={{ border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", overflow: "hidden", background: "#000" }}>
                  <div style={{ padding: "4px 8px", background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: 10, fontWeight: 800, textTransform: "uppercase" }}>Biển số</div>
                  <img 
                    src={latestEvent.plateCropUrl} 
                    alt="Plate Crop" 
                    style={{ width: "100%", height: 180, objectFit: "contain" }}
                    onError={(e) => { e.target.src = "https://placehold.co/200x100/000/fff?text=No+Crop"; }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <EmptyTableState>{`Chưa có sự kiện ANPR nào.`}</EmptyTableState>
          )}
        </Section>

        <Section title="Tóm tắt xử lý">
          <div
            style={{
              display: "grid",
              gap: 10,
            }}
          >
            <div
              style={{
                padding: 12,
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                background: "var(--color-surface)",
              }}
            >
              <div style={{ color: "var(--color-text-muted)", fontSize: 12, fontWeight: 800 }}>
                Quy trình đề xuất
              </div>
              <ol
                style={{
                  margin: "8px 0 0",
                  paddingLeft: 18,
                  color: "var(--color-text)",
                  fontSize: 13,
                  lineHeight: 1.5,
                }}
              >
                <li>Nhận sự kiện từ camera Hikvision.</li>
                <li>Match biển số với booking/session hiện có.</li>
                <li>Staff mở barrier hoặc xác minh thủ công nếu cần.</li>
              </ol>
            </div>

            <div
              style={{
                padding: 12,
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                background: "var(--color-surface)",
                display: "grid",
                gap: 8,
              }}
            >
              <div style={{ color: "var(--color-text-muted)", fontSize: 12, fontWeight: 800 }}>
                Trạng thái nhận dạng
              </div>
              <StatusPill value={latestEvent?.reviewStatus || "pending"} />
              <div style={{ color: "var(--color-text-muted)", fontSize: 12 }}>
                Biển số: {latestEvent?.plateNumber || "-"}
              </div>
              <div style={{ color: "var(--color-text-muted)", fontSize: 12 }}>
                Làn: {formatValue(latestEvent?.laneNo)}
              </div>
              <div style={{ color: "var(--color-text-muted)", fontSize: 12 }}>
                Gate control: {formatValue(latestEvent?.barrierGateCtrlType)}
              </div>
            </div>
          </div>
        </Section>
      </div>

      <Section title="Danh sách sự kiện">
        <EventTable events={events.slice(0, 8)} onOpenBarrier={onOpenHikvisionBarrier} />
      </Section>

      <Section title="Thiết bị Hikvision">
        <DeviceList devices={devices} onOpenBarrier={onOpenHikvisionBarrier} />
      </Section>
    </PanelSectionLayout>
  );
};

export default HikvisionSection;
