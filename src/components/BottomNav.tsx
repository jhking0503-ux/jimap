import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

const TABS = ['지도', '냥반', '소문', '내 장소'] as const;

/** 하단 탭. 지금은 지도만 동작, 나머지는 준비 중 */
export function BottomNav({ bottomInset }: { bottomInset: number }) {
  const t = useTheme();
  return (
    <View style={[styles.nav, { backgroundColor: t.bg, borderTopColor: t.border, paddingBottom: Math.max(bottomInset, 12) }]}>
      {TABS.map((name, i) => {
        const active = i === 0;
        return (
          <Pressable
            key={name}
            disabled={!active}
            accessibilityRole="tab"
            accessibilityState={{ selected: active, disabled: !active }}
            style={[styles.tab, active && { backgroundColor: t.lime }]}
          >
            <Text style={[styles.label, { color: active ? t.onLime : t.sub }]}>{name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', gap: 6, paddingHorizontal: 10, paddingTop: 8, borderTopWidth: 1 },
  tab: { flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 13, fontWeight: '600' },
});
