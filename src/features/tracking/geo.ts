import type { CoordinateEvent } from './types';

export function eventsToFeatureCollection(points: CoordinateEvent[]) {
  return {
    type: 'FeatureCollection' as const,
    features: points.map((p) => ({
      type: 'Feature' as const,
      id: p.id,
      properties: { type: p.type },
      geometry: {
        type: 'Point' as const,
        coordinates: [p.lng, p.lat],
      },
    })),
  };
}

export function eventsToLine(points: CoordinateEvent[]) {
  return {
    type: 'Feature' as const,
    properties: {},
    geometry: {
      type: 'LineString' as const,
      coordinates: points.map((p) => [p.lng, p.lat]),
    },
  };
}

export function lastPointFeature(points: CoordinateEvent[]) {
  if (!points.length) {
    return { type: 'FeatureCollection' as const, features: [] };
  }
  const last = points[points.length - 1];
  return {
    type: 'FeatureCollection' as const,
    features: [
      {
        type: 'Feature' as const,
        id: last.id,
        properties: { type: last.type, isLast: true },
        geometry: {
          type: 'Point' as const,
          coordinates: [last.lng, last.lat],
        },
      },
    ],
  };
}
