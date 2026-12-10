import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Reanimated, { runOnJS, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { Image } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { NYANGBAN_FACES } from '../character/faces';
import { SHAPES, SHAPE_UNIT } from '../map/daeheungShapes';
import { CAT_ICON, type Food } from '../places/food';
import type { WalkPoint } from '../storage/walkStore';
import { PLACES } from '../places/daeheung';
import { DONG_LABELS, LABELS } from '../map/labels';
import { DAEHEUNG_CENTER, type LatLng } from '../utils/geo';
import { setThemeMode, useTheme } from '../theme';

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

/**
 * 지도 색. 읽기 쉬운 길찾기 지도 원칙: 바탕은 연하게, 길은 흰 선 + 회색 테두리, 큰길은 굵고 테두리 진하게,
 * 건물은 바탕보다 살짝 진한 면 + 은은한 윤곽, 공원 초록·학교 하늘색. 다크는 같은 구조를 밤색으로.
 * 길 폭은 실제 미터 기준이라 확대하면 같이 굵어진다 (단위: SHAPE_UNIT)
 */
const PALETTE = {
  dark: { land: '#141A29', building: '#1F2741', buildingEdge: '#2E3A5E', green: '#1E4031', greenEdge: '#2C5E47', school: '#1D2B49', casing: '#0A0D15', majorCasing: '#05070C', major: '#B9C4E2', minor: '#7D89A8', foot: '#8C9BC4', label: '#D5DBEA', halo: '#141A29', dong: '#8B95B0' },
  light: { land: '#F1EFEA', building: '#E5E1D8', buildingEdge: '#CFC9BC', green: '#CFE8C0', greenEdge: '#A9D394', school: '#DDE8F4', casing: '#D3CEC4', majorCasing: '#D9BF7A', major: '#FCEFC7', minor: '#FFFFFF', foot: '#A3AE86', label: '#4A4F5C', halo: '#F1EFEA', dong: '#7C8190' },
};
const WIDTH = { major: 16, minor: 8, foot: 2.2 };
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
/** 그림 지도를 화면보다 이만큼 넓게 그려 둔다 (끌 때 가장자리가 비지 않게) */
const MARGIN = 0.25;
/** 한 번에 그리는 가게 딱지 수 (가까운 순). 많으면 끌 때·놓을 때 무겁다 */
const MAX_TILES = 70;
const MAX_BEANS = 140;

type Props = {
  segments: WalkPoint[][];
  here?: LatLng | null;
  visited?: Set<string>;
  farm?: (LatLng & { id: string })[];
  foods?: Food[];
  selectedFood?: string | null;
  onPickFood?: (f: Food) => void;
  /** 지도 빈 곳을 한 번 톡 (가게 카드 닫기 등) */
  onTapEmpty?: () => void;
  /** 가출한 냥반이 숨은 구역 (점선 원) */
  hideCircle?: (LatLng & { radius: number }) | null;
};

type Comp = { s: number; x: number; y: number };

export const TodayMap = memo(function TodayMap({ segments, here, visited, farm = [], foods = [], selectedFood, onPickFood, onTapEmpty, hideCircle }: Props) {
  const t = useTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  const [zoom, setZoom] = useState(16);
  // null이면 내 위치를 따라감. 드래그하면 그 자리에 멈춘다
  const [pinned, setPinned] = useState<LatLng | null>(null);

  /*
   * 끌기·집기는 네이티브(UI) 쪽에서 바깥 판을 옮기고 키우기만 한다 → JS가 바빠도 손가락을 바로 따라감.
   * 손을 떼면 JS가 새 중심·확대 단계로 한 번 다시 그리고, 안쪽 판에 "바깥 판의 역변환"을 걸어
   * 같은 커밋 안에서 화면이 정확히 맞는다 (바깥 판을 되돌리지 않으니 깜빡임이 없다).
   * 바깥: 화면 = s·p + t. 안쪽 보정 comp = 커밋 때 (s, t)의 역.
   */
  const svS = useSharedValue(1);
  const svX = useSharedValue(0);
  const svY = useSharedValue(0);
  const baseS = useSharedValue(1);
  const baseX = useSharedValue(0);
  const baseY = useSharedValue(0);
  const active = useSharedValue(0);
  const zsv = useSharedValue(16);
  useEffect(() => {
    zsv.value = zoom;
  }, [zoom, zsv]);
  const [comp, setComp] = useState<Comp>({ s: 1, x: 0, y: 0 });
  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: svX.value }, { translateY: svY.value }, { scale: svS.value }],
  }));

  const follow = here ?? segments.flat().at(-1) ?? DAEHEUNG_CENTER;
  const center = pinned ?? follow;
  const c = project(center, zoom);
  // 화면 가운데보다 약간 위에 중심 (아래는 기록 카드가 덮음)
  const originX = c.x - size.w / 2;
  const originY = c.y - size.h * 0.4;
  const toScreen = (p: LatLng) => {
    const w = project(p, zoom);
    return { x: w.x - originX, y: w.y - originY };
  };

  // 제스처 끝·탭은 터치 때만 최신 값을 읽는다
  const live = useRef({ center, zoom, originX, originY, size });
  useEffect(() => {
    live.current = { center, zoom, originX, originY, size };
  });
  const handlers = useRef({ onPickFood, onTapEmpty, foods, selectedFood });
  useEffect(() => {
    handlers.current = { onPickFood, onTapEmpty, foods, selectedFood };
  });

  // eslint-disable-next-line react-hooks/refs
  const [js] = useState(() => ({
    /** 손 뗌: 지금 보이는 모습(그린 내용 기준 r배 + d 이동)을 새 중심·확대로 확정 */
    commit(r: number, dx: number, dy: number, s: number, x: number, y: number) {
      const { zoom: z, originX: ox, originY: oy, size: sz } = live.current;
      const ax = sz.w / 2;
      const ay = sz.h * 0.4;
      // 화면 기준점(가운데 약간 위)에 지금 보이는 월드 좌표
      const wx = (ax - dx) / r + ox;
      const wy = (ay - dy) / r + oy;
      const nz = clampZoom(Math.round(z + Math.log2(r)));
      const ctr = unproject(wx, wy, z);
      live.current = { ...live.current, center: ctr, zoom: nz, originX: project(ctr, nz).x - ax, originY: project(ctr, nz).y - ay };
      setPinned(ctr);
      setZoom(nz);
      setComp({ s, x, y });
    },
    /** 한 번 톡: 가게 딱지면 고르고, 빈 곳이면 카드 닫기 */
    tap(px: number, py: number) {
      const { zoom: z, originX: ox, originY: oy } = live.current;
      const { foods: fs, onPickFood: pick, onTapEmpty: empty, selectedFood: sel } = handlers.current;
      let best: Food | null = null;
      let bestD = z >= 17 ? 24 : 16;
      for (const f of fs) {
        if (z < 16 && f.id !== sel && !f.certs?.length) continue;
        const w = project(f, z);
        const d = Math.hypot(w.x - ox - px, w.y - oy - py);
        if (d < bestD) {
          bestD = d;
          best = f;
        }
      }
      if (best && pick) pick(best);
      else empty?.();
    },
    /** 두 번 톡: 누른 자리를 기준으로 한 단계 확대 */
    doubleTap(px: number, py: number) {
      const { center: ctr, zoom: z, originX: ox, originY: oy } = live.current;
      if (z >= MAX_ZOOM) return;
      const w = project(ctr, z);
      const tx = ox + px;
      const ty = oy + py;
      // 누른 점이 손가락 밑에 그대로 있도록 중심을 그 쪽으로 반만큼 당긴다
      setPinned(unproject(tx + (w.x - tx) / 2, ty + (w.y - ty) / 2, z));
      setZoom(z + 1);
    },
  }));

  const gesture = useMemo(() => {
    const begin = () => {
      'worklet';
      active.value += 1;
    };
    const end = () => {
      'worklet';
      active.value = Math.max(0, active.value - 1);
      if (active.value > 0) return;
      const r = svS.value / baseS.value;
      const dx = svX.value - r * baseX.value;
      const dy = svY.value - r * baseY.value;
      baseS.value = svS.value;
      baseX.value = svX.value;
      baseY.value = svY.value;
      runOnJS(js.commit)(r, dx, dy, svS.value, svX.value, svY.value);
    };
    const pan = Gesture.Pan()
      .minDistance(4)
      .maxPointers(2)
      .onStart(begin)
      .onChange((e) => {
        'worklet';
        svX.set(svX.get() + e.changeX);
        svY.set(svY.get() + e.changeY);
      })
      .onEnd(end);
    const pinch = Gesture.Pinch()
      .onStart(begin)
      .onChange((e) => {
        'worklet';
        // 두 손가락 가운데를 고정한 채 키우기
        const k = e.scaleChange;
        const lo = 2 ** (MIN_ZOOM - 0.45 - zsv.value) * baseS.value;
        const hi = 2 ** (MAX_ZOOM + 0.45 - zsv.value) * baseS.value;
        const ns = Math.max(lo, Math.min(hi, svS.value * k));
        const kk = ns / svS.value;
        svX.set(e.focalX - kk * (e.focalX - svX.get()));
        svY.set(e.focalY - kk * (e.focalY - svY.get()));
        svS.set(ns);
      })
      .onEnd(end);
    const single = Gesture.Tap()
      .runOnJS(true)
      .maxDistance(8)
      .onEnd((e, ok) => {
        if (ok) js.tap(e.x, e.y);
      });
    const double = Gesture.Tap()
      .runOnJS(true)
      .numberOfTaps(2)
      .maxDistance(20)
      .onEnd((e, ok) => {
        if (ok) js.doubleTap(e.x, e.y);
      });
    return Gesture.Race(Gesture.Simultaneous(pan, pinch), Gesture.Exclusive(double, single));
    // 공유 값·js는 바뀌지 않는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dark = t.bg === '#11151F';
  const pal = dark ? PALETTE.dark : PALETTE.light;
  // 그림 지도 위치: 모양 좌표(z16 기준) → 지금 확대 단계의 화면 좌표
  const k = 2 ** (zoom - 16);
  const lime = t.lime;

  // 동네 그림(길·건물)·걸은 길은 위치·확대·테마·기록이 바뀔 때만 다시 만든다. 화면보다 MARGIN만큼 넓게
  const mw = size.w * MARGIN;
  const mh = size.h * MARGIN;
  const walkD = segments
    .map((seg) =>
      seg
        .map((p, i) => {
          const w = project(p, zoom);
          return `${i ? 'L' : 'M'}${(w.x - originX + mw).toFixed(1)} ${(w.y - originY + mh).toFixed(1)}`;
        })
        .join(''),
    )
    .join('');
  const svgTransform = `translate(${CENTER16.x * k - originX + mw} ${CENTER16.y * k - originY + mh}) scale(${SHAPE_UNIT * k})`;
  const svgLayer = useMemo(
    () => (
      <Svg style={{ position: 'absolute', left: -mw, top: -mh, width: size.w + mw * 2, height: size.h + mh * 2 }} pointerEvents="none">
        <G transform={svgTransform}>
          <Path d={SHAPES.green} fill={pal.green} />
          <Path d={SHAPES.school} fill={pal.school} />
          <Path d={SHAPES.green} fill="none" stroke={pal.greenEdge} strokeWidth={1} />
          <Path d={SHAPES.building} fill={pal.building} stroke={pal.buildingEdge} strokeWidth={0.9} strokeLinejoin="miter" />
          <Path d={SHAPES.major} stroke={pal.majorCasing} strokeWidth={WIDTH.major + 4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d={SHAPES.minor} stroke={pal.casing} strokeWidth={WIDTH.minor + 2.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d={SHAPES.foot} stroke={pal.foot} strokeWidth={WIDTH.foot} strokeDasharray="0.1 6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d={SHAPES.minor} stroke={pal.minor} strokeWidth={WIDTH.minor} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d={SHAPES.major} stroke={pal.major} strokeWidth={WIDTH.major} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </G>
        {walkD ? <Path d={walkD} stroke={lime} strokeWidth={6} strokeOpacity={0.9} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
      </Svg>
    ),
    [svgTransform, pal, walkD, lime, mw, mh, size.w, size.h],
  );

  // 가게 딱지: 화면(+여유) 안, 화면 가운데에서 가까운 순으로 개수 제한
  const shownFoods = useMemo(() => {
    const big = zoom >= 17;
    const list: { f: Food; x: number; y: number; d: number }[] = [];
    for (const f of foods) {
      const on = f.id === selectedFood;
      // 멀리 볼 땐(z15 이하) 고른 집·인증 집만
      if (zoom < 16 && !on && !f.certs?.length) continue;
      const w = project(f, zoom);
      const x = w.x - originX;
      const y = w.y - originY;
      if (x < -mw || y < -mh || x > size.w + mw || y > size.h + mh) continue;
      list.push({ f, x, y, d: on ? -1 : Math.hypot(x - size.w / 2, y - size.h * 0.4) });
    }
    list.sort((a, b) => a.d - b.d);
    return list.slice(0, big ? MAX_TILES : MAX_BEANS);
  }, [foods, selectedFood, zoom, originX, originY, size.w, size.h, mw, mh]);

  const me = here ? toScreen(here) : null;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: dark ? PALETTE.dark.land : PALETTE.light.land }]} onLayout={onLayout}>
      <GestureDetector gesture={gesture}>
      <View style={StyleSheet.absoluteFill} collapsable={false}>
      <Reanimated.View style={[StyleSheet.absoluteFill, styles.origin, outerStyle]}>
      <View style={[StyleSheet.absoluteFill, styles.origin, { transform: [{ translateX: -comp.x / comp.s }, { translateY: -comp.y / comp.s }, { scale: 1 / comp.s }] }]}>
      {svgLayer}
      {zoom <= 16 &&
        DONG_LABELS.map((d) => {
          const p = toScreen(d);
          if (p.x < -60 || p.y < -20 || p.x > size.w + 60 || p.y > size.h + 20) return null;
          return (
            <Text key={d.name} pointerEvents="none" style={[styles.dong, { left: p.x - 50, top: p.y - 12, color: pal.dong, textShadowColor: pal.halo }]}>
              {d.name}
            </Text>
          );
        })}
      {LABELS.map((l) => {
        if (l.tier > zoom - 14) return null; // z15: tier1, z16: tier2까지, z17+: 전부
        const p = toScreen(l);
        if (p.x < -60 || p.y < -20 || p.x > size.w + 60 || p.y > size.h + 20) return null;
        const color = l.kind === 'school' ? (dark ? '#8DB4E8' : '#3F6FB0') : l.kind === 'park' ? (dark ? '#7CC59A' : '#3E8A5A') : pal.label;
        return (
          <Text key={l.name} pointerEvents="none" numberOfLines={2} style={[styles.label, { left: p.x - 45, top: p.y - 8, color, textShadowColor: pal.halo }]}>
            {l.name}
          </Text>
        );
      })}
      {hideCircle &&
        (() => {
          // 미터 → 화면 픽셀
          const c0 = toScreen(hideCircle);
          const mPerPx = (156543.03 * Math.cos((hideCircle.latitude * Math.PI) / 180)) / 2 ** zoom;
          const r = hideCircle.radius / mPerPx;
          return (
            <View
              pointerEvents="none"
              style={[styles.hideCircle, { left: c0.x - r, top: c0.y - r, width: r * 2, height: r * 2, borderRadius: r, borderColor: t.stamp, backgroundColor: dark ? 'rgba(255,181,71,0.08)' : 'rgba(184,110,0,0.07)' }]}
            >
              <Text style={[styles.hideMark, { color: t.stamp }]}>?</Text>
            </View>
          );
        })()}
      {PLACES.map((p) => {
        const s = toScreen(p);
        const done = visited?.has(p.id);
        // 장소: 동글한 딱지 + 그림. 가 본 곳은 도장색 테두리와 ✓
        return (
          <View key={p.id} pointerEvents="none" style={[styles.tile, styles.placeTile, { left: s.x - 15, top: s.y - 15, backgroundColor: t.card, borderColor: done ? t.stamp : t.place }]}>
            <Text style={styles.placeIcon}>{p.icon}</Text>
            {done && <Text style={[styles.check, { backgroundColor: t.stamp, color: t.bg }]}>✓</Text>}
          </View>
        );
      })}
      {shownFoods.map(({ f, x, y }) => {
        const on = f.id === selectedFood;
        const cert = !!f.certs?.length;
        // 먹을 곳: 가까이 보면 업종 그림 딱지, 멀리 보면 작은 콩. 인증 가게는 도장색 테두리. 탭은 지도가 받아 가까운 딱지를 고른다
        const big = on || zoom >= 17;
        const r = on ? 15 : big ? 11 : 4;
        return (
          <View
            key={f.id}
            pointerEvents="none"
            style={[
              big ? styles.tile : styles.bean,
              { left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, borderColor: cert ? t.stamp : big ? t.border : t.bg, backgroundColor: big ? t.card : cert ? t.stamp : t.sub },
              on && { borderColor: t.lime, zIndex: 2 },
            ]}
          >
            {big && <Text style={{ fontSize: on ? 17 : 12 }}>{CAT_ICON[f.cat]}</Text>}
          </View>
        );
      })}
      {farm.map((f) => {
        const s = toScreen(f);
        // 파밍 포인트: 작은 반짝이. 밟으면 사라진다
        return <Text key={f.id} pointerEvents="none" style={[styles.farm, { left: s.x - 9, top: s.y - 11 }]}>✨</Text>;
      })}
      {me && (
        // 나: 작은 냥반 얼굴 + 라임 테두리
        <View pointerEvents="none" style={[styles.me, { left: me.x - 17, top: me.y - 17, borderColor: t.lime, backgroundColor: t.card }]}>
          <Image source={{ uri: NYANGBAN_FACES.base }} style={{ width: 26, height: 26 }} />
        </View>
      )}
      </View>
      </Reanimated.View>
      </View>
      </GestureDetector>
      <Text pointerEvents="none" style={[styles.credit, { color: t.sub }]}>© OpenStreetMap contributors</Text>
      <ScaleBar zoom={zoom} lat={center.latitude} color={t.sub} top={size.h * 0.3 - 30} />
      <View style={[styles.controls, { top: size.h * 0.3 }]}>
        <MapBtn label="+" onPress={() => setZoom((z) => clampZoom(z + 1))} hint="확대" />
        <MapBtn label="−" onPress={() => setZoom((z) => clampZoom(z - 1))} hint="축소" />
        <MapBtn label="◎" onPress={() => (setPinned(null), setZoom(16))} hint="내 위치로" active={!pinned} />
        <MapBtn label={dark ? '☀' : '☾'} onPress={() => setThemeMode(dark ? 'light' : 'dark')} hint={dark ? '라이트 모드' : '다크 모드'} />
      </View>
    </View>
  );
});

