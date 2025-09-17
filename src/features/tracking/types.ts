export type PointType = 'SYSTEM' | 'MANUAL';

export interface CoordinateEvent {
  id: string;
  type: PointType;
  lat: number;
  lng: number;
}
