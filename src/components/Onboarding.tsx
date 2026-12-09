import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NYANGBAN_FACES } from '../character/faces';
import { QUESTIONS, type Profile } from '../character/profile';
import { useTheme } from '../theme';

/**
 * 냥반이 하나씩 묻는 가입 질문. 전부 건너뛰기 가능, 답은 이 폰에만 저장.
 * 개인정보(이름·생일·성별·연락처·주소·건강)는 묻지 않는다.
 */
export function Onboarding({ initial, onDone }: { initial: Profile; onDone: (p: Profile) => void }) {
  const t = useTheme();
  const [i, setI] = useState(0);
  const [p, setP] = useState<Profile>(initial);
  const q = QUESTIONS[i];
  const last = i === QUESTIONS.length - 1;
  const finish = (np: Profile) => onDone({ ...np, asked: true });
  const next = (np: Profile) => (last ? finish(np) : (setP(np), setI(i + 1)));

  const chosen = (v: string) => (q.multi ? (p.likes ?? []).includes(v as never) : p[q.key] === v);
  const pick = (v: string) => {
    if (q.key === 'likes') {
      const cur = p.likes ?? [];
      const likes = cur.includes(v as never) ? cur.filter((x) => x !== v) : [...cur, v as never];
      setP({ ...p, likes });
      return;
    }
    next({ ...p, [q.key]: v });
  };

  return (
    <View style={[styles.wrap, { backgroundColor: t.bg }]}>
      <ScrollView contentContainerStyle={styles.inner}>
        <Text style={[styles.step, { color: t.sub }]}>
          {i + 1} / {QUESTIONS.length}
        </Text>
        <View style={[styles.bubble, { backgroundColor: t.bubble }]}>
          <Text style={[styles.ask, { color: t.onBubble }]}>{q.ask}</Text>
        </View>
        <Image source={{ uri: NYANGBAN_FACES[i === 0 ? 'base' : i === QUESTIONS.length - 1 ? 'early' : 'base'] }} style={styles.face} />
        <View style={styles.chips}>
          {q.options.map((o) => {
            const on = chosen(o.value);
            return (
              <Pressable
                key={o.value}
                onPress={() => pick(o.value)}
                style={[styles.chip, { borderColor: on ? t.lime : t.border, backgroundColor: on ? t.lime : t.card }]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
              >
                <Text style={[styles.chipText, { color: on ? t.onLime : t.text }]}>{o.label}</Text>
              </Pressable>
            );
          })}
        </View>
        {q.multi && (
          <Pressable style={[styles.primary, { backgroundColor: t.lime }]} onPress={() => next(p)}>
            <Text style={[styles.primaryText, { color: t.onLime }]}>다 골랐다</Text>
          </Pressable>
        )}
        <View style={styles.row}>
          <Pressable onPress={() => next(p)} hitSlop={8}>
            <Text style={[styles.link, { color: t.sub }]}>이건 건너뛰기</Text>
          </Pressable>
          <Pressable onPress={() => finish(p)} hitSlop={8}>
            <Text style={[styles.link, { color: t.sub }]}>다 건너뛰기</Text>
          </Pressable>
        </View>
        <Text style={[styles.note, { color: t.sub }]}>
          답은 이 폰에만 저장돼요. 이름·생일·성별·연락처·주소는 묻지 않아요. 냥반 탭에서 언제든 바꿀 수 있어요.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 20 },
  inner: { padding: 24, paddingTop: 90, alignItems: 'center', gap: 16 },
  step: { fontSize: 12 },
  bubble: { borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10 },
  ask: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
  face: { width: 120, height: 120 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' },
  chipText: { fontSize: 15, fontWeight: '600' },
  primary: { borderRadius: 14, minHeight: 48, paddingHorizontal: 28, justifyContent: 'center' },
  primaryText: { fontSize: 16, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 24, marginTop: 4 },
  link: { fontSize: 14, textDecorationLine: 'underline' },
  note: { fontSize: 12, textAlign: 'center', marginTop: 8 },
});
