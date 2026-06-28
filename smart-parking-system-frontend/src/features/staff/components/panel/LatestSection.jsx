import {
  AI_STATUS_OPTIONS,
  EVENT_GATE_OPTIONS,
  VEHICLE_TYPE_OPTIONS,
} from "../../constants";
import { useLatestFilters } from "../../hooks/useLatestFilters";
import { formatDateOnly } from "../../../../shared/utils";
import { vehicleTypeLabelMap } from "../../utils";
import {
  formatTimeOnly,
  getAiStatus,
  getEventAction,
  getEventImage,
  getVehicleDate,
  getVehicleId,
  normalize,
} from "../../utils";
import LicensePlatePreview from "../LicensePlatePreview";
import { AiStatusBadge } from "./StatusBadges";
import {
  DataCell,
  EmptyTableState,
  HeaderCell,
  PagedTable,
  FilterInput,
  FilterSelect,
  PanelFilterGrid,
  PanelSectionLayout,
  Pagination,
} from "../../../../shared/components";

const LatestEventsTable = ({ page, pageSize, setPage, total, vehicles }) => {
  if (!vehicles.length) {
    return <EmptyTableState>Không tìm thấy lượt xe phù hợp.</EmptyTableState>;
  }

  return (
    <PagedTable
      pagination={
        <Pagination
          page={page}
          pageSize={pageSize}
          setPage={setPage}
          total={total}
        />
      }
    >
      <thead>
        <tr>
          <HeaderCell alignCenter>STT</HeaderCell>
          <HeaderCell alignCenter>Ngày</HeaderCell>
          <HeaderCell alignCenter>Giờ</HeaderCell>
          <HeaderCell alignCenter>Biển số</HeaderCell>
          <HeaderCell alignCenter>Loại xe</HeaderCell>
          <HeaderCell alignCenter>Cổng</HeaderCell>
          <HeaderCell alignCenter>Ảnh</HeaderCell>
          <HeaderCell alignCenter>Trạng thái</HeaderCell>
        </tr>
      </thead>
      <tbody>
        {vehicles.map((vehicle, index) => {
          const action = getEventAction(vehicle);
          const imageUrl = getEventImage(vehicle);

          return (
            <tr key={getVehicleId(vehicle) || vehicle.vehicleNumber}>
              <DataCell alignCenter noWrap strong>
                {(page - 1) * pageSize + index + 1}
              </DataCell>
              <DataCell alignCenter noWrap>
                {formatDateOnly(getVehicleDate(vehicle))}
              </DataCell>
              <DataCell alignCenter noWrap>
                {formatTimeOnly(getVehicleDate(vehicle))}
              </DataCell>
              <DataCell alignCenter>
                <LicensePlatePreview size="table" vehicle={vehicle} />
              </DataCell>
              <DataCell alignCenter noWrap>
                {vehicleTypeLabelMap[vehicle.vehicleType] ||
                  vehicle.vehicleType ||
                  ""}
              </DataCell>
              <DataCell alignCenter noWrap strong>
                {normalize(action) === "out" ? "Xe ra" : "Xe vào"}
              </DataCell>
              <DataCell alignCenter noWrap>
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Ảnh xe"
                    style={{
                      display: "block",
                      width: 54,
                      height: 34,
                      objectFit: "cover",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--color-border)",
                    }}
                  />
                ) : (
                  ""
                )}
              </DataCell>
              <DataCell alignCenter noWrap>
                <AiStatusBadge status={getAiStatus(vehicle)} />
              </DataCell>
            </tr>
          );
        })}
      </tbody>
    </PagedTable>
  );
};

const LatestSection = ({ vehicles }) => {
  const {
    filters,
    pageSize,
    pagedResults,
    safePage,
    setPage,
    total,
    updateFilter,
  } = useLatestFilters(vehicles);

  return (
    <PanelSectionLayout>
      <PanelFilterGrid minColWidth={240}>
        <FilterInput
          autoFocus
          label="Từ thời gian"
          type="datetime-local"
          value={filters.timeFrom}
          onChange={(value) => updateFilter("timeFrom", value)}
        />
        <FilterInput
          label="Đến thời gian"
          type="datetime-local"
          value={filters.timeTo}
          onChange={(value) => updateFilter("timeTo", value)}
        />
        <FilterSelect
          label="Cổng"
          value={filters.action}
          onChange={(value) => updateFilter("action", value)}
          options={EVENT_GATE_OPTIONS}
        />
        <FilterInput
          label="Biển số"
          value={filters.plate}
          onChange={(value) => updateFilter("plate", value)}
        />
        <FilterInput
          label="Cổng / Camera"
          value={filters.gate}
          onChange={(value) => updateFilter("gate", value)}
        />
        <FilterSelect
          label="Loại xe"
          value={filters.vehicleType}
          onChange={(value) => updateFilter("vehicleType", value)}
          options={VEHICLE_TYPE_OPTIONS}
        />
        <FilterSelect
          label="Trạng thái"
          value={filters.aiStatus}
          onChange={(value) => updateFilter("aiStatus", value)}
          options={AI_STATUS_OPTIONS}
        />
      </PanelFilterGrid>

      <LatestEventsTable
        page={safePage}
        pageSize={pageSize}
        setPage={setPage}
        total={total}
        vehicles={pagedResults}
      />
    </PanelSectionLayout>
  );
};

export default LatestSection;
