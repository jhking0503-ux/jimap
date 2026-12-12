import { DAEHEUNG_CENTER, type LatLng } from '../utils/geo';
import { localDateKey } from '../utils/date';
import { inRegion } from '../map/inRegion';

/**
 * 오늘의 파밍 포인트. 날짜와 칸(약 600m 격자)으로 정해져서 서버 없이 모두 같은 자리에 뜬다.
 * 내 주변 3×3칸, 칸마다 2곳 (마포구·여의도 안만). 밤 10시~아침 6시에는 안 뜬다 (밤 골목 유도 금지).
 * 밟으면(30m 안) 재료 하나.
 */
export type FarmPoint = LatLng & { id: string };
export const FARM_RADIUS_M = 30;
const STEP_LAT = 0.0054;
const STEP_LNG = 0.0068;

/** 위치가 속한 격자 칸 번호 (이게 바뀔 때만 다시 계산하면 된다) */
export function farmCell(at: LatLng | null | undefined): string {
  const p = at ?? DAEHEUNG_CENTER;
  return `${Math.floor(p.latitude / STEP_LAT)}_${Math.floor(p.longitude / STEP_LNG)}`;
}

export function farmPoints(at?: LatLng | null, now = new Date()): FarmPoint[] {
  const h = now.getHours();
  if (h >= 22 || h < 6) return [];
  const date = localDateKey(now);
  const [cy, cx] = farmCell(at).split('_').map(Number);
  const out: FarmPoint[] = [];
  for (let gy = cy - 1; gy <= cy + 1; gy++)
    for (let gx = cx - 1; gx <= cx + 1; gx++) {
      let s = 0;
      for (const ch of `${date}:${gy}:${gx}`) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
      const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 2; i++) {
        const pt = { id: `${date}-${gy}-${gx}-${i}`, latitude: (gy + 0.1 + rnd() * 0.8) * STEP_LAT, longitude: (gx + 0.1 + rnd() * 0.8) * STEP_LNG };
        if (inRegion(pt)) out.push(pt);
      }
    }
  return out;
}
