import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CRITTERS } from '../character/dex';
import { bandOf, banchanOf, foodsOf, OUTFIT } from '../character/seasonal';
import { catName, whatToEat } from '../places/whatToEat';
import type { Food } from '../places/food';
import type { LatLng } from '../utils/geo';
import { weatherKind } from '../character/say';
import { Btn, Line, Section } from '../components/ui';
import type { Game } from '../hooks/useGame';
import type { DaySteps } from '../hooks/useWeekSteps';
import { PLACES } from '../places/daeheung';
import { useTheme } from '../theme';
import { DAEHEUNG_CENTER, distanceMeters } from '../utils/geo';
import { sunTimes } from '../weather/sun';
import type { Weather } from '../weather/weather';

const hm = (d: Date) => d.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });

const KIND_NAME = { 수: '수산물', 채: '채소', 과: '과일', 곡: '곡물·기타' } as const;

/** 소문 탭: 오늘 퀘스트, 동네 날씨·옷차림·제철, 지난 7일, 감다살 소문, 생물 목격 */
export function RumorTab({ game, weather, week, tracking, steps, here, onPickFood }: { game: Game; weather: Weather | null; week: DaySteps[]; tracking: boolean; steps: number; here?: LatLng | null; onPickFood?: (f: Food) => void }) {
  const [reroll, setReroll] = useState(0);
  const eat = whatToEat(weather, here ?? DAEHEUNG_CENTER, reroll);
  const t = useTheme();
  const sun = sunTimes(new Date(), DAEHEUNG_CENTER.latitude, DAEHEUNG_CENTER.longitude);
  const wk = weather ? weatherKind(weather) : null;
  const feels = weather ? Math.round(weather.feels ?? weather.temp) : null;
  const band = feels != null ? bandOf(feels) : null;
  const mods = [wk === 'rain' || wk === 'snow' || wk === 'dust' ? wk : null, (weather?.wind ?? 0) >= 8 ? 'wind' : null].filter(Boolean) as string[];
  const foods = foodsOf();
  const max = Math.max(1000, ...week.map((d) => d.steps));
  const avg = Math.round(week.slice(0, -1).reduce((s, d) => s + d.steps, 0) / Math.max(1, week.length - 1));

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Section title="오늘 퀘스트" right={<Text style={{ color: t.sub, fontSize: 12 }}>{game.done.length} / {game.quests.length}</Text>}>
        {game.quests.map((q) => {
          const done = game.done.includes(q.id);
          return (
            <View key={q.id} style={styles.quest}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: done ? t.sub : t.text, fontSize: 14, fontWeight: '700', textDecorationLine: done ? 'line-through' : 'none' }}>
                  {q.good ? '착한 일 · ' : ''}
                  {q.title}
                </Text>
                <Text style={{ color: t.sub, fontSize: 12 }}>{done ? '끝. 생색은 내가 낸다.' : `냥반: ${q.nudge}`}</Text>
              </View>
              {done ? (
                <Text style={{ color: t.limeText, fontWeight: '800' }}>✓</Text>
              ) : q.auto ? (
                <Text style={{ color: t.sub, fontSize: 12 }}>자동</Text>
              ) : (
                <Btn label="했다" onPress={() => game.claim(q.id)} />
              )}
            </View>
          );
        })}
        <Text style={{ color: t.sub, fontSize: 12 }}>
          착한 일은 매일 하나. 증거는 안 받지만 냥반이 의심해요. {tracking ? '산책 중이라 덜 의심함.' : steps < 1000 ? '집에서 지우면 보상 반.' : ''}
        </Text>
      </Section>

      <Section title="대흥동 하늘" right={<Text style={{ color: t.sub, fontSize: 12 }}>Open-Meteo</Text>}>
        {weather ? (
          <>
            <Line left="기온 (체감)" right={`${Math.round(weather.temp)}도 (${feels}도)`} />
            <Line left="미세먼지 PM10 · 초미세 PM2.5" right={`${weather.pm10 != null ? Math.round(weather.pm10) : '-'} · ${weather.pm25 != null ? Math.round(weather.pm25) : '-'}`} />
            <Line left="해 뜨는 시각 · 노을" right={`${hm(sun.sunrise)} · ${hm(sun.sunset)}`} />
          </>
        ) : (
          <Line left="날씨 불러오는 중" dim />
        )}
      </Section>

      {band && (
        <Section title="오늘 뭐 입지" right={<Text style={{ color: t.sub, fontSize: 12 }}>체감 {feels}도 기준</Text>}>
          <Text style={{ color: t.text, fontSize: 14, fontWeight: '700' }}>{[...band.items, ...mods.flatMap((m) => OUTFIT.modifiers[m]?.items ?? [])].join(' · ')}</Text>
          <Text style={{ color: t.sub, fontSize: 12 }}>냥반: {band.lines[0].replace('{temp}', String(Math.abs(feels!)))}</Text>
        </Section>
      )}

      <Section title="이달의 제철" right={<Text style={{ color: t.sub, fontSize: 12 }}>{new Date().getMonth() + 1}월</Text>}>
        {(['수', '채', '과', '곡'] as const).map((k) => {
          const list = foods.filter((f) => (f.kind ?? '채') === k);
          if (!list.length) return null;
          return (
            <View key={k} style={{ gap: 2 }}>
              <Text style={{ color: t.limeText, fontSize: 12, fontWeight: '700' }}>{KIND_NAME[k]}</Text>
              {list.map((f) => (
                <Line key={f.ingredient} left={f.ingredient} right={f.menus.join(', ')} />
              ))}
            </View>
          );
        })}
        <Line left="제철 반찬" right={banchanOf().join(', ')} />
      </Section>

      <Section title="오늘 뭐 먹지" right={<Btn label="다른 거" onPress={() => setReroll((r) => r + 1)} />}>
        {eat ? (
          <>
            <Text style={{ color: t.text, fontSize: 13 }}>냥반: {eat.why} 오늘은 {catName(eat.cat)}.</Text>
            {eat.shops.map((f) => (
              <Pressable key={f.id} onPress={() => onPickFood?.(f)} accessibilityRole="button" accessibilityLabel={`${f.name} 지도에서 보기`}>
                <Line left={f.name} right={`${f.m}m · 지도 ›`} />
              </Pressable>
            ))}
          </>
        ) : (
          <Text style={{ color: t.sub, fontSize: 12 }}>냥반: 근처에 없다. 다른 거 눌러라.</Text>
        )}
      </Section>

      <Section title="지난 7일 걸음" right={<Text style={{ color: t.sub, fontSize: 12 }}>평균 {avg.toLocaleString()}보</Text>}>
        <View style={styles.chart}>
          {week.map((d) => (
            <View key={d.date} style={styles.col}>
              <Text style={{ color: t.sub, fontSize: 10 }}>{d.steps >= 1000 ? `${(d.steps / 1000).toFixed(1)}k` : d.steps}</Text>
              <View style={[styles.bar, { height: Math.max(3, (d.steps / max) * 90), backgroundColor: d.label === '오늘' ? t.lime : t.place }]} />
              <Text style={{ color: d.label === '오늘' ? t.text : t.sub, fontSize: 11 }}>{d.label}</Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title="감다살 소문" right={<Text style={{ color: t.sub, fontSize: 12 }}>믿거나 말거나</Text>}>
        {[...PLACES]
          .sort((a, b) => distanceMeters(here ?? DAEHEUNG_CENTER, a) - distanceMeters(here ?? DAEHEUNG_CENTER, b))
          .slice(0, 8)
          .map((p) => (
            <Line key={p.id} left={`${p.name}: ${p.story}`} />
          ))}
        <Line left="동네 행사·새 가게 소식은 곧." dim />
      </Section>

      <Section title="길거리 생물 목격" right={<Text style={{ color: t.sub, fontSize: 12 }}>0 / {CRITTERS.length}</Text>}>
        {CRITTERS.map((c) => (
          <Line key={c.id} left={`??? (${c.species})`} right={`${c.where}에서 출몰`} dim />
        ))}
        <Text style={{ color: t.sub, fontSize: 12 }}>잡지 말고 목격만. 지형·시간 따라 나옴.</Text>
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 12, gap: 12, paddingBottom: 24 },
  quest: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 130 },
  col: { alignItems: 'center', gap: 4, flex: 1 },
  bar: { width: 16, borderRadius: 4 },
});