/** 축척: 60~120px 사이에 들어가는 50·100·200·500m 막대 */
function ScaleBar({ zoom, lat, color, top }: { zoom: number; lat: number; color: string; top: number }) {
  const mPerPx = (156543.03 * Math.cos((lat * Math.PI) / 180)) / 2 ** zoom;
  const meters = [50, 100, 200, 500, 1000].find((m) => m / mPerPx >= 60) ?? 1000;
  const px = meters / mPerPx;
  return (
    <View pointerEvents="none" style={[styles.scale, { top }]}>
      <Text style={{ color, fontSize: 10, fontWeight: '600' }}>{meters >= 1000 ? `${meters / 1000}km` : `${meters}m`}</Text>
      <View style={{ width: px, height: 5, borderColor: color, borderLeftWidth: 1.5, borderRightWidth: 1.5, borderBottomWidth: 1.5 }} />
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
  origin: { transformOrigin: 'left top' },
  tile: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  placeTile: { width: 30, height: 30, borderRadius: 11, borderWidth: 2.5 },
  placeIcon: { fontSize: 15 },
  check: { position: 'absolute', right: -5, top: -5, fontSize: 9, fontWeight: '900', width: 14, height: 14, borderRadius: 7, overflow: 'hidden', textAlign: 'center', lineHeight: 14 },
  bean: { position: 'absolute', borderWidth: 1.5, opacity: 0.9 },
  farm: { position: 'absolute', fontSize: 16 },
  me: { position: 'absolute', width: 34, height: 34, borderRadius: 17, borderWidth: 3, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  label: { position: 'absolute', width: 90, fontSize: 10, fontWeight: '600', textAlign: 'center', textShadowRadius: 3, textShadowOffset: { width: 0, height: 0 } },
  dong: { position: 'absolute', width: 100, fontSize: 17, fontWeight: '800', textAlign: 'center', letterSpacing: 2, textShadowRadius: 4, textShadowOffset: { width: 0, height: 0 } },
  scale: { position: 'absolute', left: 12, gap: 1 },
  hideCircle: { position: 'absolute', borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  hideMark: { fontSize: 28, fontWeight: '900', opacity: 0.6 },
  credit: { position: 'absolute', left: 16, top: 104, fontSize: 9, opacity: 0.7 },
});
