import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Arrival } from '../transit/subway';
import { judge, leaveWithinSeconds, VERDICT_TEXT, walkMeters } from '../transit/runOrNot';
import type { LatLng } from '../utils/geo';
import { useTheme } from '../theme';

type Props = { arrivals: Arrival[]; here: LatLng | null; loading: boolean; error: string | null; onRefresh: () => void };

const fmt = (s: number) => (s < 60 ? `${s}초` : `${Math.floor(s / 60)}분 ${s % 60}초`);

/** 디자인 확정 전 임시 카드: 기능 확인용 */
export function SubwayCard({ arrivals, here, loading, error, onRefresh }: Props) {
  const t = useTheme();
  const hour = new Date().getHours();
  const offHours = hour >= 1 && hour < 5;
  const meters = here ? walkMeters(here) : null;
  // 방향별로 가장 먼저 오는 열차 하나씩
  const firstByDir = new Map<string, Arrival>();
  for (const a of arrivals) {
    const prev = firstByDir.get(a.updn);
    if (!prev || (a.secondsLeft ?? 1e9) < (prev.secondsLeft ?? 1e9)) firstByDir.set(a.updn, a);
  }

  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: t.text }]}>대흥역 뛸까 말까</Text>
        <Pressable onPress={onRefresh} disabled={loading}>
          <Text style={[styles.refresh, { color: t.limeText }]}>{loading ? '불러오는 중' : '새로고침'}</Text>
        </Pressable>
      </View>
      {meters != null && <Text style={[styles.sub, { color: t.sub }]}>역까지 걸어서 약 {Math.round(meters)}m</Text>}
      {error && <Text style={[styles.error, { color: t.error }]}>{error}</Text>}
      {[...firstByDir.values()].map((a) => {
        const verdict = a.secondsLeft != null && meters != null ? judge(a.secondsLeft, meters) : null;
        const leave = a.secondsLeft != null && meters != null ? leaveWithinSeconds(a.secondsLeft, meters) : null;
        return (
          <View key={a.updn + a.direction} style={styles.row}>
            <Text style={[styles.dir, { color: t.sub }]}>{a.direction}</Text>
            <Text style={[styles.time, { color: t.text }]}>{a.secondsLeft != null ? `${fmt(a.secondsLeft)} 후` : a.message}</Text>
            {verdict && <Text style={[styles.verdict, { color: t.limeText }]}>{VERDICT_TEXT[verdict]}</Text>}
            {leave != null && leave > 0 && <Text style={[styles.sub, { color: t.sub }]}>{fmt(leave)} 안에 나가면 여유</Text>}
          </View>
        );
      })}
      {!loading && !error && arrivals.length === 0 && <Text style={[styles.sub, { color: t.sub }]}>{offHours ? '막차 끝났다냥. 내일 보자' : '도착 정보가 없어요'}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 14, marginTop: 10, borderWidth: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '700' },
  refresh: { fontSize: 13 },
  row: { marginTop: 10 },
  dir: { fontSize: 13 },
  time: { fontSize: 18, fontWeight: '600' },
  verdict: { fontSize: 14, marginTop: 2 },
  sub: { fontSize: 12, marginTop: 2 },
  error: { fontSize: 13, marginTop: 6 },
});
