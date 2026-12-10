import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * 끌어서 옮길 수 있는 상자. 위치는 폰에 저장 (storageKey).
 * 살짝 누르는 건 안의 버튼이 받고, 8px 넘게 움직여야 끌기로 본다.
 * 화면 밖으로 너무 나가면 안쪽으로 되돌린다.
 */
export function Draggable({ storageKey, children }: { storageKey: string; children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const [pos] = useState(() => new Animated.ValueXY({ x: 0, y: 0 }));
  const saved = useRef({ x: 0, y: 0 });
  const limits = useRef({ width, height });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    limits.current = { width, height };
  }, [width, height]);

  useEffect(() => {
    AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (raw) {
          const p = JSON.parse(raw) as { x: number; y: number };
          saved.current = p;
          pos.setValue(p);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, [storageKey, pos]);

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
        Animated.spring(pos, { toValue: { x, y }, useNativeDriver: true, friction: 7 }).start();
        AsyncStorage.setItem(storageKey, JSON.stringify({ x, y })).catch(() => {});
      },
      onPanResponderTerminate: () => pos.setValue(saved.current),
    }),
  );

  return (
    <Animated.View style={{ opacity: ready ? 1 : 0, transform: pos.getTranslateTransform() }} {...pan.panHandlers}>
      {children}
    </Animated.View>
  );
}
