const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .trim();

const pickNumber = (...values) => {
  const value = values.find((item) => item !== undefined && item !== null);
  return Number(value || 0);
};

const getVehicleId = (vehicle) =>
  vehicle?._id ||
  vehicle?.sessionId ||
  vehicle?.bookingId ||
  vehicle?.bookingCode;

const getVehicleDate = (vehicle) =>
  vehicle?.parkedAt ||
  vehicle?.startTime ||
  vehicle?.entryTime ||
  vehicle?.exitTime ||
  vehicle?.leftAt ||
  vehicle?.createdAt;

const formatTimeOnly = (value) => {
  if (!value) return "";

  return new Date(value).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const getVehicleAmount = (vehicle) =>
  Number(vehicle?.amount || vehicle?.totalAmount || vehicle?.fineAmount || 0);

const getCustomerName = (vehicle) =>
  vehicle?.userId?.name || vehicle?.customerName || vehicle?.name || "";

const getCustomerPhone = (vehicle) =>
  vehicle?.userId?.phone || vehicle?.phone || vehicle?.customerPhone || "";

const getVehicleSlot = (vehicle) =>
  vehicle?.slotId?.slotNumber ||
  vehicle?.slot?.slotNumber ||
  vehicle?.slotId ||
  vehicle?.slotNumber ||
  "";

const getCardNumber = (vehicle) =>
  vehicle?.cardNumber ||
  vehicle?.accessCard?.cardNumber ||
  vehicle?.accessCardId?.cardNumber ||
  vehicle?.rfid ||
  "";

const getCardScanValue = (vehicle) =>
  vehicle?.cardScanCode ||
  vehicle?.scanCode ||
  vehicle?.accessCard?.uid ||
  vehicle?.accessCardId?.uid ||
  getCardNumber(vehicle);

const getStaffName = (vehicle) =>
  vehicle?.staffId?.name ||
  vehicle?.staff?.name ||
  vehicle?.operatorName ||
  vehicle?.createdBy?.name ||
  "";

const getEventAction = (vehicle) =>
  vehicle?.direction ||
  vehicle?.action ||
  (vehicle?.sessionStatus === "completed" || vehicle?.exitTime || vehicle?.leftAt
    ? "OUT"
    : "IN");

const getEventGate = (vehicle) =>
  vehicle?.gate ||
  vehicle?.entryGate ||
  vehicle?.exitGate ||
  vehicle?.cameraGate ||
  vehicle?.device?.name ||
  "";

const getEventCamera = (vehicle) =>
  vehicle?.camera ||
  vehicle?.cameraName ||
  vehicle?.cameraId?.name ||
  vehicle?.device?.cameraName ||
  "";

const getEventImage = (vehicle) =>
  vehicle?.imageUrl ||
  vehicle?.snapshotUrl ||
  vehicle?.licensePlateImageUrl ||
  vehicle?.plateImageUrl ||
  vehicle?.plateCropUrl ||
  vehicle?.metadata?.snapshotUrl ||
  vehicle?.metadata?.licensePlateImageUrl ||
  "";

const getAiStatus = (vehicle) => {
  const status = normalize(
    vehicle?.aiStatus ||
      vehicle?.ocrStatus ||
      vehicle?.recognitionStatus ||
      vehicle?.metadata?.aiStatus,
  );

  if (
    status.includes("ocr") ||
    status.includes("error") ||
    status.includes("lỗi")
  ) {
    return "ocr_error";
  }

  if (
    status.includes("unrecognized") ||
    status.includes("unknown") ||
    status.includes("khong") ||
    status.includes("không")
  ) {
    return "unrecognized";
  }

  return vehicle?.vehicleNumber ? "success" : "unrecognized";
};

const getStatusLabel = (vehicle) =>
  vehicle?.sessionStatus === "completed" ? "Đã ra" : "Đang gửi";

const getPaymentMethod = (vehicle) =>
  normalize(
    vehicle?.paymentMethod ||
      vehicle?.payment?.method ||
      vehicle?.paymentType ||
      vehicle?.transaction?.method,
  );

const getTicketType = (vehicle) =>
  normalize(
    vehicle?.ticketType || vehicle?.bookingType || vehicle?.customerType,
  );

const isLostTicket = (vehicle) =>
  Boolean(
    vehicle?.lostTicket ||
      vehicle?.isLostTicket ||
      vehicle?.lostTicketFee ||
      normalize(vehicle?.reason).includes("mất vé"),
  );

const resolveGroup = (value, groups, fallback) => {
  const normalized = normalize(value);
  const found = groups.find(([, , aliases]) =>
    aliases.some((alias) => normalized.includes(normalize(alias))),
  );

  return found?.[0] || fallback;
};

const buildBreakdown = (vehicles, groups, getGroupKey) => {
  const base = groups.reduce((acc, [key, label]) => {
    acc[key] = { amount: 0, label };
    return acc;
  }, {});

  vehicles.forEach((vehicle) => {
    const key = getGroupKey(vehicle);
    if (!base[key]) return;

    base[key].amount += getVehicleAmount(vehicle);
  });

  return groups.map(([key]) => base[key]);
};

const getShiftName = (date = new Date()) => {
  const hour = date.getHours();

  if (hour >= 6 && hour < 14) return "Ca sáng";
  if (hour >= 14 && hour < 22) return "Ca chiều";
  return "Ca đêm";
};

export {
  buildBreakdown,
  formatTimeOnly,
  getAiStatus,
  getCardNumber,
  getCardScanValue,
  getCustomerName,
  getCustomerPhone,
  getEventAction,
  getEventCamera,
  getEventGate,
  getEventImage,
  getPaymentMethod,
  getShiftName,
  getStaffName,
  getStatusLabel,
  getTicketType,
  getVehicleAmount,
  getVehicleDate,
  getVehicleId,
  getVehicleSlot,
  isLostTicket,
  normalize,
  pickNumber,
  resolveGroup,
};
