export const vehicleTypeLabelMap = {
  car:          "Ô tô",
  truck:        "Ô tô",
  bus:          "Ô tô",
  motorcycle:   "Xe máy",
  motorbike:    "Xe máy",
  scooter:      "Xe máy",
  twoWheeler:   "Xe máy",
  threeWheeler: "Xe 3 bánh",
  fourWheeler:  "Ô tô",
  heavyVehicle: "Xe tải / xe lớn",
  bicycle:      "Xe đạp",
  unknown:      "Chưa xác định",
};

const emptyVehicleStats = {
  total: 0,
  fourWheeler: 0,
  twoWheeler: 0,
  bicycle: 0,
};

export const getVehicleGroup = (vehicle) => {
  const type = String(vehicle?.vehicleType || "").toLowerCase();
  if (["fourwheeler", "heavyvehicle", "car", "truck", "bus"].includes(type)) return "fourWheeler";
  if (["twowheeler", "motorcycle", "motorbike", "scooter"].includes(type)) return "twoWheeler";
  if (type === "bicycle" || type === "bike") return "bicycle";
  return "fourWheeler";
};

export const buildVehicleStats = (vehicles) =>
  vehicles.reduce(
    (acc, vehicle) => {
      const group = getVehicleGroup(vehicle);
      acc.total += 1;
      acc[group] += 1;
      return acc;
    },
    { ...emptyVehicleStats },
  );

export const getLicensePlateImage = (vehicle) =>
  vehicle?.plateCropUrl ||
  vehicle?.licensePlateImageUrl ||
  vehicle?.plateImageUrl ||
  vehicle?.licensePlateImage ||
  vehicle?.plateImage ||
  "";

export const getComprehensiveImage = (vehicle) =>
  vehicle?.snapshotUrl ||
  vehicle?.fullImageUrl ||
  vehicle?.metadata?.snapshotUrl ||
  vehicle?.metadata?.fullImageUrl ||
  "";

export const getCustomerType = (vehicle) => {
  if (!vehicle) return "";

  if (vehicle.bookingType === "monthly" || vehicle.customerType === "monthly") {
    return "Khách tháng";
  }

  if (vehicle.userId?._id || vehicle.userId?.name) {
    return "Khách đặt chỗ";
  }

  return "Khách vãng lai";
};
