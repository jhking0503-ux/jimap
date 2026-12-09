import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LatLng } from '../utils/geo';

export type WalkPoint = LatLng & { t: number };
/** 하루 기록: 경로는 끊긴 구간(segment) 여러 개로 저장해 지도에서 순간이동 선이 생기지 않게 한다 */
export type DayWalk = { date: string; segments: WalkPoint[][]; extraSteps: number };

const key = (date: string) => `walk:${date}`;

export async function loadDay(date: string): Promise<DayWalk> {
  const raw = await AsyncStorage.getItem(key(date));
  if (!raw) return { date, segments: [], extraSteps: 0 };
  try {
    const parsed = JSON.parse(raw) as DayWalk;
    return { date, segments: parsed.segments ?? [], extraSteps: parsed.extraSteps ?? 0 };
  } catch {
    return { date, segments: [], extraSteps: 0 };
  }
}

export async function saveDay(day: DayWalk): Promise<void> {
  await AsyncStorage.setItem(key(day.date), JSON.stringify(day));
}
