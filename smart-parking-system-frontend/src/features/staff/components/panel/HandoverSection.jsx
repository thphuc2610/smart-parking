import { useState } from "react";
import { formatMoney } from "../../../../shared/utils";
import { buildShiftHandoverRecord } from "../../utils";
import {
  getAiStatus,
  getShiftName,
  isLostTicket,
  pickNumber,
} from "../../utils";
import { Section, SummaryTable } from "../../../../shared/components";

const SHIFT_OPTIONS = ["Ca sáng", "Ca chiều", "Ca đêm"];

const labelStyle = {
  color: "var(--color-text-muted)",
  fontSize: 11,
  fontWeight: 800,
  textTransform: "uppercase",
};

const padTimePart = (value) => String(value).padStart(2, "0");

const formatDateInputValue = (value) => {
  const date = value ? new Date(value) : new Date();

  return [
    date.getFullYear(),
    padTimePart(date.getMonth() + 1),
    padTimePart(date.getDate()),
  ].join("-");
};

const formatTimeInputValue = (value) => {
  const date = value ? new Date(value) : new Date();

  return [padTimePart(date.getHours()), padTimePart(date.getMinutes())].join(":");
};

const buildHandoverAt = (date, time) => {
  if (!date) return new Date().toISOString();

  return new Date(`${date}T${time || "00:00"}:00`).toISOString();
};

const HandoverInput = ({
  disabled = false,
  label,
  onChange,
  readOnly = false,
  type = "text",
  value,
}) => (
  <label style={{ display: "grid", gap: 5, minWidth: 0 }}>
    <span style={labelStyle}>{label}</span>
    <input
      disabled={disabled}
      readOnly={readOnly}
      type={type}
      value={value}
      onChange={(event) => onChange?.(event.target.value)}
      style={{
        width: "100%",
        height: 36,
        padding: "8px 10px",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-sm)",
        background: disabled
          ? "var(--color-surface-muted)"
          : "var(--color-surface)",
        color: "var(--color-text)",
        fontSize: 13,
        fontWeight: 800,
        outline: "none",
      }}
    />
  </label>
);

const HandoverSelect = ({ label, onChange, options, value }) => (
  <label style={{ display: "grid", gap: 5, minWidth: 0 }}>
    <span style={labelStyle}>{label}</span>
    <select
      value={value}
      onChange={(event) => onChange?.(event.target.value)}
      style={{
        width: "100%",
        height: 36,
        padding: "8px 10px",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-sm)",
        background: "var(--color-surface)",
        color: "var(--color-text)",
        fontSize: 13,
        fontWeight: 800,
        outline: "none",
      }}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  </label>
);

const HandoverTextarea = ({ label, onChange, rows = 3, value }) => (
  <label style={{ display: "grid", gap: 5, minWidth: 0 }}>
    <span style={labelStyle}>{label}</span>
    <textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      rows={rows}
      style={{
        width: "100%",
        resize: "none",
        minHeight: rows <= 2 ? 58 : 78,
        padding: "8px 10px",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-sm)",
        background: "var(--color-surface)",
        color: "var(--color-text)",
        fontSize: 13,
        fontWeight: 800,
        outline: "none",
      }}
    />
  </label>
);

