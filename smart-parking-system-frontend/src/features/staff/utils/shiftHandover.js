import { STORAGE_KEYS } from "../../../shared/constants/api";

const getStaffIdentity = (staff) =>
  staff?._id || staff?.id || staff?.email || staff?.phone || "";

const buildShiftHandoverRecord = ({
  cashRevenue,
  currentStaff,
  handoverAt,
  handoverAmount,
  manualBarrierCount,
  nonCashRevenue,
  note,
  shift,
  summary,
  systemRevenue,
  variance,
  varianceReason,
}) => ({
  cashRevenue,
  createdAt: new Date().toISOString(),
  handoverAt,
  handoverAmount,
  handoverBy: {
    email: currentStaff?.email || "",
    id: getStaffIdentity(currentStaff),
    name: currentStaff?.name || "",
  },
  manualBarrierCount,
  nonCashRevenue,
  note: String(note || "").trim(),
  shift: {
    id: shift?._id || shift?.id || "",
    name: shift?.name || "",
    startTime: shift?.startTime || "",
  },
  status: "pending_receive",
  summary,
  systemRevenue,
  variance,
  varianceReason: String(varianceReason || "").trim(),
});

const readPendingShiftHandover = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.pendingShiftHandover);
    if (!raw) return null;

    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
};

const savePendingShiftHandover = (record) => {
  window.localStorage.setItem(
    STORAGE_KEYS.pendingShiftHandover,
    JSON.stringify(record),
  );
};

const clearPendingShiftHandover = () => {
  window.localStorage.removeItem(STORAGE_KEYS.pendingShiftHandover);
};

const isReceivableByStaff = (record, staff) => {
  if (!record || !staff) return false;

  return record.handoverBy?.id !== getStaffIdentity(staff);
};

export {
  buildShiftHandoverRecord,
  clearPendingShiftHandover,
  getStaffIdentity,
  isReceivableByStaff,
  readPendingShiftHandover,
  savePendingShiftHandover,
};
