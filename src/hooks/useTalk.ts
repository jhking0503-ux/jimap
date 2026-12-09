import { useEffect, useRef, useState } from 'react';
import type { Mood } from '../character/faces';
import { loadUsed, say, topKey, type Ctx } from '../character/say';

/**
 * 냥반이 지금 할 말. 상황(가장 우선인 대사 묶음)이 바뀔 때만 먼저 말을 걸고,
 * 혼자 깐족(idle)과 누르기(tap)는 그때그때 새 문장을 고른다. 이벤트(간식 주움 등)는 바로 끼어든다.
 */
export function useTalk(ctx: Ctx, event: { text: string; at: number } | null) {
  const ref = useRef(ctx);
  useEffect(() => {
    ref.current = ctx;
  });
  const [ready, setReady] = useState(false);
  const [cur, setCur] = useState<{ mood: Mood; line: string; id: number }>({ mood: 'base', line: '', id: 0 });
  const key = topKey(ctx);

  useEffect(() => {
    loadUsed().finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    const r = say(ref.current, undefined, true);
    setCur((c) => ({ mood: r.mood, line: r.line, id: c.id + 1 }));
  }, [key, ready]);

  useEffect(() => {
    if (event) setCur((c) => ({ mood: 'early', line: event.text, id: c.id + 1 }));
  }, [event]);

  return {
    ...cur,
    idle: () => say(ref.current).line,
    tap: () => say(ref.current, 'tap').line,
  };
}