const HandoverSection = ({
  currentStaff,
  dashboardSnapshot,
  dashboardStats,
  onSubmit,
  vehicles,
}) => {
  const now = new Date();
  const shift =
    dashboardSnapshot?.shift || dashboardSnapshot?.currentShift || {};
  const [form, setForm] = useState({
    handoverAmount: "",
    handoverDate: formatDateInputValue(now),
    handoverTime: formatTimeInputValue(now),
    note: "",
    shiftName: shift.name || getShiftName(now),
    varianceReason: "",
  });

  const systemRevenue = pickNumber(
    shift.revenue,
    shift.totalRevenue,
    dashboardStats.revenue,
  );
  const rawCashRevenue = [
    shift.cashRevenue,
    dashboardSnapshot?.cashRevenue,
    dashboardSnapshot?.stats?.cashRevenue,
  ].find((value) => value !== undefined && value !== null);
  const cashRevenue =
    rawCashRevenue === undefined ? null : Number(rawCashRevenue || 0);
  const nonCashRevenue =
    cashRevenue === null ? null : Math.max(systemRevenue - cashRevenue, 0);
  const handoverAmount = Number(form.handoverAmount || 0);
  const variance =
    form.handoverAmount && cashRevenue !== null
      ? handoverAmount - cashRevenue
      : null;
  const aiIssueCount = vehicles.filter(
    (vehicle) => getAiStatus(vehicle) !== "success",
  ).length;
  const lostTicketCount = pickNumber(
    dashboardSnapshot?.lostTicketCount,
    dashboardSnapshot?.stats?.lostTicketCount,
    vehicles.filter(isLostTicket).length,
  );
  const manualBarrierCount = pickNumber(
    dashboardSnapshot?.manualBarrierOpenCount,
    dashboardSnapshot?.manualBarrierCount,
    dashboardSnapshot?.stats?.manualBarrierOpenCount,
    dashboardSnapshot?.stats?.manualBarrierCount,
  );
  const shiftStartTime = shift.startTime ? new Date(shift.startTime) : now;
  const handoverAt = buildHandoverAt(form.handoverDate, form.handoverTime);
  const handoverAtDate = new Date(handoverAt);
  const handoverDateLabel = `${formatDateInputValue(
    shiftStartTime,
  )} - ${formatDateInputValue(handoverAtDate)}`;
  const handoverTimeLabel = `${formatTimeInputValue(
    shiftStartTime,
  )} - ${formatTimeInputValue(handoverAtDate)}`;

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleConfirm = () => {
    if (!form.handoverAmount) return;

    onSubmit?.(
      buildShiftHandoverRecord({
        cashRevenue,
        currentStaff,
        handoverAmount,
        handoverAt,
        manualBarrierCount,
        nonCashRevenue,
        note: form.note,
        shift: {
          ...shift,
          name: form.shiftName,
        },
        summary: {
          aiIssueCount,
          entryTotal: dashboardStats.entry.total,
          exitTotal: dashboardStats.exit.total,
          insideTotal: dashboardStats.inside.total,
          lostTicketCount,
          manualBarrierCount,
        },
        systemRevenue,
        variance,
        varianceReason: form.varianceReason,
      }),
    );
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateRows: "minmax(0, 1fr) auto",
        gap: 0,
        minHeight: 0,
        height: "100%",
      }}
    >
      <div
        style={{
          display: "grid",
          gap: 22,
          minHeight: 0,
          alignContent: "start",
          paddingBottom: 12,
          overflow: "auto",
          paddingRight: 4,
        }}
      >
        <Section title="Thông tin ca">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 8,
              minWidth: 0,
            }}
          >
            <HandoverSelect
              label="Ca hiện tại"
              options={SHIFT_OPTIONS}
              value={form.shiftName}
              onChange={(value) => updateForm("shiftName", value)}
            />
            <HandoverInput
              disabled
              readOnly
              label="Nhân viên bàn giao"
              value={currentStaff?.name || currentStaff?.email || ""}
            />
            <HandoverInput
              disabled
              readOnly
              label="Ngày giao ca"
              value={handoverDateLabel}
            />
            <HandoverInput
              disabled
              readOnly
              label="Giờ giao ca"
              value={handoverTimeLabel}
            />
            <div style={{ gridColumn: "1 / -1" }}>
              <HandoverTextarea
                label="Ghi chú bàn giao"
                rows={2}
                value={form.note}
                onChange={(value) => updateForm("note", value)}
              />
            </div>
          </div>
        </Section>

        <Section title="Tổng hợp lượt xe trong ca">
          <SummaryTable
            rows={[
              ["Tổng lượt xe vào", dashboardStats.entry.total],
              ["Tổng lượt xe ra", dashboardStats.exit.total],
              ["Xe còn trong bãi", dashboardStats.inside.total],
              ["Mất vé", lostTicketCount],
              ["Mở barrier thủ công", manualBarrierCount],
              ["OCR lỗi / không nhận diện", aiIssueCount],
            ]}
          />
        </Section>

        <Section title="Đối soát tiền">
          <div
            style={{
              display: "grid",
              gap: 12,
              alignContent: "start",
            }}
          >
            <SummaryTable
              rows={[
                ["Doanh thu hệ thống", formatMoney(systemRevenue), "danger"],
                [
                  "Tiền mặt hệ thống",
                  cashRevenue === null ? "Chưa có dữ liệu" : formatMoney(cashRevenue),
                  cashRevenue === null ? undefined : "danger",
                ],
                [
                  "Chuyển khoản / ví / thẻ",
                  nonCashRevenue === null
                    ? "Chưa có dữ liệu"
                    : formatMoney(nonCashRevenue),
                  nonCashRevenue === null ? undefined : "danger",
                ],
                [
                  "Chênh lệch",
                  !form.handoverAmount
                    ? "Chưa nhập"
                    : variance === null
                      ? "Chưa có dữ liệu tiền mặt"
                      : formatMoney(variance),
                  variance ? "danger" : undefined,
                ],
              ]}
            />
            <HandoverInput
              label="Tiền nhân viên bàn giao"
              type="number"
              value={form.handoverAmount}
              onChange={(value) => updateForm("handoverAmount", value)}
            />
            <HandoverTextarea
              label="Lý do chênh lệch"
              rows={6}
              value={form.varianceReason}
              onChange={(value) => updateForm("varianceReason", value)}
            />
          </div>
        </Section>
      </div>

      <div
        style={{
          position: "sticky",
          bottom: 0,
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          minHeight: 52,
          paddingTop: 12,
          paddingBottom: 2,
          borderTop: "1px solid var(--color-border)",
          background: "var(--color-surface)",
        }}
      >
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!form.handoverAmount}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 34,
            padding: "0 14px",
            border: "1px solid var(--color-primary)",
            borderRadius: "var(--radius-sm)",
            background: "var(--color-primary)",
            color: "var(--color-surface)",
            cursor: form.handoverAmount ? "pointer" : "not-allowed",
            fontSize: 12,
            fontWeight: 800,
            opacity: form.handoverAmount ? 1 : 0.6,
          }}
        >
          Xác nhận giao ca
        </button>
      </div>
    </div>
  );
};

export default HandoverSection;
