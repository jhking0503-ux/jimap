import { Image, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { CATS } from '../character/dex';
import { NYANGBAN_FACES, type Mood } from '../character/faces';
import * as P from '../character/pet';
import { QUESTIONS, type Profile } from '../character/profile';
import { saidToday } from '../character/say';
import { Bar, Btn, Line, Section, ui } from '../components/ui';
import type { Game } from '../hooks/useGame';
import { useTheme } from '../theme';

/** 냥반 탭: 키우기 (상태·레벨·쓰다듬기·간식·공방·꾸미기·도감·대사 기록·내 정보) */
export function NyangbanTab({ game, fullness, mood, line, onEditProfile }: { game: Game; fullness: number | null; mood: Mood; line: string; onEditProfile: () => void }) {
  const t = useTheme();
  const p = game.pet;
  if (!p) return null;
  const lv = P.levelOf(p.xp);
  const stage = P.stageOf(lv.level);
  const nextStage = P.STAGES.find((s) => s.from > lv.level);
  const said = saidToday();

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Section title={`${stage.name} 냥반 · Lv.${lv.level}`} right={<Text style={{ color: t.sub, fontSize: 12 }}>{P.moodWord(p, fullness)}</Text>}>
        <View style={styles.hero}>
          {p.away ? (
            <View style={[styles.empty, { borderColor: t.border }]}>
              <Text style={{ color: t.text, textAlign: 'center', fontWeight: '700' }}>📜 {game.awayNote ?? '찾지 마라. 진짜로.'}</Text>
              <Text style={{ color: t.sub, textAlign: 'center', fontSize: 12 }}>점선 원 안에 숨음.{'\n'}40m 안이면 찾음.</Text>
            </View>
          ) : (
            <Pressable onPress={game.petting} accessibilityLabel="냥반 쓰다듬기">
              <Image source={{ uri: NYANGBAN_FACES[mood] }} style={{ width: 120, height: 120 }} />
              <Text style={styles.badge}>{P.badgeOf(p)}</Text>
            </Pressable>
          )}
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={{ color: t.text, fontSize: 14, fontWeight: '600' }}>{line || stage.line}</Text>
            <Text style={{ color: t.sub, fontSize: 12 }}>{stage.line}</Text>
          </View>
        </View>
        <Bar label={`경험치 (다음 레벨까지 ${lv.need - lv.into})`} value={lv.into} max={lv.need} hint={`${lv.into} / ${lv.need}`} />
        <Bar label="배부름 (밖에서만 참)" value={fullness ?? 0} color={(fullness ?? 0) < 30 ? t.stamp : t.lime} />
        <Bar label="기분 (30 아래면 삐짐, 경험치 절반)" value={p.mood} color={p.mood < 30 ? t.stamp : t.lime} />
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

      <Section title="간식 주기" right={<Text style={{ color: t.sub, fontSize: 12 }}>기분만 오름. 밥은 밖에서</Text>}>
        <View style={ui.wrap}>
          {P.SNACKS.map((s) => (
            <Btn key={s} label={`${s} ${p.snacks[s] ?? 0}`} disabled={!p.snacks[s]} onPress={() => game.feedSnack(s)} />
          ))}
        </View>
        <Text style={{ color: t.sub, fontSize: 12 }}>간식은 체크인, 3,000보마다, 퀘스트, 공방에서 생겨요.</Text>
      </Section>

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
        <Text style={{ color: t.sub, fontSize: 12 }}>재료는 산책 중 줍줍, 지도의 반짝이(✦)에서 나와요.</Text>
      </Section>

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
                  {has ? it.story : it.level ? `Lv.${it.level}에 생김` : !it.craft ? '가출한 냥반을 찾으면 생김' : `재료: ${Object.entries(it.craft ?? {}).map(([m, n]) => `${m} ${n}`).join(', ')}`}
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
        <Text style={{ color: t.sub, fontSize: 12 }}>옷 입히기는 다음 단계에서 슬롯을 늘려요.</Text>
      </Section>

      <Section title="골목 식구 도감" right={<Text style={{ color: t.sub, fontSize: 12 }}>1 / {CATS.length + 1}</Text>}>
        <Line left="냥반 · 누렁이 · 내 수호" right="만남" />
        {CATS.map((c) => (
          <View key={c.id} style={{ gap: 2 }}>
            <Line left={`${c.name} · ${c.look}`} right="아직" dim />
            <Text style={{ color: t.sub, fontSize: 12 }}>{c.desc}</Text>
          </View>
        ))}
        <Text style={{ color: t.sub, fontSize: 12 }}>동네 장소가 늘면 길냥이들이 한 마리씩 나타나요.</Text>
      </Section>

      <Section title="오늘 냥반이 한 말" right={<Text style={{ color: t.sub, fontSize: 12 }}>{said.length}마디</Text>}>
        {said.length ? (
          said.slice(-8).reverse().map((s) => <Line key={s} left={`“${s}”`} dim />)
        ) : (
          <Line left="아직 말 안 했다. 눌러 봐라." dim />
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
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: { position: 'absolute', right: 0, bottom: 0, fontSize: 24 },
  empty: { width: 120, height: 120, borderRadius: 60, borderWidth: 1, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
