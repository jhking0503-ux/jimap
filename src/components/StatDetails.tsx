import { StyleSheet, Text, View } from 'react-native';
import { DECAY_PER_HOUR } from '../character/hunger';
import type { WalkPoint } from '../storage/walkStore';
import { useTheme } from '../theme';

function Row({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: t.sub }]}>{label}</Text>
      <Text style={[styles.value, { color: t.text }]}>{value}</Text>
    </View>
  );
}

/** 오늘 걸음을 누르면: 냥반 밥 내역 */
export function StepsDetail({ steps, fullness, visitedToday, stepXp, level }: { steps: number; fullness: number | null; visitedToday: number; stepXp: number; level: string }) {
  const t = useTheme();
  const hoursLeft = fullness != null ? Math.max(0, (fullness - 30) / DECAY_PER_HOUR) : null;
  return (
    <View style={[styles.box, { backgroundColor: t.bg }]}>
      <Row label="냥반 배부름" value={fullness != null ? `${fullness} / 100` : '-'} />
      <Row label="걸음으로 먹은 밥" value={`+${Math.floor(steps / 50)}`} />
      <Row label="장소 들러서 먹은 밥" value={`+${visitedToday * 15} (${visitedToday}곳)`} />
      <Row label="냥반 레벨" value={level} />
      <Row label="걸음 경험치 (하루 최대 150)" value={`+${stepXp}`} />
      <Row label="다음 간식까지" value={`${(3000 - (steps % 3000)).toLocaleString()}보`} />
      <Row label="다시 배고파지기까지" value={hoursLeft == null ? '-' : hoursLeft === 0 ? '지금 배고픔' : `약 ${Math.round(hoursLeft)}시간`} />
      <Text style={[styles.note, { color: t.sub }]}>1,000보에 밥 20칸, 장소 들르면 15칸. 100보에 경험치 1. 집에선 안 차요.</Text>
    </View>
  );
}

/** 걸은 길을 누르면: 산책 구간과 들른 곳 */
export function PathDetail({ segments, visited }: { segments: WalkPoint[][]; visited: string[] }) {
  const t = useTheme();
  const walks = segments.filter((s) => s.length > 1);
  const minutes = Math.round(walks.reduce((sum, s) => sum + (s[s.length - 1].t - s[0].t), 0) / 60_000);
  const first = walks[0]?.[0];
  const start = first ? new Date(first.t).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' }) : '-';
  return (
    <View style={[styles.box, { backgroundColor: t.bg }]}>
      <Row label="산책" value={`${walks.length}번, ${minutes}분`} />
      <Row label="처음 나간 시각" value={start} />
      <Row label="오늘 들른 곳" value={visited.length ? visited.join(', ') : '아직 없음'} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 14, padding: 12, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { fontSize: 13 },
  value: { fontSize: 13, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  note: { fontSize: 12, marginTop: 2 },
});
