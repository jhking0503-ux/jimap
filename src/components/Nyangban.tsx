import { Image, StyleSheet, Text, View } from 'react-native';
import { NYANGBAN_FACES, type Mood } from '../character/faces';
import { useTheme } from '../theme';

export function Nyangban({
  mood,
  line,
  size = 140,
  align = 'center',
  fullness = null,
}: {
  mood: Mood;
  line: string;
  size?: number;
  align?: 'center' | 'right';
  fullness?: number | null;
}) {
  const t = useTheme();
  return (
    <View style={{ alignItems: align === 'right' ? 'flex-end' : 'center' }}>
      <View style={[styles.bubble, { backgroundColor: t.bubble }]}>
        <Text style={[styles.line, { color: t.onBubble }]}>{line}</Text>
        <View style={[styles.tail, { borderTopColor: t.bubble }, align === 'right' && { alignSelf: 'flex-end', right: size / 2 - 8 }]} />
      </View>
      <Image
        source={{ uri: NYANGBAN_FACES[mood] }}
        style={{ width: size, height: size }}
        accessibilityLabel="골목 냥반"
      />
      {fullness != null && (
        <View style={[styles.gauge, { width: size, backgroundColor: t.border }]} accessibilityLabel={`배부름 ${fullness}`}>
          <View style={{ width: `${fullness}%`, height: '100%', backgroundColor: fullness < 30 ? t.stamp : t.lime }} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7, maxWidth: 220, marginBottom: 8 },
  gauge: { height: 5, borderRadius: 3, overflow: 'hidden', marginTop: 4 },
  line: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
  tail: {
    position: 'absolute', bottom: -8, alignSelf: 'center', width: 0, height: 0,
    borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 8,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
  },
});
