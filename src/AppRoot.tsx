// Snack 웹 편집기가 이 파일의 첫 import 줄을 한 번 더 붙이는 일이 있다.
// 그래서 첫 import는 두 번 들어가도 괜찮은 '부작용 import'로 둔다. 지우지 말 것.
import 'react-native-gesture-handler';
import { kv } from './storage/kv';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav, type Tab } from './components/BottomNav';
import { FoodCard, FoodFilterBar, filterFoods, type FoodFilter } from './components/FoodLayer';
import { Nyangban } from './components/Nyangban';
import { Onboarding } from './components/Onboarding';
import { PathDetail, StepsDetail } from './components/StatDetails';
import { SubwayCard } from './components/SubwayCard';
import { TodayMap } from './components/TodayMap';
import { badgeOf, levelOf, PICKUP_LIMIT, stageOf } from './character/pet';
import { useCheckIns } from './hooks/useCheckIns';
import { useDaeheungSubway } from './hooks/useDaeheungSubway';
import { useGame } from './hooks/useGame';
import { useHunger } from './hooks/useHunger';
import { useTalk } from './hooks/useTalk';
import { useTodaySteps } from './hooks/useTodaySteps';
import { useWalkTracker } from './hooks/useWalkTracker';
import { useWeather } from './hooks/useWeather';
import { useWeekSteps } from './hooks/useWeekSteps';
import { PLACES, type Place } from './places/daeheung';
import { useHere } from './hooks/useHere';
import { Draggable } from './components/Draggable';
import { SeekGuide } from './components/SeekGuide';
import { hintCircle, hintOf } from './character/hideSeek';
import type { Food } from './places/food';
import { NyangbanTab } from './screens/NyangbanTab';
import { PlacesTab } from './screens/PlacesTab';
import { RumorTab } from './screens/RumorTab';
import { judge, walkMeters } from './transit/runOrNot';
import { ThemeOverride, useTheme, YARD } from './theme';
import { localDateKey } from './utils/date';
import { pathLengthMeters } from './utils/geo';

const NO_FOODS: Food[] = [];

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Home />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** 이틀 넘게 안 열다가 돌아왔는지 (츤데레 "걱정한 거 아니다"용) */
function useComeback() {
  const [comeback, setComeback] = useState(false);
  useEffect(() => {
    kv.getItem('lastOpen').then((last) => {
      if (last && Date.now() - new Date(last).getTime() > 2 * 86_400_000) setComeback(true);
      kv.setItem('lastOpen', localDateKey()).catch(() => {});
    });
  }, []);
  return comeback;
}

