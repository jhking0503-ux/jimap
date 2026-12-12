import type { LatLng } from '../utils/geo';
import { REGION_RINGS } from './region';

/** 앱 지역(마포구 + 여의도) 안인지. 경계는 단순화한 다각형이라 경계선 근처는 대충 */
export function inRegion({ latitude: y, longitude: x }: LatLng): boolean {
  let inside = false;
  for (const ring of REGION_RINGS)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [yi, xi] = ring[i];
      const [yj, xj] = ring[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
  return inside;
}
