import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import * as Location from 'expo-location';
import type { LatLng } from '../utils/geo';
import { askOpenSettings } from '../character/permits';

/**
 * 앱이 열려 있는 동안 내 위치를 계속 잡는다 (산책 기록과 별개).
 * 화면이 꺼지거나 앱이 뒤로 가면 멈춰서 배터리를 아낀다. 비용 없음(폰 GPS만 씀).
 */
export function useHere() {
  const [here, setHere] = useState<LatLng | null>(null);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    let alive = true;
    const put = (loc: Location.LocationObject | null) => {
      if (alive && loc) setHere({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
    };
    const start = async () => {
      if (sub) return;
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!alive) return;
      if (!perm.granted) {
        setDenied(true);
        askOpenSettings('location', true);
        return;
      }
      setDenied(false);
      // 바로 점 찍기: 최근 위치 → 없으면 지금 위치
      Location.getLastKnownPositionAsync({ maxAge: 5 * 60_000 }).then(put).catch(() => {});
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).then(put).catch(() => {});
      const s = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 10, timeInterval: 5000 },
        put,
      );
      if (alive) sub = s;
      else s.remove();
    };
    const stop = () => {
      sub?.remove();
      sub = null;
    };
    start().catch(() => {});
    const app = AppState.addEventListener('change', (st) => {
      if (st === 'active') start().catch(() => {});
      else stop();
    });
    return () => {
      alive = false;
      stop();
      app.remove();
    };
  }, []);

  return { here, denied };
}
