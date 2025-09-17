# Rokak – Live Geo-Tracking (React + TypeScript + MapLibre)

## Summary
A live geo-tracking app that connects to the provided SSE endpoint and renders the pet’s trail on a MapLibre GL map.  
It draws **SYSTEM** points as circles, **MANUAL** points as triangles, connects points chronologically with a line, and highlights the **last point** with `pin.svg`.  
Right-click on the map sends a manual detection to the backend; the confirmed point returns via SSE and is rendered like the others.

## Tech Stack
- React + TypeScript + Vite
- MapLibre GL JS (OpenStreetMap style)
- Server-Sent Events (EventSource)

## Architecture & Flow
- **`TrackingPage`** holds UI status (`connecting | open | error | paused`), and renders:
  - `<MapView paused={paused} onStatusChange={setStatus} />`
  - `<TrackerControls status={status} onToggle={() => (paused ? resume : stop)} />`
- **`MapView`**
  - Initializes MapLibre **once** (kept in a `useRef` to avoid re-mounts).
  - Sets up sources/layers:
    - `points` (GeoJSON): drawn as **circles** for `SYSTEM` and **triangle symbol** for `MANUAL`.
    - `path` (LineString): connects points in chronological order.
    - `last` (Point): `pin.svg` as a symbol for the latest point.
  - **SSE lifecycle**
    - `openSSE()` opens a single EventSource and stores a **disconnect** function in a ref.
    - On each `coordinate`:
      - Guard for pause; de-dupe by `id`; push to `pointsRef`.
      - Update GeoJSON sources (`setData`); layers re-render automatically.
      - Smoothly focus on the first point received.
    - Reports status to parent via `onStatusChange("connecting" | "open" | "error")`.
  - **Stop / Resume**
    - `paused=true` closes the SSE (no more network/logs) and keeps the current trail on the map.
    - `paused=false` re-opens SSE; new points append to the existing trail.
  - **Manual reports**
    - Right-click → `POST /manual-detection` (disabled while paused).
    - The server echoes the created point via SSE with `type: "MANUAL"`.

## Assumptions
- SSE emits unique `id` per message.
- Manual detection is returned through SSE (no need to add to UI optimistically).
- In-memory only (no persistence across refresh), as per the task brief.

## How to Run
```bash
# Node 14+ as requested
npm install
npm run dev
# open http://localhost:5173
