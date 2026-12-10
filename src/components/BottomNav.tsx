import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

export const TABS = ['마당', '밖', '소문', '내 장소'] as const;
export type Tab = (typeof TABS)[number];

/** 하단 탭. 마당(냥반 키우기, 첫 화면) / 밖(지도) / 소문(퀘스트·날씨) / 내 장소(도장·임장) */
export function BottomNav({ bottomInset, tab, onTab, dot }: { bottomInset: number; tab: Tab; onTab: (t: Tab) => void; dot?: Partial<Record<Tab, boolean>> }) {
  const t = useTheme();
  return (
    <View style={[styles.nav, { backgroundColor: t.bg, borderTopColor: t.border, paddingBottom: Math.max(bottomInset, 12) }]}>
      {TABS.map((name) => {
        const active = name === tab;
        return (
          <Pressable
            key={name}
            onPress={() => onTab(name)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.tab, active && { backgroundColor: t.lime }]}
          >
            <Text style={[styles.label, { color: active ? t.onLime : t.sub }]}>{name}</Text>
            {dot?.[name] && !active ? <View style={[styles.dot, { backgroundColor: t.stamp }]} /> : null}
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
  dot: { position: 'absolute', top: 8, right: 14, width: 7, height: 7, borderRadius: 4 },
});
