import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PLACES, type Place } from '../places/daeheung';
import { localDateKey } from '../utils/date';
import { distanceMeters, type LatLng } from '../utils/geo';

const RADIUS_M = 50;
const KEY = 'checkins';

/** 장소별 마지막 방문 날짜. 같은 장소는 하루 한 번만 체크인 (밥도 하루 한 번) */
type Visits = Record<string, string>;

export function useCheckIns(position: LatLng | null, onCheckIn: (p: Place) => void) {
  const [visits, setVisits] = useState<Visits>({});
  const cb = useRef(onCheckIn);
  useEffect(() => {
    cb.current = onCheckIn;
  });

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => raw && setVisits(JSON.parse(raw)));
  }, []);

  const tryCheckIn = useCallback(
    (pos: LatLng) => {
      const today = localDateKey();
      const hit = PLACES.find((p) => visits[p.id] !== today && distanceMeters(p, pos) <= RADIUS_M);
      if (!hit) return;
      const next = { ...visits, [hit.id]: today };
      setVisits(next);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      cb.current(hit);
    },
    [visits],
  );

  useEffect(() => {
    if (position) tryCheckIn(position);
  }, [position, tryCheckIn]);

  const visitedEver = new Set(Object.keys(visits));
  const visitedToday = new Set(Object.entries(visits).filter(([, d]) => d === localDateKey()).map(([id]) => id));
  return { visitedEver, visitedToday, visits };
}
