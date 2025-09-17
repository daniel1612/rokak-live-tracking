import type { TrackingStatus } from "./TrackingPage";

type Props = {
  status: TrackingStatus;
  onToggle: () => void;
};

export default function TrackerControls({ status, onToggle }: Props) {
  const canReport = status === "open";
  const isBusy = status === "connecting";

  return (
    <div className="status">
      <span className={`dot ${status === "paused" ? "paused" : status}`} />
      <span>
        {status === "paused"
          ? "Paused"
          : status === "open"
          ? "Live"
          : status === "error"
          ? "Disconnected"
          : "Connecting…"}
      </span>

      {canReport && (
        <span className="hint"> (Right-click to add a MANUAL point)</span>
      )}

      <button
        onClick={onToggle}
        disabled={isBusy}
        style={{ marginInlineStart: 8 }}
      >
        {status === "paused" ? "Resume" : "Stop"}
      </button>
    </div>
  );
}
