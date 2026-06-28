import { useMemo } from "react";

const emptyCounts = { fourWheeler: 0, twoWheeler: 0, bicycle: 0 };

const normalizeVehicleType = (type) => {
  if (type === "fourWheeler" || type === "car" || type === "four-wheeler") {
    return "fourWheeler";
  }

  if (type === "twoWheeler" || type === "motorbike" || type === "two-wheeler") {
    return "twoWheeler";
  }

  if (type === "bicycle") {
    return "bicycle";
  }

  return null;
};

const getVehicleTypeCounts = (items, getType) =>
  items.reduce((acc, item) => {
    const type = normalizeVehicleType(getType(item));
    if (type) acc[type] += 1;
    return acc;
  }, { ...emptyCounts });

const getVehicleTypeTotals = (items) =>
  items.reduce((acc, item) => {
    const type = normalizeVehicleType(item.vehicleType);
    const count = Number(item.count ?? item.total ?? 0);
    if (type) acc[type] += count;
    return acc;
  }, { ...emptyCounts });

export const useAdminVehicleStats = ({
  monthlyVehicles,
  summary,
  operations,
  vehicleStats,
  visitorVehicles,
}) => {
  const entryCounts = useMemo(
    () => {
      const backendCounts = getVehicleTypeTotals(vehicleStats || []);
      const fallbackCounts = getVehicleTypeCounts(
        [...(visitorVehicles || []), ...(monthlyVehicles || [])],
        (item) => item.vehicleType || item.vehicleId?.vehicleType,
      );

      return Object.values(backendCounts).some((value) => value > 0)
        ? backendCounts
        : fallbackCounts;
    },
    [monthlyVehicles, vehicleStats, visitorVehicles],
  );

  const exitedCounts = useMemo(
    () =>
      getVehicleTypeCounts(
        [
          ...(visitorVehicles || []).filter(
            (session) => session.status === "completed",
          ),
          ...(monthlyVehicles || []).filter((card) => card.returnedAt),
        ],
        (item) => item.vehicleType || item.vehicleId?.vehicleType,
      ),
    [monthlyVehicles, visitorVehicles],
  );

  const insideCounts = useMemo(
    () =>
      getVehicleTypeCounts(
        [
          ...(visitorVehicles || []).filter(
            (session) => session.status !== "completed",
          ),
          ...(monthlyVehicles || []).filter((card) => !card.returnedAt),
        ],
        (item) => item.vehicleType || item.vehicleId?.vehicleType,
      ),
    [monthlyVehicles, visitorVehicles],
  );

  const insideTotal = Number(summary?.occupiedSlots ?? 0);
  const entryTotal = Number(summary?.vehiclesParkedToday ?? 0);
  const insideTotalFromOperations = Number(operations?.activeSessions ?? insideTotal);
  const exitTotal = Object.values(exitedCounts).reduce(
    (sum, value) => sum + value,
    0,
  );

  return {
    entryCounts,
    exitedCounts,
    insideCounts,
    entryTotal,
    exitTotal,
    insideTotal: insideTotalFromOperations || insideTotal,
  };
};
