import AsyncStorage from '@react-native-async-storage/async-storage';
import { localDateKey } from '../utils/date';

/**
 * 냥반 배부름 (0 = 텅 빔, 100 = 배부름).
 * - 시간이 지나면 줄어든다: 시간당 4 (가득 찬 뒤 약 하루면 바닥)
 * - 밥은 밖에서만: 오늘 걸음이 늘어난 만큼만 찬다 (1,000보 = +20)
 */
export const DECAY_PER_HOUR = 4;
const STEPS_PER_POINT = 50;
const KEY = 'nyangban:hunger';

export type HungerState = { fullness: number; updatedAt: number; date: string; fedSteps: number };

export const clamp = (n: number) => Math.max(0, Math.min(100, n));

export function decayed(s: HungerState, now = Date.now()): number {
  return clamp(s.fullness - ((now - s.updatedAt) / 3_600_000) * DECAY_PER_HOUR);
}

/** 오늘 걸음 수를 반영해 새 상태를 만든다 */
export function feed(s: HungerState, todaySteps: number, now = Date.now()): HungerState {
  const date = localDateKey(new Date(now));
  const fedSteps = s.date === date ? s.fedSteps : 0;
  const gained = Math.max(0, todaySteps - fedSteps) / STEPS_PER_POINT;
  return { fullness: clamp(decayed(s, now) + gained), updatedAt: now, date, fedSteps: Math.max(fedSteps, todaySteps) };
}

/** 지금 배부름에서 target 아래로 떨어질 때까지 남은 밀리초 */
export function msUntil(fullness: number, target: number): number {
  return fullness <= target ? 0 : ((fullness - target) / DECAY_PER_HOUR) * 3_600_000;
}

export async function loadHunger(): Promise<HungerState> {
  const raw = await AsyncStorage.getItem(KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as HungerState;
    } catch {}
  }
  return { fullness: 60, updatedAt: Date.now(), date: localDateKey(), fedSteps: 0 };
}

export async function saveHunger(s: HungerState) {
  await AsyncStorage.setItem(KEY, JSON.stringify(s));
}
