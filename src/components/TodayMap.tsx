import { useEffect, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { SHAPES, SHAPE_UNIT } from '../map/daeheungShapes';
import type { Food } from '../places/food';
import type { WalkPoint } from '../storage/walkStore';
import { PLACES } from '../places/daeheung';
import { DAEHEUNG_CENTER, type LatLng } from '../utils/geo';
import { useTheme } from '../theme';

/**
 * 우리만의 그림 지도: 대흥동 길·건물·공원 모양(OSM에서 받아 앱에 내장)을 직접 그린다.
 * 지도 서버·타일 호출이 없어 무료이고 출시 후에도 그대로 쓸 수 있다. 출처 표기는 유지.
 * 밤산책 라임 테마에 맞춰 단순하게: 다크는 남색 동네에 라임 길, 라이트는 종이색 동네.
 * 데이터 범위(대흥역 반경 약 650m) 밖은 빈 바탕으로 보인다.
 * - 한 손가락 드래그로 이동, 두 손가락으로 확대·축소(놓으면 가까운 단계로 맞춤), +/− 버튼, 내 위치 버튼
 */
const MIN_ZOOM = 14;
const MAX_ZOOM = 18;
const TILE = 256;

/** 지도 색. 길 폭은 실제 미터 기준이라 확대하면 같이 굵어진다 (단위: SHAPE_UNIT) */
const PALETTE = {
  dark: { land: '#151A26', building: '#273049', green: '#204232', school: '#2B2741', casing: null, major: '#46526F', minor: '#323B53', foot: '#2E3750' },
  light: { land: '#EEF0E8', building: '#DCDFD3', green: '#D3EAC3', school: '#ECE3F3', casing: '#CDD1C4', major: '#FFFFFF', minor: '#FFFFFF', foot: '#FBFBF7' },
};
const WIDTH = { major: 15, minor: 7.5, foot: 2.6 };
const CENTER16 = project(DAEHEUNG_CENTER, 16);

function project({ latitude, longitude }: LatLng, zoom: number) {
  const n = 2 ** zoom;
  const x = ((longitude + 180) / 360) * n;
  const rad = (latitude * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
  return { x: x * TILE, y: y * TILE }; // 월드 픽셀
}

function unproject(px: number, py: number, zoom: number): LatLng {
  const n = 2 ** zoom * TILE;
  const longitude = (px / n) * 360 - 180;
  const latitude = (Math.atan(Math.sinh(Math.PI * (1 - (2 * py) / n))) * 180) / Math.PI;
  return { latitude, longitude };
}

const clampZoom = (z: number) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));
const touchDist = (e: GestureResponderEvent) => {
  const [a, b] = e.nativeEvent.touches;
  return a && b ? Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY) : 0;
};

type Props = {
  segments: WalkPoint[][];
  here?: LatLng | null;
  visited?: Set<string>;
  farm?: (LatLng & { id: string })[];
  foods?: Food[];
  selectedFood?: string | null;
  onPickFood?: (f: Food) => void;
};

