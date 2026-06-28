import CameraTile from "./CameraTile";
import SnapshotTile from "./SnapshotTile";

const laneGroups = [
  {
    key: "entry",
    cameras: ["entry", "driver-in"], // 2 ô Camera
    snapshots: ["driver-in", "driver-2-in"], // 2 ô Ảnh (ô 2 để chờ camera sau)
  },
  {
    key: "exit",
    cameras: ["exit", "driver-out"], // 2 ô Camera
    snapshots: ["driver-out", "driver-2-out"], // 2 ô Ảnh (ô 2 để chờ camera sau)
  },
];

const LaneMediaGrid = ({ 
  shouldCollapseLanes = false, 
  devices = [], 
  latestEntryVehicle, 
  latestExitVehicle 
}) => {
  const cameras = devices.filter(d => d.type === 'camera');
  const cameraSlots = laneGroups.flatMap(g => g.cameras);
  const slotDeviceMap = {};
  cameraSlots.forEach((slot, i) => {
    slotDeviceMap[slot] = cameras[i];
  });

  return (
  <section
    aria-label="Camera và hình chụp"
    style={{
      display: "grid",
      gridTemplateColumns: shouldCollapseLanes
        ? "minmax(0, 1fr)"
        : "var(--staff-lane-columns)",
      gridAutoRows: "minmax(0, 1fr)",
      gap: 8,
      minHeight: 0,
      height: "100%",
    }}
  >
    {laneGroups.map((laneGroup) => {
      const laneVehicle = laneGroup.key === "entry" ? latestEntryVehicle : latestExitVehicle;
      
      return (
        <article
          key={laneGroup.key}
          style={{
            display: "grid",
            gridTemplateRows: "repeat(2, 1fr)",
            gap: 4,
            minHeight: 0,
            height: "100%",
          }}
        >
          {/* Hàng 1: 2 Camera */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gridAutoRows: "minmax(0, 1fr)",
              gap: 4,
              minHeight: 0,
              height: "100%",
            }}
          >
            {laneGroup.cameras.map((camera) => (
              <CameraTile key={camera} variant={camera} device={slotDeviceMap[camera]} />
            ))}
          </div>

          {/* Hàng 2: 2 Ảnh chụp (Chỉ hiện ảnh 1, ảnh 2 để trống) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gridAutoRows: "minmax(0, 1fr)",
              gap: 4,
              minHeight: 0,
              height: "100%",
            }}
          >
            {laneGroup.snapshots.map((snapshot, idx) => (
              <SnapshotTile 
                key={snapshot} 
                side={snapshot} 
                // Chỉ truyền vehicle cho ô ảnh thứ nhất (idx === 0)
                vehicle={idx === 0 ? laneVehicle : null} 
              />
            ))}
          </div>
        </article>
      );
    })}
  </section>
  );
};

export default LaneMediaGrid;
