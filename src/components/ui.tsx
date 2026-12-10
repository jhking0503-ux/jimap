import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

/** 탭 화면들이 같이 쓰는 작은 조각들 */
export function Section({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={[s.section, { backgroundColor: t.card, borderColor: t.border, borderWidth: t.lineW }]}>
      <View style={s.head}>
        <Text style={[s.title, { color: t.text }]}>{title}</Text>
        {right}
      </View>
      {children}
    </View>
  );
}

export function Bar({ label, value, max = 100, color, hint }: { label: string; value: number; max?: number; color?: string; hint?: string }) {
  const t = useTheme();
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <View style={{ gap: 4 }}>
      <View style={s.head}>
        <Text style={[s.small, { color: t.sub }]}>{label}</Text>
        <Text style={[s.small, { color: t.text }]}>{hint ?? `${Math.round(value)}`}</Text>
      </View>
      <View style={[s.track, t.lineW > 1 ? { backgroundColor: t.bg, borderColor: t.border, borderWidth: 1.5, height: 12, borderRadius: 6 } : { backgroundColor: t.border }]}>
        <View style={{ width: `${pct}%`, height: '100%', backgroundColor: color ?? t.lime }} />
      </View>
    </View>
  );
}

export function Btn({ label, onPress, primary, disabled }: { label: string; onPress: () => void; primary?: boolean; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={[s.btn, { backgroundColor: primary ? t.lime : t.bg, borderColor: t.border, borderWidth: t.lineW, opacity: disabled ? 0.4 : 1 }]}
    >
      <Text style={[s.btnText, { color: primary ? t.onLime : t.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Line({ left, right, dim }: { left: string; right?: string; dim?: boolean }) {
  const t = useTheme();
  return (
    <View style={s.head}>
      <Text style={[s.body, { color: dim ? t.sub : t.text, flexShrink: 1 }]}>{left}</Text>
      {right ? <Text style={[s.body, { color: t.sub }]}>{right}</Text> : null}
    </View>
  );
}

export const ui = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});

const s = StyleSheet.create({
  section: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '800' },
  small: { fontSize: 12 },
  body: { fontSize: 14 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  btn: { borderRadius: 12, borderWidth: 1, minHeight: 44, paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center' },
  btnText: { fontSize: 14, fontWeight: '700' },
});
