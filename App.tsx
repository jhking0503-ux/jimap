import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from './src/components/BottomNav';
import { Nyangban } from './src/components/Nyangban';
import { SubwayCard } from './src/components/SubwayCard';
import { TodayMap } from './src/components/TodayMap';
import { pickMood } from './src/character/mood';
import { useDaeheungSubway } from './src/hooks/useDaeheungSubway';
import { useHunger } from './src/hooks/useHunger';
import { useCheckIns } from './src/hooks/useCheckIns';
import { PLACES, type Place } from './src/places/daeheung';
import { PathDetail, StepsDetail } from './src/components/StatDetails';
import { useWeather } from './src/hooks/useWeather';
import { weatherLine } from './src/weather/weather';
import { useTodaySteps } from './src/hooks/useTodaySteps';
import { useWalkTracker } from './src/hooks/useWalkTracker';
import { judge, walkMeters } from './src/transit/runOrNot';
import { useTheme } from './src/theme';
import { pathLengthMeters } from './src/utils/geo';

export default function App() {
  return (
    <SafeAreaProvider>
      <Home />
    </SafeAreaProvider>
  );
}

/** 홈 화면 확정안 A: 지도 꽉 채우기 + 하단 기록 카드 + 오른쪽 아래 냥반 */
function Home() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const steps = useTodaySteps();
  const walk = useWalkTracker();
  const subway = useDaeheungSubway();
  const [showSubway, setShowSubway] = useState(false);
  const { fullness, bonus } = useHunger(steps.steps);
  const [arrived, setArrived] = useState<Place | null>(null);
  const position = walk.day.segments.flat().at(-1) ?? subway.here;
  const onCheckIn = useCallback(
    (p: Place) => {
      bonus(15); // 장소에 들르면 밥 +15
      setArrived(p);
    },
    [bonus],
  );
  const { visitedEver, visitedToday } = useCheckIns(position, onCheckIn);
  const [detail, setDetail] = useState<'steps' | 'path' | null>(null);
  const toggle = (d: 'steps' | 'path') => setDetail((cur) => (cur === d ? null : d));
  useEffect(() => {
    if (!arrived) return;
    const id = setTimeout(() => setArrived(null), 12_000);
    return () => clearTimeout(id);
  }, [arrived]);
  const weather = useWeather();

  const km = (walk.day.segments.reduce((sum, s) => sum + pathLengthMeters(s), 0) / 1000).toFixed(1);
  const message = steps.error ?? walk.error ?? (steps.available === false ? '이 기기는 만보기를 지원하지 않아요' : null);

  const next = subway.arrivals
    .filter((a) => a.secondsLeft != null)
    .sort((a, b) => a.secondsLeft! - b.secondsLeft!)[0];
  const verdict = next && subway.here ? judge(next.secondsLeft!, walkMeters(subway.here)) : null;
  const picked = pickMood({
    steps: steps.steps,
    tracking: walk.tracking,
    verdict,
    fullness,
    weatherLine: weather ? weatherLine(weather) : null,
  });
  const { mood, line } = arrived ? { mood: 'early' as const, line: `${arrived.name} 도착. 밥 먹었다. ${arrived.story}` } : picked;
  const subwayStat = next ? `${Math.max(1, Math.round(next.secondsLeft! / 60))}분` : '-';

  return (
    <View style={[styles.container, { backgroundColor: t.bg }]}>
      <TodayMap segments={walk.day.segments} here={position} visited={visitedEver} />

      <View style={[styles.topBar, { top: insets.top + 8 }]}>
        <View style={[styles.pill, { backgroundColor: t.bg + 'D9' }]}>
          <Text style={[styles.pillText, { color: t.text }]}>대흥동 · 오늘</Text>
        </View>
        <Pressable
          style={[styles.pill, { backgroundColor: t.bg + 'D9' }]}
          onPress={() => setShowSubway((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel="대흥역 뛸까 말까 보기"
        >
          <Text style={[styles.pillText, { color: t.limeText }]}>대흥역 {showSubway ? '닫기' : '뛸까 말까'}</Text>
        </Pressable>
      </View>
      {showSubway && (
        <View style={[styles.subway, { top: insets.top + 56 }]}>
          <SubwayCard {...subway} onRefresh={subway.refresh} />
        </View>
      )}

      <View style={styles.bottom} pointerEvents="box-none">
        <View style={styles.character} pointerEvents="none">
          <Nyangban mood={mood} line={line} size={64} align="right" fullness={fullness} />
        </View>
        <View style={[styles.sheet, { backgroundColor: t.card, borderColor: t.border }]}>
          <View style={[styles.handle, { backgroundColor: t.border }]} />
          <View style={styles.stats}>
            <Stat value={`${steps.steps.toLocaleString()}보`} label="오늘 걸음" color={t.limeText} big active={detail === 'steps'} onPress={() => toggle('steps')} />
            <Stat value={`${km}km`} label="걸은 길" color={t.text} active={detail === 'path'} onPress={() => toggle('path')} />
            <Stat value={subwayStat} label="대흥역 다음 열차" color={t.text} active={showSubway} onPress={() => setShowSubway((v) => !v)} />
          </View>
          {detail === 'steps' && (
            <StepsDetail steps={steps.steps} fullness={fullness} visitedToday={visitedToday.size} />
          )}
          {detail === 'path' && (
            <PathDetail segments={walk.day.segments} visited={[...visitedToday].map((id) => PLACES.find((p) => p.id === id)?.name).filter(Boolean) as string[]} />
          )}
          {message && <Text style={[styles.error, { color: t.error }]}>{message}</Text>}
          <Pressable
            style={[styles.button, { backgroundColor: walk.tracking ? t.bg : t.lime, borderColor: t.border }]}
            onPress={walk.tracking ? walk.stop : walk.start}
            accessibilityRole="button"
          >
            <Text style={[styles.buttonText, { color: walk.tracking ? t.text : t.onLime }]}>
              {walk.tracking ? '산책 끝' : '나가볼까?'}
            </Text>
          </Pressable>
        </View>
        <BottomNav bottomInset={insets.bottom} />
      </View>
      <StatusBar style={t.bg === '#11151F' ? 'light' : 'dark'} />
    </View>
  );
}

function Stat({
  value,
  label,
  color,
  big,
  active,
  onPress,
}: {
  value: string;
  label: string;
  color: string;
  big?: boolean;
  active?: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      style={[styles.stat, active && { backgroundColor: t.bg }]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: !!active }}
      accessibilityLabel={`${label} ${value}, 자세히 보기`}
    >
      <Text style={[styles.statValue, { color, fontSize: big ? 24 : 22 }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={[styles.statLabel, { color: t.sub }]}>{label} ›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between' },
  pill: { borderRadius: 99, paddingHorizontal: 14, paddingVertical: 8, minHeight: 36, justifyContent: 'center' },
  pillText: { fontSize: 13, fontWeight: '600' },
  subway: { position: 'absolute', left: 10, right: 10 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  character: { alignItems: 'flex-end', paddingRight: 14, marginBottom: 8 },
  sheet: { marginHorizontal: 10, marginBottom: 10, borderRadius: 22, borderWidth: 1, padding: 16, paddingTop: 12, gap: 12 },
  handle: { width: 40, height: 5, borderRadius: 99, alignSelf: 'center' },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, gap: 2, borderRadius: 12, padding: 6, minHeight: 44 },
  statValue: { fontWeight: '800' },
  statLabel: { fontSize: 12 },
  error: { fontSize: 13 },
  button: { borderRadius: 16, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  buttonText: { fontSize: 17, fontWeight: '700' },
});
