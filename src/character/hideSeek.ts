import { PLACES } from '../places/daeheung';
import { distanceMeters, type LatLng } from '../utils/geo';

/**
 * 냥반 가출 숨바꼭질 (서버 없이 폰에서만).
 * 가출하면 장소 중 한 곳(내 위치 2km 안 우선)에 숨는다. 지도에 넓은 힌트 원 → 시간이 지나거나 가까워지면
 * 이름 일부 힌트 → 걸을수록 "따뜻해/차가워". 40m 안에 들어가면 찾는다.
 */
/** easy: "그냥 길 알려줘"를 누름 → 화살표 정확, 보상 절반 */
/** near: 내 위치 근처(2km)로 다시 고른 뒤 */
export type Hide = { placeId: string; latitude: number; longitude: number; since: number; easy?: boolean; near?: boolean };

export const FIND_RADIUS_M = 40;
const CIRCLE_R = 230; // 힌트 원 반지름. 숨은 곳이 늘 이 원 안에 들어오게 중심을 최대 150m만 비튼다

export const NOTES = ['찾지 마라. 진짜로.', '골목 바람 쐬러 간다. 따라오지 마라.', '밥은 밖에서 먹는 거라며. 그래서 나왔다.', '나 없어도 잘 살아라. (찾으면 봐준다)'];

/** 숨을 곳 고르기: 방금 숨었던 곳은 빼고, 위치를 알면 2km 안에서 */
export function pickHide(now: number, last?: string | null, near?: LatLng | null): Hide {
  let pool = PLACES.filter((p) => p.id !== last);
  if (near) {
    const close = pool.filter((p) => distanceMeters(p, near) < 2000);
    if (close.length) pool = close;
  }
  const p = pool[Math.floor(now / 1000) % pool.length];
  return { placeId: p.id, latitude: p.latitude, longitude: p.longitude, since: now, near: !!near };
}

/** 지도에 그릴 힌트 원 (중심을 일부러 비튼다) */
export function hintCircle(h: Hide): LatLng & { radius: number } {
  const angle = ((h.since / 997) % 360) * (Math.PI / 180);
  const off = 60 + ((h.since / 13) % 90); // 60~150m
  return {
    latitude: h.latitude + (Math.sin(angle) * off) / 111_000,
    longitude: h.longitude + (Math.cos(angle) * off) / 88_000,
    radius: CIRCLE_R,
  };
}

/** 이름 반쯤 가리기: 경의선숲길 대흥 구간 → 경○선○길 ○흥 ○간 */
export function maskName(name: string): string {
  let i = 0;
  return [...name].map((ch) => (ch === ' ' || ch === '(' || ch === ')' ? ch : i++ % 2 ? '○' : ch)).join('');
}

/** 지금 힌트: 원은 늘, 이름 힌트는 20분 지나거나 300m 안이면, 온도는 위치가 있을 때 */
export function hintOf(h: Hide, here: LatLng | null, now = Date.now()) {
  const place = PLACES.find((p) => p.id === h.placeId);
  const d = here ? distanceMeters(here, h) : null;
  const nameHint = place && (now - h.since > 20 * 60_000 || (d != null && d < 300)) ? `${place.icon} ${maskName(place.name)}` : null;
  const temp =
    d == null ? null : d < 80 ? '뜨겁다! 코앞이다' : d < 200 ? '따뜻하다' : d < 400 ? '미지근하다' : d < 800 ? '차갑다' : '얼음장이다';
  return { circle: hintCircle(h), nameHint, temp, meters: d };
}

/** 북쪽 기준 방위각(도) */
export function bearingDeg(a: LatLng, b: LatLng): number {
  const r = Math.PI / 180;
  const y = Math.sin((b.longitude - a.longitude) * r) * Math.cos(b.latitude * r);
  const x = Math.cos(a.latitude * r) * Math.sin(b.latitude * r) - Math.sin(a.latitude * r) * Math.cos(b.latitude * r) * Math.cos((b.longitude - a.longitude) * r);
  return ((Math.atan2(y, x) / r) + 360) % 360;
}

/**
 * 찾으러 가기 안내: 방향(도)과 대충 거리.
 * 힌트 단계가 낮을수록 화살표가 일부러 빗나가고(숨을 때마다 정해진 만큼, 흔들리진 않음) 거리도 뭉툭하다.
 * 처음 ±60° · 100m 단위 → 이름 힌트 뜨면 ±30° · 50m → 200m 안 ±10° · 20m → 길 알려줘 0° · 10m
 */
export function guideOf(h: Hide, here: LatLng, now = Date.now()) {
  const d = distanceMeters(here, h);
  const named = now - h.since > 20 * 60_000 || d < 300;
  const lv = h.easy ? 3 : d < 200 ? 2 : named ? 1 : 0;
  const spread = [60, 30, 10, 0][lv];
  const step = [100, 50, 20, 10][lv];
  const skew = (((h.since / 7) % 200) / 100 - 1) * spread; // -spread ~ +spread
  const meters = Math.max(step, Math.round(d / step) * step);
  return { bearing: (bearingDeg(here, h) + skew + 360) % 360, meters, level: lv };
}

export const isFound = (h: Hide, here: LatLng) => distanceMeters(here, h) <= FIND_RADIUS_M;

export const FOUND_LINES = [
  '…찾으러 왔느냐. 걱정한 거 아니다.',
  '늦었다. 그래도 왔으니 봐준다.',
  '흥. 여기 있는 줄 어떻게 알았냐. 수상하다.',
];
