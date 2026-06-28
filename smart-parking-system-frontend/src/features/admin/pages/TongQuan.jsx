import React from "react";
import TongQuanHero from "./TongQuanHero";
import TongQuanInsights from "./TongQuanInsights";
import TongQuanPanels from "./TongQuanPanels";
import {
  clamp,
  getOccupancyStatus,
  getProductivityStatus,
  getQualityStatus,
  safeNumber,
} from "./tongQuanShared";

const TongQuan = ({ summary, vehicleStats, revenueStats, parkingLots, deviceSummary, operations }) => {
  const vehiclesParkedToday = safeNumber(summary?.vehiclesParkedToday);
  const activeSessions = safeNumber(operations?.activeSessions);
  const overdueSessions = safeNumber(operations?.overdueSessions);
  const totalRevenue = safeNumber(summary?.totalRevenue);
  const occupancy = clamp(safeNumber(summary?.occupancyPercentage), 0, 100);
  const onlineDevices = safeNumber(deviceSummary?.online);
  const totalDevices = safeNumber(deviceSummary?.total);
  const deviceRate = totalDevices > 0 ? clamp(Math.round((onlineDevices / totalDevices) * 100), 0, 100) : 0;
  const overdueRate = activeSessions > 0 ? clamp(Math.round((overdueSessions / activeSessions) * 100), 0, 100) : 0;

  const occupancyStatus = getOccupancyStatus(occupancy);
  const productivityStatus = getProductivityStatus(overdueRate);
  const qualityStatus = getQualityStatus(deviceRate);

  const vehicleTotal = (vehicleStats || []).reduce((total, item) => total + safeNumber(item.count), 0);
  const revenueTotal = (revenueStats || []).reduce(
    (total, item) => total + safeNumber(item.bookingRevenue) + safeNumber(item.fineRevenue),
    0
  );
  const bookingRevenueTotal = (revenueStats || []).reduce((total, item) => total + safeNumber(item.bookingRevenue), 0);
  const fineRevenueTotal = (revenueStats || []).reduce((total, item) => total + safeNumber(item.fineRevenue), 0);
  const bookingCount = (operations?.recentBookings || []).length;
  const paymentCount = (operations?.recentPayments || []).length;
  const parkingCount = (parkingLots || []).length;

  const alerts = [
    occupancy >= 85
      ? {
          tone: "danger",
          title: "Bãi gần đầy",
          detail: `Công suất đang ở mức ${occupancy}%, cần điều phối để tránh ùn cục bộ.`,
        }
      : occupancy >= 70
        ? {
            tone: "warning",
            title: "Bãi khai thác cao",
            detail: `Mức lấp đầy ${occupancy}% cho thấy lưu lượng đang lên, nên theo dõi phân luồng.`,
          }
        : null,
    overdueRate >= 12
      ? {
          tone: "warning",
          title: "Xe quá giờ tăng",
          detail: `${overdueSessions} xe đang quá giờ, cần kiểm tra trạng thái xử lý.`,
        }
      : null,
    deviceRate < 95
      ? {
          tone: "warning",
          title: "Thiết bị cần kiểm tra",
          detail: `${onlineDevices}/${totalDevices} thiết bị đang online, nên rà soát các điểm gián đoạn.`,
        }
      : null,
    parkingCount === 0
      ? {
          tone: "danger",
          title: "Chưa có cấu hình bãi",
          detail: "Hệ thống hiện chưa nhận được danh mục bãi xe để tổng hợp vận hành.",
        }
      : null,
  ].filter(Boolean);

  const reportHighlights = [
    {
      label: "Lượt xe hôm nay",
      value: vehiclesParkedToday,
      note: "Phản ánh nhịp vận hành trong ngày.",
    },
    {
      label: "Phiên đang hoạt động",
      value: activeSessions,
      note: "Số xe còn đang nằm trong bãi.",
    },
    {
      label: "Bãi đang quản lý",
      value: parkingCount,
      note: "Quy mô hạ tầng đang vận hành.",
    },
  ];

  const healthNarrative = [
    `${occupancy}% công suất`,
    `${vehiclesParkedToday} lượt xe hôm nay`,
    `${deviceRate}% thiết bị online`,
  ].join(" • ");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
      <h2 style={{ margin: "0 0 4px 4px", fontSize: 20, fontWeight: 800 }}>Tổng quan Vận hành</h2>
      <section
        style={{
          display: "grid",
          gap: 20,
          padding: "2px 0 8px",
        }}
      >
      <TongQuanHero
        occupancy={occupancy}
        vehiclesParkedToday={vehiclesParkedToday}
        activeSessions={activeSessions}
        overdueSessions={overdueSessions}
        deviceRate={deviceRate}
        occupancyStatus={occupancyStatus}
        productivityStatus={productivityStatus}
        qualityStatus={qualityStatus}
        healthNarrative={healthNarrative}
      />

      <TongQuanInsights
        vehicleStats={vehicleStats || []}
        revenueStats={revenueStats || []}
        revenueTotal={revenueTotal || totalRevenue}
        bookingRevenueTotal={bookingRevenueTotal}
        fineRevenueTotal={fineRevenueTotal}
        vehicleTotal={vehicleTotal}
        occupancy={occupancy}
        vehiclesParkedToday={vehiclesParkedToday}
      />

      <TongQuanPanels
        occupancy={occupancy}
        occupancyStatus={occupancyStatus}
        onlineDevices={onlineDevices}
        totalDevices={totalDevices}
        qualityStatus={qualityStatus}
        overdueSessions={overdueSessions}
        activeSessions={activeSessions}
        productivityStatus={productivityStatus}
        operations={operations}
        parkingLots={parkingLots || []}
        alerts={alerts}
        reportHighlights={reportHighlights}
        bookingCount={bookingCount}
        paymentCount={paymentCount}
      />
      </section>
    </div>
  );
};

export default TongQuan;
