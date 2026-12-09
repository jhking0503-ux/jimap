import { distanceMeters, type LatLng } from '../utils/geo';

/** 대흥역(6호선) 대략 위치. 출구별 좌표는 나중에 다듬기 */
export const DAEHEUNG_STATION: LatLng = { latitude: 37.5477, longitude: 126.9421 };

const DETOUR = 1.3; // 직선거리 대비 실제 걷는 길 보정
const WALK_MPS = 1.25; // 보통 걸음
const BRISK_MPS = 1.6; // 빠른 걸음
const RUN_MPS = 2.6; // 가볍게 뛰기
const STATION_SEC = 90; // 개찰구 지나 승강장까지

export type Verdict = 'relaxed' | 'brisk' | 'run' | 'next';

export const VERDICT_TEXT: Record<Verdict, string> = {
  relaxed: '여유 있다냥. 천천히 걸어',
  brisk: '조금 빨리 걸으면 된다냥',
  run: '뛰어야 탄다냥… 뛸 바엔 다음 거 타',
  next: '이건 놓쳤다냥. 다음 차 타',
};

export function walkMeters(from: LatLng, to: LatLng = DAEHEUNG_STATION): number {
  return distanceMeters(from, to) * DETOUR;
}

export function judge(secondsLeft: number, meters: number): Verdict {
  const need = (mps: number) => meters / mps + STATION_SEC;
  if (secondsLeft >= need(WALK_MPS) + 60) return 'relaxed';
  if (secondsLeft >= need(BRISK_MPS)) return 'brisk';
  if (secondsLeft >= need(RUN_MPS)) return 'run';
  return 'next';
}

/** 지금 출발해서 여유 있게 걸으려면 몇 초 안에 나가야 하는지 (음수면 이미 늦음) */
export function leaveWithinSeconds(secondsLeft: number, meters: number): number {
  return Math.floor(secondsLeft - (meters / WALK_MPS + STATION_SEC + 60));
}
