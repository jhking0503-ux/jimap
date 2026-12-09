import { useState } from 'react';
import { Image, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import type { WalkPoint } from '../storage/walkStore';
import { PLACES } from '../places/daeheung';
import { DAEHEUNG_CENTER, type LatLng } from '../utils/geo';
import { useTheme } from '../theme';

/**
 * 가벼운 지도: 지도 부품(네이티브 모듈) 없이 지도 타일 이미지만 깔고, 걸은 길을 그 위에 그린다.
 * - 타일: Esri 회색 캔버스 지도 (키 없음, 테스트용). 정식 지도는 따로 결정
 * - 지금은 이동·확대 없이 현재 위치 중심 고정
 */
const ZOOM = 16;
const TILE = 256;

function project({ latitude, longitude }: LatLng) {
  const n = 2 ** ZOOM;
  const x = ((longitude + 180) / 360) * n;
  const rad = (latitude * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
  return { x: x * TILE, y: y * TILE }; // 월드 픽셀
}

type Props = { segments: WalkPoint[][]; here?: LatLng | null; visited?: Set<string> };

export function TodayMap({ segments, here, visited }: Props) {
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

  const style = t.bg === '#11151F' ? 'World_Dark_Gray_Base' : 'World_Light_Gray_Base';
  const tiles: { key: string; uri: string; left: number; top: number }[] = [];
  if (size.w > 0) {
    const x0 = Math.floor(originX / TILE), x1 = Math.floor((originX + size.w) / TILE);
    const y0 = Math.floor(originY / TILE), y1 = Math.floor((originY + size.h) / TILE);
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        tiles.push({
          key: `${x}-${y}`,
          uri: `https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/${style}/MapServer/tile/${ZOOM}/${y}/${x}`,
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
    <View style={[StyleSheet.absoluteFill, { backgroundColor: t.bg }]} onLayout={onLayout} pointerEvents="none">
      {tiles.map((tl) => (
        <Image key={tl.key} source={{ uri: tl.uri }} style={{ position: 'absolute', left: tl.left, top: tl.top, width: TILE, height: TILE }} />
      ))}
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
      <View style={[styles.me, { left: me.x - 8, top: me.y - 8, borderColor: t.bg, backgroundColor: t.place }]} />
      <Text style={[styles.credit, { color: t.sub }]}>Esri, HERE, Garmin, © OpenStreetMap</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { position: 'absolute', height: 6, borderRadius: 3 },
  place: { position: 'absolute', width: 14, height: 14, borderRadius: 7, borderWidth: 3 },
  me: { position: 'absolute', width: 16, height: 16, borderRadius: 8, borderWidth: 3 },
  credit: { position: 'absolute', left: 16, top: 104, fontSize: 9, opacity: 0.7 },
});
