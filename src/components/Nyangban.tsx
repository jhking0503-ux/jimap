import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { NYANGBAN_FACES, type Mood } from '../character/faces';
import { useTheme } from '../theme';

const SHOW_MS = 3500; // 말풍선은 3.5초만
const IDLE_MIN_MS = 25_000; // 가끔 혼자 툭 (25~45초마다)
const IDLE_MAX_MS = 45_000;

/** 짧게 툭 던지고 사라지는 깐족 냥반. 누르면 한마디 */
export function Nyangban({
  mood,
  line,
  size = 64,
  align = 'center',
  fullness = null,
  lineId = 0,
  onIdle,
  onTap,
  badge,
}: {
  mood: Mood;
  line: string;
  lineId?: number;
  onIdle: () => string;
  onTap: () => string;
  badge?: string;
  size?: number;
  align?: 'center' | 'right';
  fullness?: number | null;
}) {
  const t = useTheme();
  const [said, setSaid] = useState<string | null>(line);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const say = (text: string) => {
    setSaid(text);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setSaid(null), SHOW_MS);
  };

  // 상황이 바뀌면(배고픔, 도착 등) 한 번 말한다
  useEffect(() => {
    if (line) say(line);
  }, [line, lineId]);

  // 가끔 혼자 깐족
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    const loop = () => {
      id = setTimeout(() => {
        say(onIdle());
        loop();
      }, IDLE_MIN_MS + Math.random() * (IDLE_MAX_MS - IDLE_MIN_MS));
    };
    loop();
    return () => {
      clearTimeout(id);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const right = align === 'right';
  return (
    <View style={{ alignItems: right ? 'flex-end' : 'center' }} pointerEvents="box-none">
      {said ? (
        <View style={[styles.bubble, { backgroundColor: t.bubble }]} pointerEvents="none">
          <Text style={[styles.line, { color: t.onBubble }]} numberOfLines={5}>
            {wrapLine(said)}
          </Text>
          <View style={[styles.tail, { borderTopColor: t.bubble }, right && { alignSelf: 'flex-end', right: size / 2 - 6 }]} />
        </View>
      ) : (
        <View style={styles.bubbleSpace} />
      )}
      <Pressable
        onPress={() => say(onTap())}
        accessibilityRole="button"
        accessibilityLabel="골목 냥반, 누르면 한마디"
        hitSlop={8}
      >
        <Image source={{ uri: NYANGBAN_FACES[mood] }} style={{ width: size, height: size }} />
        {badge ? <Text style={[styles.badge, { fontSize: size / 4 }]}>{badge}</Text> : null}
      </Pressable>
      {fullness != null && (
        <View style={[styles.gauge, { width: size, backgroundColor: t.border }]} accessibilityLabel={`배부름 ${fullness}`}>
          <View style={{ width: `${fullness}%`, height: '100%', backgroundColor: fullness < 30 ? t.stamp : t.lime }} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, width: 160, marginBottom: 6, alignItems: 'center' },
  bubbleSpace: { height: 30 },
  line: { fontSize: 12, lineHeight: 16, fontWeight: '600', textAlign: 'center', flexShrink: 1 },
  tail: {
    position: 'absolute', bottom: -6, alignSelf: 'center', width: 0, height: 0,
    borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 6,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
  },
  badge: { position: 'absolute', right: -4, bottom: -2 },
  gauge: { height: 5, borderRadius: 3, overflow: 'hidden', marginTop: 4 },
});

/** 문장마다 줄바꿈 + 한 줄이 너무 길면 띄어쓰기에서 끊는다 (말풍선이 가로로 길어지지 않게) */
export function wrapLine(text: string, max = 11): string {
  return text
    .replace(/([.?!…~])\s+/g, '$1\n')
    .split('\n')
    .map((sentence) => {
      if (sentence.length <= max) return sentence;
      const out: string[] = [];
      let cur = '';
      for (const w of sentence.split(' ')) {
        if (cur && (cur + ' ' + w).length > max) {
          out.push(cur);
          cur = w;
        } else cur = cur ? cur + ' ' + w : w;
      }
      if (cur) out.push(cur);
      return out.join('\n');
    })
    .join('\n');
}
