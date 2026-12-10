import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, useWindowDimensions } from 'react-native';
import { kv } from '../storage/kv';

/**
 * 끌어서 옮길 수 있는 상자. 위치는 폰에 저장 (storageKey).
 * 살짝 누르는 건 안의 버튼이 받고, 8px 넘게 움직여야 끌기로 본다.
 * 화면 밖으로 너무 나가면 안쪽으로 되돌린다.
 */
export type ScreenPos = { x: number; y: number; w: number; h: number };

export function Draggable({ storageKey, children }: { storageKey: string; children: ReactNode | ((pos: ScreenPos | null) => ReactNode) }) {
  type Measurable = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };
  const box = useRef<Measurable | null>(null);
  const [screen, setScreen] = useState<ScreenPos | null>(null);
  // 화면 어디에 있는지 (말풍선 방향 정하는 데 씀)
  const measure = useCallback(() => box.current?.measureInWindow((x, y, w, h) => setScreen({ x, y, w, h })), []);
  const { width, height } = useWindowDimensions();
  const [pos] = useState(() => new Animated.ValueXY({ x: 0, y: 0 }));
  const saved = useRef({ x: 0, y: 0 });
  const limits = useRef({ width, height });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    limits.current = { width, height };
  }, [width, height]);

  useEffect(() => {
    kv.getItem(storageKey)
      .then((raw) => {
        if (raw) {
          const p = JSON.parse(raw) as { x: number; y: number };
          saved.current = p;
          pos.setValue(p);
        }
      })
      .catch(() => {})
      .finally(() => {
        setReady(true);
        setTimeout(() => measure(), 50);
      });
  }, [storageKey, pos, measure]);

  // 터치 때만 ref를 읽는다
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) + Math.abs(g.dy) > 8,
      onPanResponderMove: (_e, g) => pos.setValue({ x: saved.current.x + g.dx, y: saved.current.y + g.dy }),
      onPanResponderRelease: (_e, g) => {
        const { width: w, height: h } = limits.current;
        // 기본 자리(오른쪽 아래)에서 왼쪽 끝·위쪽 끝까지만
        const x = Math.max(-(w - 90), Math.min(10, saved.current.x + g.dx));
        const y = Math.max(-(h - 300), Math.min(40, saved.current.y + g.dy));
        saved.current = { x, y };
        Animated.spring(pos, { toValue: { x, y }, useNativeDriver: true, friction: 7 }).start(() => measure());
        kv.setItem(storageKey, JSON.stringify({ x, y })).catch(() => {});
      },
      onPanResponderTerminate: () => pos.setValue(saved.current),
    }),
  );

  return (
    <Animated.View ref={box as never} onLayout={() => measure()} style={{ opacity: ready ? 1 : 0, transform: pos.getTranslateTransform() }} {...pan.panHandlers}>
      {typeof children === 'function' ? children(screen) : children}
    </Animated.View>
  );
}
