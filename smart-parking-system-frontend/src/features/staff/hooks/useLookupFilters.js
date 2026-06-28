import { useMemo, useState } from "react";
import { TICKET_GROUPS } from "../constants";
import {
  getCardNumber,
  getCardScanValue,
  getCustomerName,
  getCustomerPhone,
  getStaffName,
  getTicketType,
  getVehicleDate,
  normalize,
  resolveGroup,
} from "../utils";

const PAGE_SIZE = 6;

export const useLookupFilters = (vehicles = []) => {
  const safeVehicles = vehicles || [];
  const [filters, setFilters] = useState({
    cardNumber: "",
    customerName: "",
    customerPhone: "",
    searchMonth: new Date().toISOString().substring(0, 7),
    staff: "",
    plate: "",
    status: "",
    ticketType: "",
    vehicleType: "",
  });
  const [page, setPage] = useState(1);

  const updateFilter = (field, value) => {
    setFilters((current) => ({ ...current, [field]: value }));
    setPage(1);
  };

  const staffOptions = useMemo(() => {
    const names = Array.from(new Set(safeVehicles.map(getStaffName).filter(Boolean))).sort(
      (first, second) => first.localeCompare(second, "vi"),
    );

    return [["", "Tất cả"], ...names.map((name) => [name, name])];
  }, [safeVehicles]);

  const results = useMemo(() => {
    return safeVehicles.filter((vehicle) => {
      const vehicleDate = getVehicleDate(vehicle);
      const dateValue = vehicleDate ? new Date(vehicleDate).toISOString().substring(0, 7) : "";
      const completed = vehicle.sessionStatus === "completed";

      return (
        normalize(vehicle.vehicleNumber).includes(normalize(filters.plate)) &&
        normalize(getCardNumber(vehicle)).includes(normalize(filters.cardNumber)) &&
        normalize(getCardScanValue(vehicle)).includes(normalize(filters.cardNumber)) &&
        normalize(getCustomerName(vehicle)).includes(normalize(filters.customerName)) &&
        normalize(getCustomerPhone(vehicle)).includes(normalize(filters.customerPhone)) &&
        (!filters.staff || getStaffName(vehicle) === filters.staff) &&
        (!filters.searchMonth || dateValue === filters.searchMonth) &&
        (!filters.vehicleType || vehicle.vehicleType === filters.vehicleType) &&
        (!filters.ticketType ||
          resolveGroup(getTicketType(vehicle), TICKET_GROUPS, "walkin") ===
            filters.ticketType) &&
        (!filters.status || (filters.status === "completed" ? completed : !completed))
      );
    });
  }, [filters, safeVehicles]);

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedResults = results.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return {
    filters,
    pageSize: PAGE_SIZE,
    pagedResults,
    safePage,
    setPage,
    staffOptions,
    total: results.length,
    updateFilter,
  };
};
