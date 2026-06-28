import CameraTile from "./CameraTile";

const cameraLanes = ["entry", "driver-in", "exit", "driver-out"];

const CameraGrid = () => (
  <section
    aria-label="Camera"
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
      gap: 4,
      minHeight: 0,
    }}
  >
    {cameraLanes.map((lane) => (
      <CameraTile key={lane} variant={lane} />
    ))}
  </section>
);

export default CameraGrid;
