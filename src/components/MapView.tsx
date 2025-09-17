import { Map } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useCallback } from "react";
import pinUrl from "../assets/icons/pin.svg";

import type { CoordinateEvent } from "../features/tracking/types";
import {
  addPinImage,
  addTriangleImage,
  initSourcesAndLayers,
  setLastPoint,
  setLineData,
  setPointsData,
} from "../features/tracking/mapLayers";
import { connectSSE } from "../features/tracking/sse";
import { postManualDetection } from "../features/tracking/api";
import {
  eventsToFeatureCollection,
  eventsToLine,
  lastPointFeature,
} from "../features/tracking/geo";
import type { TrackingStatus } from "./TrackingPage";

type Props = {
  paused: boolean;
  onStatusChange: (s: TrackingStatus) => void;
};

export default function MapView({ paused, onStatusChange }: Props) {
  const mapRef = useRef<Map | null>(null);
  const pointsRef = useRef<CoordinateEvent[]>([]);
  const idsRef = useRef<Set<string>>(new Set());
  const sseCloseRef = useRef<null | (() => void)>(null);

  const statusCbRef = useRef(onStatusChange);
  useEffect(() => {
    statusCbRef.current = onStatusChange;
  }, [onStatusChange]);

  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const openSSE = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    statusCbRef.current("connecting");

    const disconnect = connectSSE(
      (p) => {
        if (pausedRef.current) return;
        if (idsRef.current.has(p.id)) return;

        idsRef.current.add(p.id);
        pointsRef.current.push(p);

        setPointsData(map, eventsToFeatureCollection(pointsRef.current));
        setLineData(map, eventsToLine(pointsRef.current));
        setLastPoint(map, lastPointFeature(pointsRef.current));

        if (pointsRef.current.length === 1) {
          map.easeTo({
            center: [p.lng, p.lat],
            zoom: Math.max(map.getZoom(), 14),
          });
        }
      },
      () => statusCbRef.current("open"),
      () => statusCbRef.current("error")
    );
    // if exists previous connection, close it
    sseCloseRef.current?.();
    sseCloseRef.current = disconnect;
  }, []);

  useEffect(() => {
    const map = new Map({
      container: "map-container",
      style:
        "https://raw.githubusercontent.com/go2garret/maps/main/src/assets/json/openStreetMap.json",
      center: [34.57, 31.67],
      zoom: 13,
    });
    mapRef.current = map;

    map.on("load", async () => {
      await addPinImage(map, pinUrl);
      addTriangleImage(map);
      initSourcesAndLayers(map);

      // manual detection on right-click
      map
        .getCanvas()
        .addEventListener("contextmenu", (e) => e.preventDefault());
      map.on("contextmenu", async (ev) => {
        if (pausedRef.current) return;
        const { lng, lat } = ev.lngLat;
        try {
          await postManualDetection(lng, lat);
        } catch (err) {
          console.error(err);
          alert("Manual detection failed");
        }
      });

      if (!pausedRef.current) openSSE();
    });

    return () => {
      sseCloseRef.current?.();
      map.remove();
    };
  }, [openSSE]);

  useEffect(() => {
    if (!mapRef.current) return;

    if (paused) {
      sseCloseRef.current?.();
      sseCloseRef.current = null;
      statusCbRef.current("paused");
    } else {
      openSSE();
    }
  }, [paused, openSSE]);

  return <div id="map-container" />;
}
