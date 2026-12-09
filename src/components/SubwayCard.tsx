import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Arrival } from '../transit/subway';
import { judge, leaveWithinSeconds, VERDICT_TEXT, walkMeters } from '../transit/runOrNot';
import type { LatLng } from '../utils/geo';

type Props = { arrivals: Arrival[]; here: LatLng | null; loading: boolean; error: string | null; onRefresh: () => void };

const fmt = (s: number) => (s < 60 ? `${s}초` : `${Math.floor(s / 60)}분 ${s % 60}초`);

/** 디자인 확정 전 임시 카드: 기능 확인용 */
export function SubwayCard({ arrivals, here, loading, error, onRefresh }: Props) {
  const meters = here ? walkMeters(here) : null;
  // 방향별로 가장 먼저 오는 열차 하나씩
  const firstByDir = new Map<string, Arrival>();
  for (const a of arrivals) {
    const prev = firstByDir.get(a.updn);
    if (!prev || (a.secondsLeft ?? 1e9) < (prev.secondsLeft ?? 1e9)) firstByDir.set(a.updn, a);
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>대흥역 뛸까 말까</Text>
        <Pressable onPress={onRefresh} disabled={loading}>
          <Text style={styles.refresh}>{loading ? '불러오는 중' : '새로고침'}</Text>
        </Pressable>
      </View>
      {meters != null && <Text style={styles.sub}>역까지 걸어서 약 {Math.round(meters)}m</Text>}
      {error && <Text style={styles.error}>{error}</Text>}
      {[...firstByDir.values()].map((a) => {
        const verdict = a.secondsLeft != null && meters != null ? judge(a.secondsLeft, meters) : null;
        const leave = a.secondsLeft != null && meters != null ? leaveWithinSeconds(a.secondsLeft, meters) : null;
        return (
          <View key={a.updn + a.direction} style={styles.row}>
            <Text style={styles.dir}>{a.direction}</Text>
            <Text style={styles.time}>{a.secondsLeft != null ? `${fmt(a.secondsLeft)} 후` : a.message}</Text>
            {verdict && <Text style={styles.verdict}>{VERDICT_TEXT[verdict]}</Text>}
            {leave != null && leave > 0 && <Text style={styles.sub}>{fmt(leave)} 안에 나가면 여유</Text>}
          </View>
        );
      })}
      {!loading && !error && arrivals.length === 0 && <Text style={styles.sub}>도착 정보가 없어요</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 16, padding: 14, marginTop: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '700', color: '#222' },
  refresh: { fontSize: 13, color: '#FF7A45' },
  row: { marginTop: 10 },
  dir: { fontSize: 13, color: '#666' },
  time: { fontSize: 18, fontWeight: '600', color: '#222' },
  verdict: { fontSize: 14, color: '#222', marginTop: 2 },
  sub: { fontSize: 12, color: '#666', marginTop: 2 },
  error: { fontSize: 13, color: '#D4380D', marginTop: 6 },
});
