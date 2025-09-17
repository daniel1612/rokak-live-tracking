import type { Map, GeoJSONSource, StyleImageInterface } from 'maplibre-gl';
import {
  SRC_POINTS, SRC_LINE, SRC_LAST,
  LYR_LINE, LYR_SYSTEM, LYR_MANUAL, LYR_LAST,
  LINE_COLOR, LINE_WIDTH,
  SYSTEM_CIRCLE_COLOR, SYSTEM_CIRCLE_RADIUS,
  TRIANGLE_ICON_NAME, PIN_ICON_NAME,
} from './constants';
import type { FeatureCollection } from 'geojson';
import type { Feature } from 'geojson';



function makeTriangleImage(size = 50): ImageData {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  ctx.beginPath();
  ctx.moveTo(size / 2, 3);
  ctx.lineTo(size - 3, size - 3);
  ctx.lineTo(3, size - 3);
  ctx.closePath();

  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#111111';
  ctx.stroke();

  return ctx.getImageData(0, 0, size, size);
}

export async function addPinImage(map: Map, url: string) {
  const img = new Image();
  img.src = url;
  await new Promise((res, rej) => {
    img.onload = () => res(null);
    img.onerror = rej;
  });
  map.addImage(PIN_ICON_NAME, img as unknown as StyleImageInterface, {
    pixelRatio: 20,
  });
}

export function addTriangleImage(map: Map) {
  const triangle = makeTriangleImage();
  map.addImage(TRIANGLE_ICON_NAME, triangle, { pixelRatio: 2 });
}

export function initSourcesAndLayers(map: Map) {
  // --- Sources ---
  map.addSource(SRC_POINTS, {
    type: 'geojson',
    data: { type: 'FeatureCollection', features: [] },
  });

  map.addSource(SRC_LINE, {
    type: 'geojson',
    data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } },
  });

  map.addSource(SRC_LAST, {
    type: 'geojson',
    data: { type: 'FeatureCollection', features: [] },
  });

  // --- Layers ---
  map.addLayer({
    id: LYR_LINE,
    type: 'line',
    source: SRC_LINE,
    paint: {
      'line-color': LINE_COLOR,
      'line-width': LINE_WIDTH,
    },
  });

  map.addLayer({
    id: LYR_SYSTEM,
    type: 'circle',
    source: SRC_POINTS,
    filter: ['==', ['get', 'type'], 'SYSTEM'],
    paint: {
      'circle-color': SYSTEM_CIRCLE_COLOR,
      'circle-radius': SYSTEM_CIRCLE_RADIUS,
      'circle-stroke-color': '#000000',
      'circle-stroke-width': 1.5,
    },
  });

  map.addLayer({
    id: LYR_MANUAL,
    type: 'symbol',
    source: SRC_POINTS,
    filter: ['==', ['get', 'type'], 'MANUAL'],
    layout: {
      'icon-image': TRIANGLE_ICON_NAME,
      'icon-size': 0.7,
      'icon-allow-overlap': true,
    },
  });

  map.addLayer({
    id: LYR_LAST,
    type: 'symbol',
    source: SRC_LAST,
    layout: {
      'icon-image': PIN_ICON_NAME,
      'icon-size': 0.6,
      'icon-anchor': 'bottom',
      'icon-allow-overlap': true,
    },
  });
}



export function setPointsData(map: Map, fc: FeatureCollection) {
  const src = map.getSource(SRC_POINTS) as GeoJSONSource;
  src.setData(fc);
}


export function setLineData(map: Map, line: Feature) {
  const src = map.getSource(SRC_LINE) as GeoJSONSource;
  src.setData(line);
}


export function setLastPoint(map: Map, fc: FeatureCollection) {
  const src = map.getSource(SRC_LAST) as GeoJSONSource;
  src.setData(fc);
}
