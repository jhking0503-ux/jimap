import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { guideOf, type Hide } from '../character/hideSeek';
import { useTheme } from '../theme';
import type { LatLng } from '../utils/geo';

/**
 * 찾으러 가기: 발자국 화살표 + 대충 거리.
 * 폰 방향(나침반)을 받아 화살표를 돌린다. 나침반이 없으면 북쪽 기준으로 보여 준다.
 */
export function SeekGuide({ hide, here, onAskWay, onClose }: { hide: Hide; here: LatLng | null; onAskWay: () => void; onClose: () => void }) {
  const t = useTheme();
  const heading = useHeading();
  if (!here) {
    return (
      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.stamp }]}>
        <Text style={{ color: t.text, fontWeight: '700' }}>내 위치부터 켜라.</Text>
      </View>
    );
  }
  const g = guideOf(hide, here);
  const rot = (g.bearing - (heading ?? 0) + 360) % 360;
  const fuzzy = ['대충 이쪽', '이쪽 같다', '거의 이쪽', '정확히 이쪽'][g.level];
  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.stamp }]}>
      <View style={[styles.arrow, { transform: [{ rotate: `${rot}deg` }] }]}>
        <Text style={[styles.tip, { color: t.stamp }]}>▲</Text>
        <Text style={styles.paw}>🐾</Text>
        <Text style={[styles.paw, { opacity: 0.6 }]}>🐾</Text>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: t.text, fontSize: 18, fontWeight: '800' }}>{g.meters}m쯤</Text>
        <Text style={{ color: t.sub, fontSize: 12 }}>
          {fuzzy}
          {heading == null ? ' · 위쪽=북' : ''}
        </Text>
        {!hide.easy && (
          <Pressable onPress={onAskWay} accessibilityRole="button" hitSlop={6}>
            <Text style={{ color: t.limeText, fontSize: 12, fontWeight: '700' }}>그냥 길 알려줘 (보상 반)</Text>
          </Pressable>
        )}
      </View>
      <Pressable onPress={onClose} accessibilityLabel="안내 닫기" hitSlop={10}>
        <Text style={{ color: t.sub, fontSize: 18 }}>✕</Text>
      </Pressable>
    </View>
  );
}

/** 폰이 향한 방향(도). 못 받으면 null */
function useHeading(): number | null {
  const [deg, setDeg] = useState<number | null>(null);
  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    let alive = true;
    Location.watchHeadingAsync((h) => {
      const v = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
      // 5도 넘게 바뀔 때만 다시 그림
      setDeg((d) => (d == null || Math.abs(d - v) > 5 ? v : d));
    })
      .then((s) => (alive ? (sub = s) : s.remove()))
      .catch(() => {});
    return () => {
      alive = false;
      sub?.remove();
    };
  }, []);
  return deg;
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  arrow: { width: 52, height: 64, alignItems: 'center', justifyContent: 'flex-start' },
  tip: { fontSize: 18, lineHeight: 20, fontWeight: '900' },
  paw: { fontSize: 16, lineHeight: 20 },
});