/** 홈 화면 확정안 A: 지도 꽉 채우기 + 하단 기록 카드 + 오른쪽 아래 냥반. 탭으로 냥반·소문·내 장소 */
function Home() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const steps = useTodaySteps();
  const walk = useWalkTracker();
  const subway = useDaeheungSubway();
  const weather = useWeather();
  const week = useWeekSteps(steps.steps);
  const comeback = useComeback();
  const [tab, setTab] = useState<Tab>('마당');
  // 찾으러 가기 안내 켜짐
  const [seeking, setSeeking] = useState(false);
  const [showSubway, setShowSubway] = useState(false);
  const [detail, setDetail] = useState<'steps' | 'path' | null>(null);
  const [foodFilter, setFoodFilter] = useState<FoodFilter>('all');
  const [food, setFood] = useState<Food | null>(null);
  const [editProfile, setEditProfile] = useState(false);
  const [arrived, setArrived] = useState<Place | null>(null);
  // 하단 기록 카드 접기 (폰에 기억)
  const [folded, setFoldedState] = useState(false);
  useEffect(() => {
    kv.getItem('sheet:folded').then((v) => v === '1' && setFoldedState(true)).catch(() => {});
  }, []);
  const setFolded = useCallback((f: boolean | ((x: boolean) => boolean)) => {
    setFoldedState((prev) => {
      const next = typeof f === 'function' ? f(prev) : f;
      kv.setItem('sheet:folded', next ? '1' : '0').catch(() => {});
      return next;
    });
  }, []);
  const [sheetPan] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderRelease: (_e, g) => {
        if (g.dy > 20) setFolded(true);
        else if (g.dy < -20) setFolded(false);
      },
    }),
  );

  const { fullness, bonus } = useHunger(steps.steps);
  const live = useHere();
  // 지금 위치 우선. 위치를 못 잡았을 때만 오늘 걸은 마지막 점
  const position = live.here ?? (walk.tracking ? walk.day.segments.flat().at(-1) : null) ?? subway.here;
  const [checkinsToday, setCheckinsToday] = useState(0);
  const game = useGame({ steps: steps.steps, tracking: walk.tracking, position, fullness, checkinsToday });
  const onCheckIn = useCallback(
    (p: Place) => {
      bonus(15); // 장소에 들르면 밥 +15
      game.onCheckIn(p.id);
      setArrived(p);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bonus, game.onCheckIn],
  );
  const { visitedEver, visitedToday, visits } = useCheckIns(position, onCheckIn);
  useEffect(() => setCheckinsToday(visitedToday.size), [visitedToday.size]);
  useEffect(() => {
    if (!arrived) return;
    const id = setTimeout(() => setArrived(null), 4_000);
    return () => clearTimeout(id);
  }, [arrived]);

  const km = (walk.day.segments.reduce((sum, s) => sum + pathLengthMeters(s), 0) / 1000).toFixed(1);
  const message = steps.error ?? walk.error ?? (live.denied ? '위치 막힘. 어딨는지 모른다.' : null) ?? (steps.available === false ? '이 폰, 걸음 못 센다. 내 탓 아님.' : null);
  // 안 되는 이유는 냥반이 말풍선으로도 말한다
  const shoutRef = useRef(game.shout);
  useEffect(() => {
    shoutRef.current = game.shout;
  });
  useEffect(() => {
    if (message) shoutRef.current(message);
  }, [message]);
  const next = subway.arrivals
    .filter((a) => a.secondsLeft != null)
    .sort((a, b) => a.secondsLeft! - b.secondsLeft!)[0];
  const verdict = next && position ? judge(next.secondsLeft!, walkMeters(position)) : null;
  const pastDays = week.slice(-4, -1);
  const lowStreak = pastDays.length === 3 && pastDays.every((d) => d.steps < 1000);

  const talk = useTalk(
    {
      now: new Date(),
      steps: steps.steps,
      km,
      running: verdict === 'run',
      tracking: walk.tracking,
      fullness,
      weather,
      place: arrived?.name ?? null,
      profile: game.profile ?? {},
      here: position,
      comeback,
      lowStreak,
    },
    game.event,
  );

  const subwayStat = next ? `${Math.max(1, Math.round(next.secondsLeft! / 60))}분` : '-';
  const pet = game.pet;
  const lv = pet ? levelOf(pet.xp) : null;
  const stage = lv ? stageOf(lv.level) : null;
  const goodQuest = game.quests[0];
  const questLeft = game.quests.length - game.done.length;
  const toggle = (d: 'steps' | 'path') => setDetail((cur) => (cur === d ? null : d));
  const foods = useMemo(() => (tab === '밖' ? filterFoods(foodFilter) : NO_FOODS), [tab, foodFilter]);
  const closeFood = useCallback(() => setFood(null), []);
  // 가출 숨바꼭질 힌트 (지도 점선 원, 이름 반쯤, 따뜻해/차가워)
  const hide = pet?.away ? pet.hide : null;
  const hint = hide ? hintOf(hide, position) : null;
  const hideCircle = useMemo(() => (hide ? hintCircle(hide) : null), [hide]);

  return (
    <View style={[styles.container, { backgroundColor: t.bg }]}>
      <TodayMap
        segments={walk.day.segments}
        here={position}
        visited={visitedEver}
        farm={game.farm}
        foods={foods}
        selectedFood={food?.id}
        onPickFood={setFood}
        onTapEmpty={closeFood}
        hideCircle={hideCircle}
      />

      {tab === '밖' && (
        <>
          <View style={[styles.topBar, { top: insets.top + 8 }]} pointerEvents="box-none">
            <Pressable
              style={[styles.pill, { backgroundColor: t.bg + 'D9' }]}
              onPress={() => setTab('소문')}
              accessibilityRole="button"
              accessibilityLabel="오늘 퀘스트 보기"
            >
              <Text style={[styles.pillText, { color: t.text }]}>
                {questLeft === 0 ? '오늘 퀘스트 끝' : game.done.includes(goodQuest?.id ?? '') ? `퀘스트 ${questLeft}개 남음` : '오늘 착한 일 ›'}
              </Text>
            </Pressable>
            <Pressable
              style={[styles.pill, { backgroundColor: t.bg + 'D9' }]}
              onPress={() => setShowSubway((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel="대흥역 뛸까 말까 보기"
            >
              <Text style={[styles.pillText, { color: t.limeText }]}>대흥역 {showSubway ? '닫기' : '뛸까 말까'}</Text>
            </Pressable>
          </View>
          <View style={[styles.filter, { top: insets.top + 52 }]}>
            <FoodFilterBar value={foodFilter} onChange={(f) => (setFoodFilter(f), setFood(null))} />
          </View>
          {showSubway && (
            <View style={[styles.subway, { top: insets.top + 92 }]}>
              <SubwayCard {...subway} onRefresh={subway.refresh} />
            </View>
          )}
          {food && !showSubway && (
            <View style={[styles.subway, { top: insets.top + 92 }]}>
              <FoodCard food={food} from={position} filter={foodFilter} onClose={() => setFood(null)} />
            </View>
          )}
        </>
      )}

      {tab !== '밖' && (
        <View style={[styles.screen, { backgroundColor: tab === '마당' ? YARD.bg : t.bg, paddingTop: insets.top, bottom: 53 + Math.max(insets.bottom, 12) }]}>
          {tab === '마당' && (
            <NyangbanTab game={game} fullness={fullness} line={talk.line} lineId={talk.id} weather={weather} onEditProfile={() => setEditProfile(true)} onTab={setTab} onSeek={() => (setTab('밖'), setSeeking(true))} />
          )}
          {tab === '소문' && <RumorTab game={game} weather={weather} week={week} tracking={walk.tracking} steps={steps.steps} here={position} onPickFood={(f) => (setFood(f), setTab('밖'))} />}
          {tab === '내 장소' && <PlacesTab visits={visits} here={position} />}
        </View>
      )}

      <View style={styles.bottom} pointerEvents="box-none">
        {tab === '밖' && (
          <>
            <View style={styles.character} pointerEvents="box-none">
              {pet?.away && pet.hide && seeking ? (
                <View style={styles.seek}>
                  <SeekGuide hide={pet.hide} here={position} onAskWay={game.askWay} onClose={() => setSeeking(false)} />
                </View>
              ) : pet?.away ? (
                <View style={[styles.awayNote, { backgroundColor: t.card, borderColor: t.stamp }]}>
                  <Pressable onPress={() => setTab('마당')} accessibilityLabel="냥반 쪽지 보기">
                    <Text style={{ color: t.text, fontSize: 13, fontWeight: '700' }}>📜 {game.awayNote ?? '찾지 마라. 진짜로.'}</Text>
                    {hint?.nameHint && <Text style={{ color: t.sub, fontSize: 12 }}>힌트: {hint.nameHint}</Text>}
                    <Text style={{ color: t.stamp, fontSize: 12, fontWeight: '700' }}>{hint?.temp ? `${hint.temp} · 점선 원 안` : '점선 원 안에 숨음'}</Text>
                  </Pressable>
                  <Pressable onPress={() => setSeeking(true)} accessibilityRole="button" style={[styles.seekBtn, { backgroundColor: t.lime }]}>
                    <Text style={{ color: t.onLime, fontWeight: '800', fontSize: 15 }}>🐾 찾으러 가기</Text>
                  </Pressable>
                </View>
              ) : (
                <Draggable storageKey="nyangban:pos">
                {(anchor) => (
                <Nyangban
                  anchor={anchor}
                  mood={arrived ? 'praise' : talk.mood}
                  line={talk.line}
                  lineId={talk.id}
                  onIdle={talk.idle}
                  onTap={talk.tap}
                  size={stage?.size ?? 64}
                  align="right"
                  fullness={fullness}
                  badge={pet ? badgeOf(pet) : undefined}
                />
                )}
                </Draggable>
              )}
            </View>
            <View style={[styles.sheet, { backgroundColor: t.card, borderColor: t.border }, folded && styles.sheetFolded]}>
              {/* 손잡이: 누르거나 아래로 쓸면 접고, 위로 쓸면 편다 */}
              <View {...sheetPan.panHandlers} hitSlop={{ top: 10, bottom: 6 }}>
                <Pressable onPress={() => setFolded((f) => !f)} accessibilityRole="button" accessibilityLabel={folded ? '기록 카드 펴기' : '기록 카드 접기'} style={styles.handleHit}>
                  <View style={[styles.handle, { backgroundColor: t.border }]} />
                </Pressable>
              </View>
              {folded ? (
                <View style={styles.foldedRow}>
                  <Text style={{ color: t.limeText, fontWeight: '800', fontSize: 16 }}>{steps.steps.toLocaleString()}보</Text>
                  <Text style={{ color: t.sub, fontSize: 13, flex: 1 }}>{km}km</Text>
                  <Pressable
                    style={[styles.button, styles.buttonSmall, { backgroundColor: walk.tracking ? t.bg : t.lime, borderColor: t.border }]}
                    onPress={walk.tracking ? walk.stop : walk.start}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.buttonText, { fontSize: 13, color: walk.tracking ? t.text : t.onLime }]}>{walk.tracking ? '산책 끝' : '나가볼까?'}</Text>
                  </Pressable>
                </View>
              ) : (
              <>
              <View style={styles.stats}>
                <Stat value={`${steps.steps.toLocaleString()}보`} label="오늘 걸음" color={t.limeText} big active={detail === 'steps'} onPress={() => toggle('steps')} />
                <Stat value={`${km}km`} label="걸은 길" color={t.text} active={detail === 'path'} onPress={() => toggle('path')} />
                <Stat value={subwayStat} label="대흥역 다음 열차" color={t.text} active={showSubway} onPress={() => setShowSubway((v) => !v)} />
              </View>
              {detail === 'steps' && (
                <StepsDetail
                  steps={steps.steps}
                  fullness={fullness}
                  visitedToday={visitedToday.size}
                  stepXp={pet?.stepXp ?? 0}
                  level={lv && stage ? `Lv.${lv.level} ${stage.name} (${lv.into}/${lv.need})` : '-'}
                />
              )}
              {detail === 'path' && (
                <PathDetail segments={walk.day.segments} visited={[...visitedToday].map((id) => PLACES.find((p) => p.id === id)?.name).filter(Boolean) as string[]} />
              )}
              {message && <Text style={[styles.error, { color: t.error }]}>냥반: {message}</Text>}
              <View style={styles.actions}>
                <Pressable
                  style={[styles.button, { flex: 1, backgroundColor: walk.tracking ? t.bg : t.lime, borderColor: t.border }]}
                  onPress={walk.tracking ? walk.stop : walk.start}
                  accessibilityRole="button"
                >
                  <Text style={[styles.buttonText, { color: walk.tracking ? t.text : t.onLime }]}>{walk.tracking ? '산책 끝' : '나가볼까?'}</Text>
                </Pressable>
                {walk.tracking && (
                  <Pressable
                    style={[styles.button, { paddingHorizontal: 18, backgroundColor: t.lime, borderColor: t.border }]}
                    onPress={game.pickUp}
                    accessibilityRole="button"
                    accessibilityLabel="쓰레기 주웠다"
                  >
                    <Text style={[styles.buttonText, { color: t.onLime }]}>줍줍 {pet?.pickups.length ?? 0}/{PICKUP_LIMIT}</Text>
                  </Pressable>
                )}
              </View>
              </>
              )}
            </View>
          </>
        )}
        <ThemeOverride.Provider value={tab === '마당' ? YARD : null}>
          <BottomNav bottomInset={insets.bottom} tab={tab} onTab={(x) => (setTab(x), setFood(null))} dot={{ 소문: questLeft > 0 }} />
        </ThemeOverride.Provider>
      </View>

      {game.profile && (!game.profile.asked || editProfile) && (
        <Onboarding
          initial={game.profile}
          onDone={(p) => {
            game.saveProfile(p);
            setEditProfile(false);
          }}
        />
      )}
      <StatusBar style={tab !== '마당' && t.bg === '#11151F' ? 'light' : 'dark'} />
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
  seek: { alignSelf: 'stretch', paddingLeft: 14 },
  seekBtn: { marginTop: 6, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  awayNote: { borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8, gap: 2, maxWidth: 240 },
  handleHit: { paddingVertical: 4, alignSelf: 'stretch', alignItems: 'center' },
  sheetFolded: { paddingVertical: 8, gap: 6 },
  foldedRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  buttonSmall: { paddingVertical: 8, paddingHorizontal: 16 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, gap: 2, borderRadius: 12, padding: 6, minHeight: 44 },
  statValue: { fontWeight: '800' },
  statLabel: { fontSize: 12 },
  error: { fontSize: 13 },
  screen: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 70 },
  filter: { position: 'absolute', left: 0, right: 0 },
  actions: { flexDirection: 'row', gap: 8 },
  button: { borderRadius: 16, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  buttonText: { fontSize: 17, fontWeight: '700' },
});
