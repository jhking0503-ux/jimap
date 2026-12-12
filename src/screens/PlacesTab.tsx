import { kv } from '../storage/kv';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Btn, Line, Section } from '../components/ui';
import { PLACES } from '../places/daeheung';
import { useTheme } from '../theme';
import { DAEHEUNG_CENTER, distanceMeters, type LatLng } from '../utils/geo';

const KIND = { history: '옛 이야기', spot: '명소', shop: '가게' } as const;
const WALK_MPS = 1.25; // 양반 걸음 (뛰지 않음)

/**
 * 내 장소 탭: 도장(가 본 곳), 동네 임장(매물 구경·찜), 임장 코스(찜한 곳 잇기).
 * 구경과 찜은 집에서도 되지만 보상은 실제로 가야만 준다.
 */
export function PlacesTab({ visits, here }: { visits: Record<string, string>; here: LatLng | null }) {
  const t = useTheme();
  const [jjim, setJjim] = useState<string[]>([]);
  useEffect(() => {
    kv.getItem('jjim').then((raw) => raw && setJjim(JSON.parse(raw)));
  }, []);
  const toggle = (id: string) => {
    const next = jjim.includes(id) ? jjim.filter((x) => x !== id) : [...jjim, id];
    setJjim(next);
    kv.setItem('jjim', JSON.stringify(next)).catch(() => {});
  };

  const from = here ?? DAEHEUNG_CENTER;
  const stamped = PLACES.filter((p) => visits[p.id]);
  // 가까운 순 (마포구·여의도 전체라 멀리 있는 건 뒤로)
  const byDist = [...PLACES].sort((a, b) => distanceMeters(from, a) - distanceMeters(from, b));
  // 임장 코스: 지금 위치에서 가까운 순서로 찜한 곳을 잇는다 (간단한 최근접 이웃)
  const course: typeof PLACES = [];
  let cur: LatLng = from;
  let left = PLACES.filter((p) => jjim.includes(p.id));
  let meters = 0;
  while (left.length) {
    const nearest = left.reduce((a, b) => (distanceMeters(cur, a) <= distanceMeters(cur, b) ? a : b));
    meters += distanceMeters(cur, nearest);
    course.push(nearest);
    cur = nearest;
    left = left.filter((p) => p !== nearest);
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Section title="도장" right={<Text style={{ color: t.sub, fontSize: 12 }}>{stamped.length} / {PLACES.length}</Text>}>
        {stamped.length ? (
          stamped.map((p) => <Line key={p.id} left={`● ${p.name}`} right={`마지막 ${visits[p.id].slice(5).replace('-', '/')}`} />)
        ) : (
          <Line left="도장 없음. 가면 찍힘." dim />
        )}
      </Section>

      <Section title="동네 임장" right={<Text style={{ color: t.sub, fontSize: 12 }}>구경은 공짜, 보상은 가야</Text>}>
        {byDist.map((p) => {
          const d = Math.round(distanceMeters(from, p));
          const on = jjim.includes(p.id);
          return (
            <View key={p.id} style={[styles.card, { borderColor: t.border, backgroundColor: t.bg }]}>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ color: t.text, fontSize: 14, fontWeight: '700' }}>{p.name}</Text>
                <Text style={{ color: t.sub, fontSize: 12 }}>
                  {KIND[p.kind]} · 걸어서 {Math.max(1, Math.round(d / WALK_MPS / 60))}분 ({d}m){visits[p.id] ? ' · 도장 있음' : ''}
                </Text>
                <Text style={{ color: t.sub, fontSize: 12 }}>{visits[p.id] ? p.story : '사연은 가 보면 열린다.'}</Text>
              </View>
              <Btn label={on ? '찜 ✓' : '찜'} onPress={() => toggle(p.id)} primary={!on} />
            </View>
          );
        })}
        <View style={[styles.card, styles.fog, { borderColor: t.border }]}>
          <Text style={{ color: t.sub, fontSize: 13, flex: 1 }}>
            안개 낀 매물 더 있음. 사장님 가게는 곧.
          </Text>
        </View>
      </Section>

      <Section title="임장 코스" right={<Text style={{ color: t.sub, fontSize: 12 }}>찜한 곳 잇기</Text>}>
        {course.length ? (
          <>
            {course.map((p, i) => (
              <Line key={p.id} left={`${i + 1}. ${p.name}`} />
            ))}
            <Line left="총 거리 · 양반 걸음" right={`${(meters / 1000).toFixed(1)}km · 약 ${Math.max(1, Math.round(meters / WALK_MPS / 60))}분`} />
            <Text style={{ color: t.sub, fontSize: 12 }}>냥반: 짰으면 나가라. 짜기만 하면 망상.</Text>
          </>
        ) : (
          <Line left="찜한 곳 없음. 찜부터 해라." dim />
        )}
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 12, gap: 12, paddingBottom: 24 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 14, padding: 12 },
  fog: { borderStyle: 'dashed' },
});
