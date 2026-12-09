import { Image, StyleSheet, Text, View } from 'react-native';
import { NYANGBAN_FACES, type Mood } from '../character/faces';
import { useTheme } from '../theme';

export function Nyangban({ mood, line, size = 140 }: { mood: Mood; line: string; size?: number }) {
  const t = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={[styles.bubble, { backgroundColor: t.bubble }]}>
        <Text style={[styles.line, { color: t.onBubble }]}>{line}</Text>
        <View style={[styles.tail, { borderTopColor: t.bubble }]} />
      </View>
      <Image
        source={{ uri: NYANGBAN_FACES[mood] }}
        style={{ width: size, height: size }}
        accessibilityLabel="골목 냥반"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  bubble: { borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10, maxWidth: 280, marginBottom: 10 },
  line: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  tail: {
    position: 'absolute', bottom: -8, alignSelf: 'center', width: 0, height: 0,
    borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 8,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
  },
});
