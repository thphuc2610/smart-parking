import { formatDateOnly, formatMoney } from "../../../../shared/utils";
import { formatTimeOnly } from "../../utils";
import { Section, SummaryTable } from "../../../../shared/components";

const ReceiveSection = ({ currentStaff, handoverRecord, onReceive }) => {
  if (!handoverRecord) {
    return (
      <Section title="Nhận ca">
        <div
          style={{
            padding: 14,
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-md)",
            background: "var(--color-surface-muted)",
            color: "var(--color-text-muted)",
            fontSize: 14,
            fontWeight: 800,
          }}
        >
          Hiện chưa có ca nào đang chờ bạn nhận.
        </div>
      </Section>
    );
  }

  const handoverAt = handoverRecord.handoverAt || handoverRecord.createdAt;
  const createdAt = handoverAt ? new Date(handoverAt) : new Date();

  return (
    <div
      style={{
        display: "grid",
        gridTemplateRows: "auto auto auto 1fr auto",
        gap: 14,
        minHeight: 0,
        height: "100%",
      }}
    >
      <Section title="Biên bản giao ca">
        <SummaryTable
          rows={[
            [
              "Nhân viên giao ca",
              handoverRecord.handoverBy?.name ||
                handoverRecord.handoverBy?.email ||
                "",
            ],
            ["Nhân viên nhận ca", currentStaff?.name || currentStaff?.email || ""],
            ["Ca làm việc", handoverRecord.shift?.name || "Ca hiện tại"],
            ["Thời điểm giao", `${formatTimeOnly(createdAt)} ${formatDateOnly(createdAt)}`],
          ]}
        />
      </Section>

      <Section title="Đối soát bàn giao">
        <SummaryTable
          rows={[
            [
              "Doanh thu hệ thống",
              formatMoney(handoverRecord.systemRevenue || 0),
              "danger",
            ],
            [
              "Tiền mặt hệ thống",
              handoverRecord.cashRevenue === null ||
              handoverRecord.cashRevenue === undefined
                ? "Chưa có dữ liệu"
                : formatMoney(handoverRecord.cashRevenue || 0),
              handoverRecord.cashRevenue === null ||
              handoverRecord.cashRevenue === undefined
                ? undefined
                : "danger",
            ],
            [
              "Chuyển khoản / ví / thẻ",
              handoverRecord.nonCashRevenue === null ||
              handoverRecord.nonCashRevenue === undefined
                ? "Chưa có dữ liệu"
                : formatMoney(handoverRecord.nonCashRevenue || 0),
              handoverRecord.nonCashRevenue === null ||
              handoverRecord.nonCashRevenue === undefined
                ? undefined
                : "danger",
            ],
            [
              "Tiền nhân viên bàn giao",
              formatMoney(handoverRecord.handoverAmount || 0),
              "danger",
            ],
            [
              "Chênh lệch",
              handoverRecord.variance === null ||
              handoverRecord.variance === undefined
                ? "Chưa có dữ liệu"
                : formatMoney(handoverRecord.variance || 0),
              handoverRecord.variance ? "danger" : undefined,
            ],
          ]}
        />
      </Section>

      <Section title="Ghi chú">
        <SummaryTable
          rows={[
            ["Ghi chú bàn giao", handoverRecord.note || "Không có"],
            ["Lý do chênh lệch", handoverRecord.varianceReason || "Không có"],
            ["Mất vé", handoverRecord.summary?.lostTicketCount || 0],
            ["Mở barrier thủ công", handoverRecord.summary?.manualBarrierCount || 0],
          ]}
        />
      </Section>

      <button
        type="button"
        onClick={onReceive}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 40,
          padding: "10px 14px",
          border: "1px solid var(--color-primary)",
          borderRadius: "var(--radius-sm)",
          background: "var(--color-primary)",
          color: "var(--color-surface)",
          cursor: "pointer",
          fontSize: 14,
          fontWeight: 800,
        }}
      >
        Xác nhận nhận ca
      </button>
    </div>
  );
};

export default ReceiveSection;
