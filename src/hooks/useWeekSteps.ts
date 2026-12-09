import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pedometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { localDateKey } from '../utils/date';

export type DaySteps = { date: string; label: string; steps: number };
const DOW = ['일', '월', '화', '수', '목', '금', '토'];

/**
 * 지난 7일 걸음. iOS는 기기 기록(최대 7일)을 읽고, Android는 앱이 날마다 저장해 둔 값을 쓴다.
 * 오늘 값은 매번 저장해 둔다 (무료, 폰 안).
 */
export function useWeekSteps(today: number): DaySteps[] {
  const [days, setDays] = useState<DaySteps[]>([]);

  useEffect(() => {
    if (today > 0) AsyncStorage.setItem(`steps:${localDateKey()}`, String(today)).catch(() => {});
  }, [today]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const out: DaySteps[] = [];
      for (let i = 6; i >= 1; i--) {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - i);
        const end = new Date(start);
        end.setDate(end.getDate() + 1);
        const date = localDateKey(start);
        let steps = Number((await AsyncStorage.getItem(`steps:${date}`)) ?? 0);
        if (Platform.OS === 'ios') {
          try {
            steps = (await Pedometer.getStepCountAsync(start, end)).steps;
          } catch {}
        }
        out.push({ date, label: DOW[start.getDay()], steps });
      }
      if (!cancelled) setDays(out);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return [...days, { date: localDateKey(), label: '오늘', steps: today }];
}
