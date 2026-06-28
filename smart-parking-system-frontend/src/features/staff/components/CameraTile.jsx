import { useEffect, useRef, useState } from "react";
import { staffApi } from "../../../infrastructure/api";

const laneLabels = {
  entry: "Camera vao",
  "driver-in": "Tai xe vao",
  exit: "Camera ra",
  "driver-out": "Tai xe ra",
};

const CameraTile = ({ variant, device }) => {
  const canvasRef = useRef(null);
  const playerRef = useRef(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasSignal, setHasSignal] = useState(false);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    if (!device?._id) return undefined;

    let active = true;

    const startStream = async () => {
      if (!active) return;
      try {
        setLoading(true);
        setError(null);
        setHasSignal(false);
        lastTimeRef.current = 0;

        const res = await staffApi.startHikvisionStream(device._id);
        
        if (res.data?.wsPort && active && canvasRef.current) {
          const wsUrl = `ws://${window.location.hostname}:${res.data.wsPort}`;
          
          if (playerRef.current) {
            try { playerRef.current.destroy(); } catch(e) {}
          }

          if (window.JSMpeg) {
            try {
              playerRef.current = new window.JSMpeg.Player(wsUrl, {
                canvas: canvasRef.current,
                videoBufferSize: 1024 * 1024,
                audio: false,
                disableGl: true,
                onSourceCompleted: () => {
                  console.log("Stream source completed");
                  if (active) setHasSignal(false);
                }
              });
            } catch (e) {
              console.error("JSMpeg Player Error:", e);
              if (active) setError("Lỗi khởi tạo trình phát");
            }
          } else if (active) {
            setError("Lỗi thư viện video");
          }
        }
      } catch (err) {
        if (active) {
          setError("Không thể kết nối camera");
          console.error("Stream error:", err);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    startStream();

    let noSignalCount = 0;
    const checkSignal = setInterval(() => {
      if (!active) return;

      let isStreaming = false;

      // Kiểm tra xem player có đang chạy và có dữ liệu mới không
      if (playerRef.current && playerRef.current.source && playerRef.current.source.socket) {
        const socket = playerRef.current.source.socket;
        const currentTime = playerRef.current.currentTime;

        // Nếu WebSocket vẫn mở và thời gian video đang trôi đi
        if (socket.readyState === WebSocket.OPEN && currentTime > 0 && currentTime !== lastTimeRef.current) {
          isStreaming = true;
          noSignalCount = 0;
          if (!hasSignal) setHasSignal(true);
        } else {
          noSignalCount++;
        }
        lastTimeRef.current = currentTime;
      } else if (!loading) {
        // Trường hợp chưa có player hoặc player đã bị hủy
        noSignalCount++;
      }

      // Nếu mất tín hiệu quá 3 giây (3 lần check)
      if (noSignalCount >= 3 && !loading) {
        console.log(`[Camera ${device.name}] Mat tin hieu, dang thu ket noi lai...`);
        setHasSignal(false);
        noSignalCount = 0;
        startStream();
      }
    }, 1000);

    return () => {
      active = false;
      clearInterval(checkSignal);
      if (playerRef.current) {
        try {
          if (typeof playerRef.current.destroy === "function") {
            playerRef.current.destroy();
          }
        } catch (e) {
          // Ignore cleanup errors from the player runtime.
        }
        playerRef.current = null;
      }
    };
  }, [device?._id]);

  const deviceLabel = device?.name || laneLabels[variant] || "Camera";
  const deviceAddress = device?.ipAddress || device?.locationLabel || device?.code || "";

  return (
    <article
      data-variant={variant}
      style={{
        position: "relative",
        minHeight: 0,
        height: "100%",
        overflow: "hidden",
        border: "none",
        background: "#000",
      }}
    >
      {!device ? (
        <div
          style={{
            display: "grid",
            width: "100%",
            height: "100%",
            placeItems: "center",
            background: "#000",
          }}
        >
          <img
            src="/hikvision_logo.png"
            alt="Hikvision"
            style={{ maxWidth: "60%", opacity: 0.6 }}
          />
        </div>
      ) : (
        <>
          {(!hasSignal || error) && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#000",
                zIndex: 0,
              }}
            >
              <img
                src="/hikvision_logo.png"
                alt="Hikvision"
                style={{
                  maxWidth: "50%",
                  opacity: 0.6,
                }}
              />
            </div>
          )}

          <canvas
            ref={canvasRef}
            style={{
              width: "100%",
              height: "100%",
              display: error || !hasSignal ? "none" : "block",
              position: "relative",
              zIndex: 1,
            }}
          />

        </>
      )}
    </article>
  );
};

export default CameraTile;
