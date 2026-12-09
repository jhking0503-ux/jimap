import { DAEHEUNG_CENTER, type LatLng } from '../utils/geo';
import { localDateKey } from '../utils/date';

/**
 * 오늘의 파밍 포인트. 날짜로 정해져서 서버 없이 모두 같은 자리에 뜬다.
 * 대흥역 반경 350m 안 6곳. 밤 10시~아침 6시에는 안 뜬다 (밤 골목 유도 금지).
 * 밟으면(30m 안) 재료 하나.
 */
export type FarmPoint = LatLng & { id: string };
export const FARM_RADIUS_M = 30;

export function farmPoints(now = new Date()): FarmPoint[] {
  const h = now.getHours();
  if (h >= 22 || h < 6) return [];
  const date = localDateKey(now);
  let s = 0;
  for (const ch of date) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const out: FarmPoint[] = [];
  for (let i = 0; i < 6; i++) {
    const r = 80 + rnd() * 270; // 80~350m
    const a = rnd() * Math.PI * 2;
    out.push({
      id: `${date}-${i}`,
      latitude: DAEHEUNG_CENTER.latitude + (r * Math.cos(a)) / 111_320,
      longitude: DAEHEUNG_CENTER.longitude + (r * Math.sin(a)) / (111_320 * Math.cos((DAEHEUNG_CENTER.latitude * Math.PI) / 180)),
    });
  }
  return out;
}
