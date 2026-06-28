export const vehicleTypeLabelMap = {
  twoWheeler: "Xe máy",
  threeWheeler: "Xe 3 bánh",
  fourWheeler: "Ô tô",
  heavyVehicle: "Xe tải / xe lớn",
  bicycle: "Xe đạp",
};

const emptyVehicleStats = {
  total: 0,
  fourWheeler: 0,
  twoWheeler: 0,
  bicycle: 0,
};

export const getVehicleGroup = (vehicle) => {
  if (vehicle?.vehicleType === "fourWheeler") return "fourWheeler";
  if (vehicle?.vehicleType === "twoWheeler") return "twoWheeler";
  if (vehicle?.vehicleType === "bicycle") return "bicycle";

  return "twoWheeler";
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
