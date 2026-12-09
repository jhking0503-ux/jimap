import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { fetchArrivals, type Arrival } from '../transit/subway';
import type { LatLng } from '../utils/geo';

/** 화면에 보일 때 1번 + 버튼으로만 새로고침 (자동 반복 호출 안 함: 무료 호출 한도 아끼기) */
export function useDaeheungSubway() {
  const [arrivals, setArrivals] = useState<Arrival[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [here, setHere] = useState<LatLng | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, pos] = await Promise.all([fetchArrivals('대흥'), currentPosition()]);
      setArrivals(list);
      if (pos) setHere(pos);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { arrivals, here, loading, error, refresh };
}

/** 배터리 아끼려고 최근 위치가 있으면 그걸 쓰고, 없을 때만 새로 잡는다 */
async function currentPosition(): Promise<LatLng | null> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (!perm.granted) return null;
  const last = await Location.getLastKnownPositionAsync({ maxAge: 60_000, requiredAccuracy: 100 });
  const loc = last ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
  return { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
}