export function TodayMap({ segments, here, visited, farm = [], foods = [], selectedFood, onPickFood }: Props) {
  const t = useTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  const [zoom, setZoom] = useState(16);
  // null이면 내 위치를 따라감. 드래그하면 그 자리에 멈춘다
  const [pinned, setPinned] = useState<LatLng | null>(null);
  const [drag, setDrag] = useState({ dx: 0, dy: 0, scale: 1 });

  const follow = here ?? segments.flat().at(-1) ?? DAEHEUNG_CENTER;
  const center = pinned ?? follow;
  const c = project(center, zoom);
  // 화면 가운데보다 약간 위에 중심 (아래는 기록 카드가 덮음)
  const originX = c.x - size.w / 2 - drag.dx;
  const originY = c.y - size.h * 0.4 - drag.dy;
  const toScreen = (p: LatLng) => {
    const w = project(p, zoom);
    return { x: w.x - originX, y: w.y - originY };
  };

  // 제스처 핸들러가 최신 값을 보도록
  const live = useRef({ center, zoom });
  useEffect(() => {
    live.current = { center, zoom };
  });
  const gesture = useRef({ startDist: 0, pinching: false, scale: 1 });
  // 제스처 핸들러는 터치 때만 ref를 읽는다 (렌더 중에는 안 읽음)
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() =>
    PanResponder.create({
      // 탭은 가게 점이 받게, 움직이거나 두 손가락일 때만 지도가 가져간다
      onMoveShouldSetPanResponder: (e, g) => e.nativeEvent.touches.length === 2 || Math.abs(g.dx) + Math.abs(g.dy) > 6,
      onPanResponderGrant: (e) => {
        gesture.current = { startDist: touchDist(e), pinching: e.nativeEvent.touches.length === 2, scale: 1 };
      },
      onPanResponderMove: (e, g) => {
        if (e.nativeEvent.touches.length === 2) {
          const d = touchDist(e);
          if (!gesture.current.pinching || !gesture.current.startDist) gesture.current = { startDist: d, pinching: true, scale: 1 };
          else {
            gesture.current.scale = d / gesture.current.startDist;
            setDrag({ dx: 0, dy: 0, scale: gesture.current.scale });
          }
        } else if (!gesture.current.pinching) {
          setDrag({ dx: g.dx, dy: g.dy, scale: 1 });
        }
      },
      onPanResponderRelease: (_e, g) => {
        const { center: ctr, zoom: z } = live.current;
        if (gesture.current.pinching) {
          setZoom(clampZoom(Math.round(z + Math.log2(gesture.current.scale || 1))));
        } else {
          const w = project(ctr, z);
          setPinned(unproject(w.x - g.dx, w.y - g.dy, z));
        }
        setDrag({ dx: 0, dy: 0, scale: 1 });
        gesture.current = { startDist: 0, pinching: false, scale: 1 };
      },
      onPanResponderTerminate: () => {
        setDrag({ dx: 0, dy: 0, scale: 1 });
        gesture.current = { startDist: 0, pinching: false, scale: 1 };
      },
    }),
  );

  const dark = t.bg === '#11151F';
  const pal = dark ? PALETTE.dark : PALETTE.light;
  // 그림 지도 위치: 모양 좌표(z16 기준) → 지금 확대 단계의 화면 좌표
  const k = 2 ** (zoom - 16);
  const shapeTransform = `translate(${CENTER16.x * k - originX} ${CENTER16.y * k - originY}) scale(${SHAPE_UNIT * k})`;

  const lines = segments.flatMap((seg, si) =>
    seg.slice(1).map((p, i) => {
      const a = toScreen(seg[i]);
      const b = toScreen(p);
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      return { key: `${si}-${i}`, left: (a.x + b.x) / 2 - len / 2, top: (a.y + b.y) / 2 - 3, len, angle };
    }),
  );
  const me = here ? toScreen(here) : null;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: dark ? PALETTE.dark.land : PALETTE.light.land }]} onLayout={onLayout}>
      <View style={[StyleSheet.absoluteFill, { transform: [{ scale: drag.scale }] }]} {...pan.panHandlers}>
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <G transform={shapeTransform}>
          <Path d={SHAPES.green} fill={pal.green} />
          <Path d={SHAPES.school} fill={pal.school} />
          <Path d={SHAPES.building} fill={pal.building} stroke={pal.building} strokeWidth={1.5} strokeLinejoin="round" />
          {pal.casing && <Path d={SHAPES.major} stroke={pal.casing} strokeWidth={WIDTH.major + 3} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          {pal.casing && <Path d={SHAPES.minor} stroke={pal.casing} strokeWidth={WIDTH.minor + 2.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          <Path d={SHAPES.foot} stroke={pal.foot} strokeWidth={WIDTH.foot} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d={SHAPES.minor} stroke={pal.minor} strokeWidth={WIDTH.minor} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d={SHAPES.major} stroke={pal.major} strokeWidth={WIDTH.major} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </G>
      </Svg>
      {lines.map((l) => (
        <View
          key={l.key}
          style={[styles.line, { backgroundColor: t.lime, left: l.left, top: l.top, width: l.len + 3, transform: [{ rotate: `${l.angle}rad` }] }]}
        />
      ))}
      {PLACES.map((p) => {
        const s = toScreen(p);
        const done = visited?.has(p.id);
        return <View key={p.id} style={[styles.place, { left: s.x - 7, top: s.y - 7, borderColor: t.bg, backgroundColor: done ? t.stamp : t.place }]} />;
      })}
      {foods.map((f) => {
        const s = toScreen(f);
        if (s.x < -10 || s.y < -10 || s.x > size.w + 10 || s.y > size.h + 10) return null;
        const on = f.id === selectedFood;
        const cert = !!f.certs?.length;
        // 먹을 곳: 작은 점. 인증 가게는 도장색, 고르면 크게
        return (
          <Pressable
            key={f.id}
            onPress={() => onPickFood?.(f)}
            hitSlop={10}
            accessibilityLabel={`${f.name} 보기`}
            style={[styles.food, on && styles.foodOn, { left: s.x - (on ? 8 : 5), top: s.y - (on ? 8 : 5), backgroundColor: cert ? t.stamp : t.text, borderColor: t.bg }]}
          />
        );
      })}
      {farm.map((f) => {
        const s = toScreen(f);
        // 파밍 포인트: 작은 반짝이. 밟으면 사라진다
        return <Text key={f.id} pointerEvents="none" style={[styles.farm, { left: s.x - 8, top: s.y - 10, color: t.stamp }]}>✦</Text>;
      })}
      {me && <View pointerEvents="none" style={[styles.me, { left: me.x - 8, top: me.y - 8, borderColor: t.bg, backgroundColor: t.place }]} />}
      </View>
      <Text pointerEvents="none" style={[styles.credit, { color: t.sub }]}>© OpenStreetMap contributors</Text>
      <View style={[styles.controls, { top: size.h * 0.3 }]}>
        <MapBtn label="+" onPress={() => setZoom((z) => clampZoom(z + 1))} hint="확대" />
        <MapBtn label="−" onPress={() => setZoom((z) => clampZoom(z - 1))} hint="축소" />
        <MapBtn label="◎" onPress={() => (setPinned(null), setZoom(16))} hint="내 위치로" active={!pinned} />
      </View>
    </View>
  );
}

function MapBtn({ label, onPress, hint, active }: { label: string; onPress: () => void; hint: string; active?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={hint}
      style={[styles.btn, { backgroundColor: t.card, borderColor: active ? t.lime : t.border }]}
    >
      <Text style={{ color: active ? t.limeText : t.text, fontSize: 20, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  controls: { position: 'absolute', left: 12, gap: 8 },
  btn: { width: 44, height: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  line: { position: 'absolute', height: 6, borderRadius: 3 },
  place: { position: 'absolute', width: 14, height: 14, borderRadius: 7, borderWidth: 3 },
  food: { position: 'absolute', width: 10, height: 10, borderRadius: 5, borderWidth: 2, opacity: 0.85 },
  foodOn: { width: 16, height: 16, borderRadius: 8, opacity: 1 },
  farm: { position: 'absolute', fontSize: 16, fontWeight: '900' },
  me: { position: 'absolute', width: 16, height: 16, borderRadius: 8, borderWidth: 3 },
  credit: { position: 'absolute', left: 16, top: 104, fontSize: 9, opacity: 0.7 },
});
