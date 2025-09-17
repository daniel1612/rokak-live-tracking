import { useCallback, useState } from "react";
import MapView from "./MapView";
import TrackerControls from "./TrackerControls";

export type TrackingStatus = "connecting" | "open" | "error" | "paused";

export default function TrackingPage() {
  const [status, setStatus] = useState<TrackingStatus>("connecting");
  const paused = status === "paused";

  const onStatusChange = useCallback((s: TrackingStatus) => {
    setStatus(s);
  }, []);

  const stop = useCallback(() => setStatus("paused"), []);
  const resume = useCallback(() => setStatus("connecting"), []);

  return (
    <>
      <MapView paused={paused} onStatusChange={onStatusChange} />
      <TrackerControls
        status={status}
        onToggle={() => (paused ? resume() : stop())}
      />
    </>
  );
}
