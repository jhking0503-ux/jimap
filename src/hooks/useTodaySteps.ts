import { askOpenSettings } from '../character/permits';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { Pedometer } from 'expo-sensors';
import { startOfToday } from '../utils/date';

type State = { steps: number; available: boolean | null; error: string | null };

/**
 * 오늘 걸음 수.
 * - iOS: 자정부터 지금까지의 기록을 기기에서 읽고, 앱이 켜져 있는 동안 실시간으로 더한다.
 * - Android: 과거 기록 조회가 안 돼서 앱을 켠 뒤 걸음만 센다 (2단계에서 Health Connect로 교체 예정).
 */
export function useTodaySteps(): State {
  const [state, setState] = useState<State>({ steps: 0, available: null, error: null });
  const baseRef = useRef(0);

  useEffect(() => {
    let sub: { remove: () => void } | undefined;
    let cancelled = false;

    (async () => {
      try {
        const available = await Pedometer.isAvailableAsync();
        if (!available) {
          if (!cancelled) setState({ steps: 0, available: false, error: null });
          return;
        }
        const perm = await Pedometer.requestPermissionsAsync();
        if (!perm.granted) {
          if (!cancelled) setState({ steps: 0, available: true, error: '걸음 수 막혀 있다. 설정에서 동작 켜라.' });
          askOpenSettings('motion', true);
          return;
        }
        if (Platform.OS === 'ios') {
          const past = await Pedometer.getStepCountAsync(startOfToday(), new Date());
          baseRef.current = past.steps;
        }
        if (cancelled) return;
        setState({ steps: baseRef.current, available: true, error: null });
        sub = Pedometer.watchStepCount(({ steps }) => {
          setState((s) => ({ ...s, steps: baseRef.current + steps }));
        });
      } catch {
        if (!cancelled) setState((s) => ({ ...s, error: '만보기가 삐졌다. 앱 껐다 켜 봐라.' }));
      }
    })();

    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, []);

  return state;
}
