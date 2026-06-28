import { getComprehensiveImage, getLicensePlateImage } from "../utils";

const SnapshotTile = ({ side, vehicle }) => {
  const isPlate = side && side.includes("plate");
  const imageUrl = isPlate ? getLicensePlateImage(vehicle) : getComprehensiveImage(vehicle);

  return (
    <article
      style={{
        position: "relative",
        minHeight: 0,
        height: "100%",
        overflow: "hidden",
        border: "none",
        background: "var(--color-surface-placeholder)",
      }}
    >
      <div
        data-side={side}
        style={{
          position: "relative",
          display: "grid",
          width: "100%",
          height: "100%",
          minHeight: 0,
          placeItems: "center",
          overflow: "hidden",
          background: "var(--color-surface-placeholder)",
          color: "var(--color-text-muted)",
          fontSize: 14,
          fontWeight: 800,
        }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Ảnh chụp toàn diện"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <span>Chưa có dữ liệu hình chụp</span>
        )}
      </div>
    </article>
  );
};

export default SnapshotTile;
