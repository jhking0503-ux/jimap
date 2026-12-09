import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { SubwayCard } from './src/components/SubwayCard';
import { TodayMap } from './src/components/TodayMap';
import { useDaeheungSubway } from './src/hooks/useDaeheungSubway';
import { useTodaySteps } from './src/hooks/useTodaySteps';
import { useWalkTracker } from './src/hooks/useWalkTracker';
import { pathLengthMeters } from './src/utils/geo';

export default function App() {
  const steps = useTodaySteps();
  const walk = useWalkTracker();
  const subway = useDaeheungSubway();
  const meters = walk.day.segments.reduce((sum, s) => sum + pathLengthMeters(s), 0);
  const km = (meters / 1000).toFixed(2);
  const message = steps.error ?? walk.error ?? (steps.available === false ? '이 기기는 만보기를 지원하지 않아요' : null);

  return (
    <SafeAreaProvider>
    <View style={styles.container}>
      <TodayMap segments={walk.day.segments} />
      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.card}>
          <Text style={styles.label}>오늘 걸음</Text>
          <Text style={styles.steps}>{steps.steps.toLocaleString()}보</Text>
          <Text style={styles.sub}>기록한 길 {km}km</Text>
          {message && <Text style={styles.error}>{message}</Text>}
        </View>
        <SubwayCard {...subway} onRefresh={subway.refresh} />
        <View style={{ flex: 1 }} pointerEvents="none" />
        <Pressable
          style={[styles.button, walk.tracking && styles.buttonStop]}
          onPress={walk.tracking ? walk.stop : walk.start}
        >
          <Text style={styles.buttonText}>{walk.tracking ? '산책 끝' : '나가볼까?'}</Text>
        </Pressable>
      </SafeAreaView>
      <StatusBar style="dark" />
    </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'space-between', padding: 16 },
  card: { backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 16, padding: 16 },
  label: { fontSize: 13, color: '#666' },
  steps: { fontSize: 36, fontWeight: '700', color: '#222' },
  sub: { fontSize: 15, color: '#444', marginTop: 4 },
  error: { fontSize: 13, color: '#D4380D', marginTop: 8 },
  button: { backgroundColor: '#FF7A45', borderRadius: 28, paddingVertical: 16, alignItems: 'center', marginBottom: 8 },
  buttonStop: { backgroundColor: '#595959' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
