export const vehicleTypeLabels = {
  twoWheeler: 'Xe máy',
  threeWheeler: 'Xe ba bánh',
  bicycle: 'Xe đạp',
  fourWheeler: 'Ô tô',
  heavyVehicle: 'Xe tải / xe lớn',
};

export const sessionStatusLabels = {
  active: 'Đang gửi',
  completed: 'Đã ra',
  overstay: 'Quá giờ',
  cancelled: 'Đã hủy',
};

export const paymentStatusLabels = {
  pending: 'Chờ thanh toán',
  completed: 'Đã thanh toán',
  failed: 'Thất bại',
};

export const formatMoney = (value = 0) => `${Number(value || 0).toLocaleString('vi-VN')} VNĐ`;

export const formatDateTime = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatDateInputValue = (value) => {
  if (!value) return '';
  return new Date(value).toISOString().slice(0, 10);
};

export const getVehicleTypeLabel = (type) => vehicleTypeLabels[type] || type || '-';

export const getSessionStatusLabel = (status) => sessionStatusLabels[status] || status || '-';
