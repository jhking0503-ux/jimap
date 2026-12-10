import { useRef } from 'react';
import { ScrollView, StyleSheet, Switch, Text, useWindowDimensions, View, type LayoutChangeEvent, type ScrollViewInstance } from 'react-native';
import { CATS } from '../character/dex';
import * as P from '../character/pet';
import { QUESTIONS, type Profile } from '../character/profile';
import { saidToday } from '../character/say';
import { Bar, Btn, Line, Section, ui } from '../components/ui';
import type { Game } from '../hooks/useGame';
import type { Tab } from '../components/BottomNav';
import { ThemeOverride, useTheme, YARD } from '../theme';
import { weatherLine, type Weather } from '../weather/weather';
import { YardScene, type Expr, type PropId } from '../yard/YardScene';

/** 냥반 탭: 키우기 (상태·레벨·쓰다듬기·간식·공방·꾸미기·도감·대사 기록·내 정보) */
type TabProps = {
  game: Game;
  fullness: number | null;
  line: string;
  lineId: number;
  weather: Weather | null;
  onEditProfile: () => void;
  onTab: (t: Tab) => void;
  onSeek: () => void;
};

/** 마당 탭: 냥반 방·마당 그림 + 키우기 (마당 톤으로 칠함) */
export function NyangbanTab(props: TabProps) {
  return (
    <ThemeOverride.Provider value={YARD}>
      <YardTab {...props} />
    </ThemeOverride.Provider>
  );
}

