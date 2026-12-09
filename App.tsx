import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Nyangban } from './src/components/Nyangban';
import { SubwayCard } from './src/components/SubwayCard';
import { TodayMap } from './src/components/TodayMap';
import { pickMood } from './src/character/mood';
import { useDaeheungSubway } from './src/hooks/useDaeheungSubway';
import { useTodaySteps } from './src/hooks/useTodaySteps';
import { useWalkTracker } from './src/hooks/useWalkTracker';
import { judge, walkMeters } from './src/transit/runOrNot';
import { useTheme } from './src/theme';
import { pathLengthMeters } from './src/utils/geo';

/**
 * 홈 화면 (임시 배치). 걸음 수·카드 위치 같은 레이아웃은 UI/UX 안이 정해지면 바꾼다.
 * 지금은 냥반 캐릭터와 밤산책 라임 컬러만 공통으로 입힌 상태.
 */
export default function App() {
  const t = useTheme();
  const steps = useTodaySteps();
  const walk = useWalkTracker();
  const subway = useDaeheungSubway();

  const meters = walk.day.segments.reduce((sum, s) => sum + pathLengthMeters(s), 0);
  const km = (meters / 1000).toFixed(2);
  const message = steps.error ?? walk.error ?? (steps.available === false ? '이 기기는 만보기를 지원하지 않아요' : null);

  const next = subway.arrivals.find((a) => a.secondsLeft != null);
  const verdict = next && subway.here ? judge(next.secondsLeft!, walkMeters(subway.here)) : null;
  const { mood, line } = pickMood({ steps: steps.steps, tracking: walk.tracking, verdict });

  return (
    <SafeAreaProvider>
      <View style={[styles.container, { backgroundColor: t.bg }]}>
        <TodayMap segments={walk.day.segments} />
        <SafeAreaView style={styles.overlay} pointerEvents="box-none">
          <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
            <Text style={[styles.label, { color: t.sub }]}>오늘 걸음</Text>
            <Text style={[styles.steps, { color: t.text }]}>{steps.steps.toLocaleString()}보</Text>
            <Text style={[styles.sub, { color: t.limeText }]}>걸은 길 {km}km</Text>
            {message && <Text style={[styles.error, { color: t.error }]}>{message}</Text>}
          </View>
          <SubwayCard {...subway} onRefresh={subway.refresh} />
          <View style={styles.character} pointerEvents="none">
            <Nyangban mood={mood} line={line} />
          </View>
          <Pressable
            style={[styles.button, { backgroundColor: walk.tracking ? t.card : t.lime, borderColor: t.border }]}
            onPress={walk.tracking ? walk.stop : walk.start}
            accessibilityRole="button"
          >
            <Text style={[styles.buttonText, { color: walk.tracking ? t.text : t.onLime }]}>
              {walk.tracking ? '산책 끝' : '나가볼까?'}
            </Text>
          </Pressable>
        </SafeAreaView>
        <StatusBar style={t.bg === '#11151F' ? 'light' : 'dark'} />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { flex: 1, padding: 16 },
  card: { borderRadius: 16, padding: 16, borderWidth: 1 },
  label: { fontSize: 13 },
  steps: { fontSize: 36, fontWeight: '700' },
  sub: { fontSize: 15, marginTop: 4, fontWeight: '600' },
  error: { fontSize: 13, marginTop: 8 },
  character: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  button: { borderRadius: 28, paddingVertical: 16, alignItems: 'center', marginBottom: 8, borderWidth: 1 },
  buttonText: { fontSize: 18, fontWeight: '700' },
});
