import SnapshotTile from "./SnapshotTile";

const snapshotSides = ["plate-in", "driver-in", "plate-out", "driver-out"];

const SnapshotGrid = () => (
  <section
    aria-label="Hình chụp"
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
      gap: 4,
      minHeight: 0,
    }}
  >
    {snapshotSides.map((side) => (
      <SnapshotTile key={side} side={side} />
    ))}
  </section>
);

export default SnapshotGrid;
