import { formatMoney } from "../utils";

const EmptyTableState = ({ children }) => (
  <div
    style={{
      display: "grid",
      placeItems: "center",
      minHeight: 148,
      padding: 18,
      border: "1px dashed var(--color-border-strong)",
      borderRadius: "var(--radius-md)",
      color: "var(--color-text-muted)",
      fontSize: 14,
      fontWeight: 800,
      textAlign: "center",
    }}
  >
    {children}
  </div>
);

const Section = ({ children, title, style }) => (
  <section style={{ display: "flex", flexDirection: "column", gap: 10, minHeight: 0, ...style }}>
    {title && (
      <h3
        style={{
          margin: 0,
          color: "var(--color-text)",
          fontSize: 15,
          fontWeight: 800,
          lineHeight: 1.35,
          textTransform: "uppercase",
          overflowWrap: "anywhere",
        }}
      >
        {title}
      </h3>
    )}
    {children}
  </section>
);

const Table = ({
  children,
  compact = false,
  fixed = false,
  fluid = false,
  wide = false,
}) => (
  <div
    style={{
      minWidth: 0,
      overflow: "visible",
      border: "1px solid var(--color-border)",
      borderRadius: "var(--radius-md)",
      background: "var(--color-surface)",
    }}
  >
    <table
      style={{
        width: "100%",
        minWidth: fluid ? 0 : wide ? 1180 : compact ? 430 : 520,
        borderCollapse: "separate",
        borderSpacing: 0,
        tableLayout: fixed ? "fixed" : undefined,
      }}
    >
      {children}
    </table>
  </div>
);

const PagedTable = ({ children, pagination }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      minHeight: 0,
      border: "1px solid var(--color-border)",
      borderRadius: "var(--radius-md)",
      background: "var(--color-surface)",
      overflow: "hidden"
    }}
  >
    <div
      style={{
        minWidth: 0,
        overflow: "auto",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}
    >
      <table
        style={{
          width: "100%",
          minWidth: 1180,
          borderCollapse: "separate",
          borderSpacing: 0,
        }}
      >
        {children}
      </table>
    </div>
    <div style={{ borderTop: "1px solid var(--color-border)" }}>
      {pagination}
    </div>
  </div>
);

const HeaderCell = ({ alignCenter = false, children }) => (
  <th
    style={{
      position: "sticky",
      top: 0,
      zIndex: 1,
      padding: "9px 10px",
      borderBottom: "1px solid var(--color-border-strong)",
      background: "var(--color-primary-light)",
      color: "var(--color-text-muted)",
      fontSize: 12,
      fontWeight: 800,
      textAlign: alignCenter ? "center" : "left",
      textTransform: "uppercase",
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </th>
);

const TwoColumnHeaderCell = ({ children }) => (
  <th
    style={{
      width: "50%",
      padding: "9px 10px",
      borderBottom: "1px solid var(--color-border-strong)",
      background: "var(--color-primary-light)",
      color: "var(--color-text-muted)",
      fontSize: 12,
      fontWeight: 800,
      textAlign: "center",
      textTransform: "uppercase",
      whiteSpace: "normal",
      overflowWrap: "anywhere",
    }}
  >
    {children}
  </th>
);

const DataCell = ({
  alignCenter = false,
  alignRight = false,
  children,
  label = false,
  money = false,
  plate = false,
  primary = false,
  noWrap = false,
}) => (
  <td
    style={{
      width: label ? 150 : undefined,
      padding: "9px 10px",
      borderBottom: "1px solid var(--color-border)",
      color: money
        ? "var(--color-danger)"
        : primary
          ? "var(--color-text)"
          : label
            ? "var(--color-text-muted)"
            : "var(--color-text)",
      fontSize: 13,
      fontWeight: money ? 700 : 500,
      textAlign: alignRight ? "right" : alignCenter ? "center" : "left",
      textTransform: label ? "uppercase" : undefined,
      verticalAlign: "top",
      whiteSpace: noWrap || money ? "nowrap" : undefined,
      overflow: noWrap || money ? "hidden" : undefined,
      textOverflow: noWrap || money ? "ellipsis" : undefined,
      overflowWrap: noWrap || money ? undefined : "anywhere",
    }}
  >
    {children}
  </td>
);

const TwoColumnDataCell = ({ children, label = false, money = false }) => (
  <td
    style={{
      width: "50%",
      padding: "9px 10px",
      borderBottom: "1px solid var(--color-border)",
      color: money ? "var(--color-danger)" : "var(--color-text)",
      fontSize: 13,
      fontWeight: money ? 700 : 500,
      textAlign: label ? "left" : "center",
      verticalAlign: "middle",
      whiteSpace: "normal",
      overflowWrap: "anywhere",
      paddingLeft: label ? 24 : 10,
    }}
  >
    {children}
  </td>
);

const SummaryTable = ({ fluid = false, rows }) => (
  <Table compact fixed fluid={fluid}>
    <colgroup>
      <col style={{ width: "50%" }} />
      <col style={{ width: "50%" }} />
    </colgroup>
    <thead>
      <tr>
        <TwoColumnHeaderCell>Chỉ tiêu</TwoColumnHeaderCell>
        <TwoColumnHeaderCell>Giá trị</TwoColumnHeaderCell>
      </tr>
    </thead>
    <tbody>
      {rows.map(([label, value, tone]) => (
        <tr key={label}>
          <TwoColumnDataCell label>{label}</TwoColumnDataCell>
          <TwoColumnDataCell money={tone === "danger"}>{value}</TwoColumnDataCell>
        </tr>
      ))}
    </tbody>
  </Table>
);

const BreakdownTable = ({ fluid = false, rows }) => (
  <Table compact fixed fluid={fluid}>
    <colgroup>
      <col style={{ width: "50%" }} />
      <col style={{ width: "50%" }} />
    </colgroup>
    <thead>
      <tr>
        <TwoColumnHeaderCell>Nhóm</TwoColumnHeaderCell>
        <TwoColumnHeaderCell>Doanh thu</TwoColumnHeaderCell>
      </tr>
    </thead>
    <tbody>
      {rows.map(({ amount, label }) => (
        <tr key={label}>
          <TwoColumnDataCell label>{label}</TwoColumnDataCell>
          <TwoColumnDataCell money={amount > 0}>{formatMoney(amount)}</TwoColumnDataCell>
        </tr>
      ))}
    </tbody>
  </Table>
);

export {
  BreakdownTable,
  DataCell,
  EmptyTableState,
  HeaderCell,
  PagedTable,
  Section,
  SummaryTable,
};
