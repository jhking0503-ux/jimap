import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import type { Food } from '../places/food';
import type { WalkPoint } from '../storage/walkStore';
import { PLACES } from '../places/daeheung';
import { DAEHEUNG_CENTER, type LatLng } from '../utils/geo';
import { useTheme } from '../theme';

/**
 * 가벼운 지도: 지도 부품(네이티브 모듈) 없이 지도 타일 이미지만 깔고, 걸은 길을 그 위에 그린다.
 * - 타일: 오픈스트리트맵 표준 타일 (무료, 키 없음). 개발·테스트용으로만 쓴다:
 *   OSM 타일 정책상 앱 배포처럼 많이 쓰는 건 금지라, 출시 전 MapLibre + OpenFreeMap으로 바꾼다.
 *   (Esri 회색 지도는 대흥동 확대 단계에서 "Map data not yet available"만 나와서 교체)
 * - 다크 모드는 타일 위에 반투명 남색을 덮어 밤 느낌만 낸다
 * - 지금은 이동·확대 없이 현재 위치 중심 고정
 */
const ZOOM = 16;
const TILE = 256;
// OSM 타일 서버는 앱을 알아볼 수 있는 User-Agent를 요구한다
const TILE_HEADERS = { 'User-Agent': 'jiman-app/0.1 (dev test, Expo)' };

function project({ latitude, longitude }: LatLng) {
  const n = 2 ** ZOOM;
  const x = ((longitude + 180) / 360) * n;
  const rad = (latitude * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
  return { x: x * TILE, y: y * TILE }; // 월드 픽셀
}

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

  const center = here ?? segments.flat().at(-1) ?? DAEHEUNG_CENTER;
  const c = project(center);
  // 화면 가운데보다 약간 위에 중심 (아래는 기록 카드가 덮음)
  const originX = c.x - size.w / 2;
  const originY = c.y - size.h * 0.4;
  const toScreen = (p: LatLng) => {
    const w = project(p);
    return { x: w.x - originX, y: w.y - originY };
  };

  const dark = t.bg === '#11151F';
  const tiles: { key: string; uri: string; left: number; top: number }[] = [];
  if (size.w > 0) {
    const x0 = Math.floor(originX / TILE), x1 = Math.floor((originX + size.w) / TILE);
    const y0 = Math.floor(originY / TILE), y1 = Math.floor((originY + size.h) / TILE);
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        tiles.push({
          key: `${x}-${y}`,
          uri: `https://tile.openstreetmap.org/${ZOOM}/${x}/${y}.png`,
          left: x * TILE - originX,
          top: y * TILE - originY,
        });
  }

  const lines = segments.flatMap((seg, si) =>
    seg.slice(1).map((p, i) => {
      const a = toScreen(seg[i]);
      const b = toScreen(p);
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      return { key: `${si}-${i}`, left: (a.x + b.x) / 2 - len / 2, top: (a.y + b.y) / 2 - 3, len, angle };
    }),
  );
  const me = toScreen(center);

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: t.bg }]} onLayout={onLayout} pointerEvents="box-none">
      {tiles.map((tl) => (
        <Image
          key={tl.key}
          source={{ uri: tl.uri, headers: TILE_HEADERS }}
          style={{ position: 'absolute', left: tl.left, top: tl.top, width: TILE, height: TILE }}
        />
      ))}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: t.bg, opacity: dark ? 0.55 : 0.12 }]} />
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
      <View style={[styles.me, { left: me.x - 8, top: me.y - 8, borderColor: t.bg, backgroundColor: t.place }]} />
      <Text style={[styles.credit, { color: t.sub }]}>© OpenStreetMap contributors</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { position: 'absolute', height: 6, borderRadius: 3 },
  place: { position: 'absolute', width: 14, height: 14, borderRadius: 7, borderWidth: 3 },
  food: { position: 'absolute', width: 10, height: 10, borderRadius: 5, borderWidth: 2, opacity: 0.85 },
  foodOn: { width: 16, height: 16, borderRadius: 8, opacity: 1 },
  farm: { position: 'absolute', fontSize: 16, fontWeight: '900' },
  me: { position: 'absolute', width: 16, height: 16, borderRadius: 8, borderWidth: 3 },
  credit: { position: 'absolute', left: 16, top: 104, fontSize: 9, opacity: 0.7 },
});
