import { useMemo, useState } from "react";
import {
  getAiStatus,
  getEventAction,
  getEventCamera,
  getEventGate,
  getVehicleDate,
  normalize,
} from "../utils";

const PAGE_SIZE = 6;

export const useLatestFilters = (vehicles) => {
  const [filters, setFilters] = useState({
    action: "",
    aiStatus: "",
    gate: "",
    plate: "",
    timeFrom: "",
    timeTo: "",
    vehicleType: "",
  });
  const [page, setPage] = useState(1);

  const updateFilter = (field, value) => {
    setFilters((current) => ({ ...current, [field]: value }));
    setPage(1);
  };

  const results = useMemo(() => {
    return [...vehicles]
      .filter((vehicle) => {
        const action = normalize(getEventAction(vehicle)) === "out" ? "OUT" : "IN";
        const eventTime = getVehicleDate(vehicle)
          ? new Date(getVehicleDate(vehicle)).getTime()
          : 0;
        const timeFrom = filters.timeFrom ? new Date(filters.timeFrom).getTime() : null;
        const timeTo = filters.timeTo ? new Date(filters.timeTo).getTime() : null;

        return (
          (!filters.timeFrom || eventTime >= timeFrom) &&
          (!filters.timeTo || eventTime <= timeTo) &&
          (!filters.action || action === filters.action) &&
          normalize(vehicle.vehicleNumber).includes(normalize(filters.plate)) &&
          [getEventGate(vehicle), getEventCamera(vehicle)]
            .map(normalize)
            .some((value) => value.includes(normalize(filters.gate))) &&
          (!filters.vehicleType || vehicle.vehicleType === filters.vehicleType) &&
          (!filters.aiStatus || getAiStatus(vehicle) === filters.aiStatus)
        );
      })
      .sort(
        (first, second) =>
          new Date(getVehicleDate(second) || 0) -
          new Date(getVehicleDate(first) || 0),
      );
  }, [filters, vehicles]);

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedResults = results.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return {
    filters,
    pageSize: PAGE_SIZE,
    pagedResults,
    safePage,
    setPage,
    total: results.length,
    updateFilter,
  };
};
