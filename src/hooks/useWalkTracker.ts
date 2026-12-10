import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { askOpenSettings } from '../character/permits';
import { loadDay, saveDay, type DayWalk, type WalkPoint } from '../storage/walkStore';
import { localDateKey } from '../utils/date';
import { distanceMeters } from '../utils/geo';

/** GPS 튐 방지: 정확도가 이보다 나쁘거나, 사람이 걸을 수 없는 속도로 움직인 점은 버린다 */
const MAX_ACCURACY_M = 35;
const MAX_SPEED_MPS = 7; // 약 25km/h, 뛰기까지 허용

export function useWalkTracker() {
  const [day, setDay] = useState<DayWalk>(() => ({ date: localDateKey(), segments: [], extraSteps: 0 }));
  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const subRef = useRef<Location.LocationSubscription | null>(null);
  const dayRef = useRef(day);
  useEffect(() => {
    dayRef.current = day;
  });

  useEffect(() => {
    loadDay(localDateKey()).then(setDay);
    return () => subRef.current?.remove();
  }, []);

  const addPoint = useCallback((p: WalkPoint) => {
    setDay((prev) => {
      // 자정이 지나면 새 날로 시작
      const today = localDateKey(new Date(p.t));
      const base = prev.date === today ? prev : { date: today, segments: [[]], extraSteps: 0 };
      const segments = base.segments.length ? [...base.segments] : [[]];
      const current = segments[segments.length - 1];
      const last = current[current.length - 1];
      if (last) {
        const dt = (p.t - last.t) / 1000;
        if (dt > 0 && distanceMeters(last, p) / dt > MAX_SPEED_MPS) return prev;
      }
      segments[segments.length - 1] = [...current, p];
      const next = { ...base, segments };
      saveDay(next).catch(() => {});
      return next;
    });
  }, []);

  const start = useCallback(async () => {
    setError(null);
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) {
      setError('위치 막혀 있으면 길 못 그린다. 설정에서 켜라.');
      askOpenSettings('location');
      return;
    }
    // 새 구간 시작
    setDay((prev) => ({ ...prev, segments: [...prev.segments, []] }));
    subRef.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 8, timeInterval: 3000 },
      (loc) => {
        const acc = loc.coords.accuracy ?? 999;
        if (acc > MAX_ACCURACY_M) return;
        addPoint({ latitude: loc.coords.latitude, longitude: loc.coords.longitude, t: loc.timestamp });
      },
    );
    setTracking(true);
  }, [addPoint]);

  const stop = useCallback(() => {
    subRef.current?.remove();
    subRef.current = null;
    setTracking(false);
    // 빈 구간 정리 후 저장
    const cleaned = { ...dayRef.current, segments: dayRef.current.segments.filter((s) => s.length > 1) };
    setDay(cleaned);
    saveDay(cleaned).catch(() => {});
  }, []);

  return { day, tracking, error, start, stop };
}
