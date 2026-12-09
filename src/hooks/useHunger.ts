import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { clamp, decayed, feed, loadHunger, saveHunger, type HungerState } from '../character/hunger';
import { scheduleNags } from '../character/nag';

/** 걸음 수가 바뀌면 밥을 주고, 앱이 뒤로 갈 때 조르기 알림을 다시 예약한다 */
export function useHunger(todaySteps: number) {
  const [state, setState] = useState<HungerState | null>(null);
  const ref = useRef<HungerState | null>(null);
  useEffect(() => {
    ref.current = state;
  });

  useEffect(() => {
    loadHunger().then(setState);
  }, []);

  useEffect(() => {
    if (!state) return;
    const next = feed(state, todaySteps);
    if (next.fullness !== state.fullness || next.fedSteps !== state.fedSteps) {
      setState(next);
      saveHunger(next).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todaySteps, state === null]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active' && ref.current) scheduleNags(decayed(ref.current)).catch(() => {});
    });
    return () => sub.remove();
  }, []);

  /** 장소 체크인 같은 보너스 밥 (밖에서만 호출됨) */
  const bonus = useCallback((points: number) => {
    setState((prev) => {
      if (!prev) return prev;
      const now = Date.now();
      const next = { ...prev, fullness: clamp(decayed(prev, now) + points), updatedAt: now };
      saveHunger(next).catch(() => {});
      return next;
    });
  }, []);

  return { fullness: state ? Math.round(decayed(state)) : null, bonus };
}
