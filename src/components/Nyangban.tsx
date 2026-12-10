import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { NYANGBAN_FACES, type Mood } from '../character/faces';
import { useTheme } from '../theme';

const BUBBLE_W = 160;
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
  anchor,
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
  /** 냥반 상자의 화면 위치. 주면 말풍선이 화면 밖으로 안 나가게 위/아래·좌우를 바꾼다 */
  anchor?: { x: number; y: number; w: number; h: number } | null;
}) {
  const win = useWindowDimensions();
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
  // 말풍선 자리: 냥반 상자 기준 절대 위치. 화면 위쪽이면 아래로, 좌우 끝이면 안쪽으로 민다
  const boxW = anchor?.w ?? size;
  const catX = right ? boxW - size / 2 : boxW / 2; // 상자 안에서 냥반 가운데
  const below = !!anchor && anchor.y < 190;
  let left = catX - BUBBLE_W / 2;
  if (anchor) left = Math.max(8 - anchor.x, Math.min(win.width - 8 - BUBBLE_W - anchor.x, left));
  const tailX = Math.max(10, Math.min(BUBBLE_W - 22, catX - left - 6));
  return (
    <View style={{ alignItems: right ? 'flex-end' : 'center' }} pointerEvents="box-none">
      {said ? (
        <View
          style={[styles.bubble, { backgroundColor: t.bubble, left }, below ? { top: size + 14 } : { bottom: size + 14 }]}
          pointerEvents="none"
        >
          <Text style={[styles.line, { color: t.onBubble }]} numberOfLines={5}>
            {wrapLine(said)}
          </Text>
          <View
            style={[
              styles.tail,
              { left: tailX },
              below ? { top: -6, borderBottomWidth: 6, borderBottomColor: t.bubble } : { bottom: -6, borderTopWidth: 6, borderTopColor: t.bubble },
            ]}
          />
        </View>
      ) : null}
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
  bubble: { position: 'absolute', zIndex: 5, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, width: BUBBLE_W, alignItems: 'center' },
  line: { fontSize: 12, lineHeight: 16, fontWeight: '600', textAlign: 'center', flexShrink: 1 },
  tail: {
    position: 'absolute', width: 0, height: 0,
    borderLeftWidth: 6, borderRightWidth: 6,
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