function YardTab({ game, fullness, line, lineId, weather, onEditProfile, onTab, onSeek }: TabProps) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const sceneW = width - 24 - 28;
  const scroll = useRef<ScrollViewInstance>(null);
  const marks = useRef<Record<string, number>>({});
  const goTo = (key: string) => scroll.current?.scrollTo({ y: Math.max(0, (marks.current[key] ?? 0) - 8), animated: true });
  const p = game.pet;
  if (!p) return null;
  const hour = new Date().getHours();
  const expr: Expr = (fullness ?? 100) < 30 ? 'hungry' : p.mood < 30 ? 'sulky' : hour >= 23 || hour < 6 ? 'sleepy' : 'mwonya';
  const say = game.shout;
  const onProp = (id: PropId) => {
    switch (id) {
      case 'gat':
        say('갓은 함부로 만지는 거 아니다.');
        return goTo('dress');
      case 'bedding':
        say('간식은 이불 궤에 숨겨 뒀다.');
        return goTo('snack');
      case 'jar':
        say('주운 재료는 장독에. 공방이다.');
        return goTo('craft');
      case 'lantern':
        say('골목 식구들 얼굴이다.');
        return goTo('dex');
      case 'radio':
        return say(weather ? weatherLine(weather) : '라디오 고장. 날씨 못 들었다.');
      case 'window':
        game.setSunset(!game.sunsetOn);
        return say(game.sunsetOn ? '노을 알림 껐다. 해 지는 것도 모르겠네.' : '노을 알림 켰다. 해 지면 부른다.');
      case 'bowl':
        if ((fullness ?? 100) < 50) {
          say('밥은 밖에 있다. 나가자.');
          return onTab('밖');
        }
        return say('배부르다. 그릇은 장식이다.');
      case 'mailbox':
        say('오늘 소문 왔다.');
        return onTab('소문');
      case 'table':
      case 'vase':
        say('오늘 뭐 먹을지 소문 봐라.');
        return onTab('소문');
      case 'laundry':
        say('착한 일 하나 하고 와라.');
        return onTab('소문');
      case 'pouf':
        return say('놀이는 준비 중. 방석은 내 거다.');
      case 'tree':
        return say('나무 밑은 내 자리다.');
      case 'gate':
        say('나가자. 밥은 밖에 있다.');
        return onTab('밖');
    }
  };
  const lv = P.levelOf(p.xp);
  const stage = P.stageOf(lv.level);
  const nextStage = P.STAGES.find((s) => s.from > lv.level);
  const said = saidToday();

  return (
    <ScrollView ref={scroll} style={{ backgroundColor: t.bg }} contentContainerStyle={styles.wrap}>
      <Section title={`${stage.name} 냥반 · Lv.${lv.level}`} right={<Text style={{ color: t.sub, fontSize: 12 }}>{P.moodWord(p, fullness)}</Text>}>
        <YardScene
          width={sceneW}
          away={p.away}
          expr={expr}
          line={line}
          lineId={lineId}
          onPet={game.petting}
          onProp={onProp}
          onNote={onSeek}
          equipped={p.equipped}
          note={p.away ? `${game.awayNote ?? '찾지 마라. 진짜로.'} (누르면 찾으러 감)` : null}
        />
        <Text style={{ color: t.sub, fontSize: 12 }}>{stage.line} · 소품 눌러 봐라.</Text>
        <Bar label={`경험치 (다음 레벨까지 ${lv.need - lv.into})`} value={lv.into} max={lv.need} hint={`${lv.into} / ${lv.need}`} />
        <Bar label="배부름 (밖에서만 참)" value={fullness ?? 0} color={(fullness ?? 0) < 30 ? t.stamp : t.lime} />
        <Bar label="기분 (30 아래 삐짐, 경험치 반)" value={p.mood} color={p.mood < 30 ? t.stamp : t.lime} />
        <Bar label="체통 (80 넘으면 경험치 1.2배)" value={p.dignity} color={t.place} />
        <Line left="친밀도" right={`${p.bond}`} />
        <Line left="동네 인지도" right={`${p.fame}`} />
        <Line left="가출했다 찾은 횟수" right={`${p.finds ?? 0}`} />
        {p.away ? <Btn label="(개발용) 바로 찾기" onPress={game.findNow} /> : <Btn label="(개발용) 지금 가출시키기" onPress={game.runAwayNow} />}
        <Line left="다음 성장" right={nextStage ? `Lv.${nextStage.from} ${nextStage.name}` : '다 컸다'} dim />
        <View style={ui.wrap}>
          <Btn label="쓰다듬기" onPress={game.petting} primary />
        </View>
      </Section>

      <View onLayout={(e: LayoutChangeEvent) => (marks.current.snack = e.nativeEvent.layout.y)} />
      <Section title="간식 주기" right={<Text style={{ color: t.sub, fontSize: 12 }}>기분만 오름. 밥은 밖에서</Text>}>
        <View style={ui.wrap}>
          {P.SNACKS.map((s) => (
            <Btn key={s} label={`${s} ${p.snacks[s] ?? 0}`} disabled={!p.snacks[s]} onPress={() => game.feedSnack(s)} />
          ))}
        </View>
        <Text style={{ color: t.sub, fontSize: 12 }}>간식: 체크인·3,000보·퀘스트·공방</Text>
      </Section>

      <View onLayout={(e: LayoutChangeEvent) => (marks.current.craft = e.nativeEvent.layout.y)} />
      <Section title="냥반 공방" right={<Text style={{ color: t.sub, fontSize: 12 }}>주운 재료 → 간식·꾸미기</Text>}>
        <Text style={{ color: t.text, fontSize: 13 }}>
          가진 재료: {P.MATS.map((m) => `${m} ${p.mats[m] ?? 0}`).join(' · ')}
        </Text>
        {P.RECIPES.map((r, i) => (
          <View key={r.snack} style={styles.row}>
            <Text style={{ color: t.text, flex: 1, fontSize: 13 }}>
              {r.snack} ← {Object.entries(r.need).map(([m, n]) => `${m} ${n}`).join(', ')}
            </Text>
            <Btn label="만들기" disabled={!P.canMake(p, r.need)} onPress={() => game.craftSnack(i)} />
          </View>
        ))}
        <Text style={{ color: t.sub, fontSize: 12 }}>재료: 산책 중 줍줍, 지도 반짝이(✨)</Text>
      </Section>

      <View onLayout={(e: LayoutChangeEvent) => (marks.current.dress = e.nativeEvent.layout.y)} />
      <Section title="꾸미기" right={<Text style={{ color: t.sub, fontSize: 12 }}>머리·목·손·등</Text>}>
        {P.ITEMS.map((it) => {
          const has = P.hasItem(p, it);
          const on = p.equipped[it.slot] === it.id;
          return (
            <View key={it.id} style={styles.row}>
              <Text style={{ fontSize: 22, opacity: has ? 1 : 0.3 }}>{it.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ color: has ? t.text : t.sub, fontSize: 13, fontWeight: '600' }}>
                  {it.name} · {P.SLOT_NAMES[it.slot]}
                </Text>
                <Text style={{ color: t.sub, fontSize: 12 }}>
                  {has ? it.story : it.level ? `Lv.${it.level}에 생김` : !it.craft ? '가출 냥반 찾으면 생김' : `재료: ${Object.entries(it.craft ?? {}).map(([m, n]) => `${m} ${n}`).join(', ')}`}
                </Text>
              </View>
              {has ? (
                <Btn label={on ? '빼기' : '끼기'} onPress={() => game.toggleEquip(it.id)} primary={!on} />
              ) : it.craft ? (
                <Btn label="만들기" disabled={!P.canMake(p, it.craft)} onPress={() => game.craftItem(it.id)} />
              ) : null}
            </View>
          );
        })}
        <Text style={{ color: t.sub, fontSize: 12 }}>옷 입히기 슬롯은 다음에 늘림.</Text>
      </Section>

      <View onLayout={(e: LayoutChangeEvent) => (marks.current.dex = e.nativeEvent.layout.y)} />
      <Section title="골목 식구 도감" right={<Text style={{ color: t.sub, fontSize: 12 }}>1 / {CATS.length + 1}</Text>}>
        <Line left="냥반 · 흰둥이 · 내 수호" right="만남" />
        {CATS.map((c) => (
          <View key={c.id} style={{ gap: 2 }}>
            <Line left={`${c.name} · ${c.look}`} right="아직" dim />
            <Text style={{ color: t.sub, fontSize: 12 }}>{c.desc}</Text>
          </View>
        ))}
        <Text style={{ color: t.sub, fontSize: 12 }}>장소 늘면 길냥이 하나씩 나타남.</Text>
      </Section>

      <Section title="오늘 냥반이 한 말" right={<Text style={{ color: t.sub, fontSize: 12 }}>{said.length}마디</Text>}>
        {said.length ? (
          said.slice(-8).reverse().map((s) => <Line key={s} left={`“${s}”`} dim />)
        ) : (
          <Line left="아직 말 안 함. 눌러 봐라." dim />
        )}
      </Section>

      <Section title="내 정보 (이 폰에만 저장)">
        <ProfileSummary profile={game.profile ?? {}} />
        <Btn label="냥반한테 다시 말해 주기" onPress={onEditProfile} />
        <View style={styles.row}>
          <Text style={{ color: t.text, flex: 1, fontSize: 13 }}>노을 알림 (일몰 40분 전)</Text>
          <Switch value={game.sunsetOn} onValueChange={game.setSunset} />
        </View>
      </Section>
    </ScrollView>
  );
}

function ProfileSummary({ profile }: { profile: Profile }) {
  const rows = QUESTIONS.map((q) => {
    const v = profile[q.key];
    const label = Array.isArray(v)
      ? v.map((x) => q.options.find((o) => o.value === x)?.label).join(', ')
      : q.options.find((o) => o.value === v)?.label;
    return { ask: q.ask, label: label || '안 알려 줌' };
  });
  return (
    <View style={{ gap: 4 }}>
      {rows.map((r) => (
        <Line key={r.ask} left={r.ask} right={r.label} dim />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 12, gap: 12, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
