import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { ART_RATIO, YARD_ART } from './yardArt';
import { ItemArt } from './ItemArt';
import { STAND, STAND_RATIO } from './standArt';

/**
 * 냥반 마당: 방·마당 그림 위를 작은 냥반이 돌아다닌다. 소품을 누르면 기능으로 이어진다.
 * 좌표는 원본 그림 픽셀(1013×1165) 기준. 화면 폭에 맞춰 k배.
 */
const ART_W = 1013;
const CAT_W = 210; // 원본 기준 몸판 캔버스 폭 (몸은 그 2/3쯤)

export type Expr = 'mwonya' | 'hungry' | 'sleepy' | 'sulky' | 'secret_happy' | 'angry';
export type Spot = { id: string; x: number; y: number };

/** 냥반이 머무는 자리 (발 위치). 방석이 집 */
const SPOTS: Spot[] = [
  { id: 'cushion', x: 492, y: 560 },
  { id: 'bowl', x: 280, y: 628 },
  { id: 'shelf', x: 640, y: 560 },
  { id: 'pouf', x: 590, y: 612 },
  { id: 'steps', x: 560, y: 790 },
  { id: 'yard', x: 640, y: 880 },
];

/** 누를 수 있는 소품 (원본 픽셀 사각형) */
export const PROPS = [
  { id: 'gat', label: '갓걸이', x: 160, y: 205, w: 120, h: 170 },
  { id: 'radio', label: '라디오', x: 305, y: 250, w: 110, h: 130 },
  { id: 'vase', label: '꽃병', x: 415, y: 250, w: 75, h: 120 },
  { id: 'window', label: '창문', x: 495, y: 165, w: 200, h: 205 },
  { id: 'mailbox', label: '우체통', x: 715, y: 295, w: 100, h: 120 },
  { id: 'bedding', label: '이불 궤', x: 70, y: 425, w: 220, h: 225 },
  { id: 'jar', label: '장독 선반', x: 630, y: 395, w: 185, h: 185 },
  { id: 'bowl', label: '밥그릇', x: 205, y: 640, w: 105, h: 70 },
  { id: 'table', label: '찻상', x: 300, y: 570, w: 190, h: 135 },
  { id: 'pouf', label: '방석', x: 545, y: 570, w: 95, h: 75 },
  { id: 'laundry', label: '빨랫줄', x: 720, y: 640, w: 160, h: 135 },
  { id: 'tree', label: '나무', x: 805, y: 440, w: 200, h: 260 },
  { id: 'lantern', label: '석등', x: 380, y: 750, w: 90, h: 235 },
  { id: 'gate', label: '대문', x: 480, y: 820, w: 170, h: 280 },
] as const;
export type PropId = (typeof PROPS)[number]['id'];

type Props = {
  width: number;
  away: boolean;
  /** 가만히 있을 때 표정 (상태로 정함) */
  expr: Expr;
  line: string;
  lineId: number;
  onPet: () => void;
  onProp: (id: PropId) => void;
  onNote: () => void;
  note?: string | null;
  /** 낀 꾸미기 (슬롯 → 아이템 id). 머리(갓)는 그림에 이미 있음 */
  equipped?: Partial<Record<'head' | 'neck' | 'body' | 'hand' | 'back', string>>;
};

/** 그림이 아직 없는 꾸미기를 겹쳐 그릴 자리 (몸판 캔버스 비율: 가운데 x, y, 크기) */
const WEAR = { neck: [0.53, 0.6, 0.18], hand: [0.3, 0.74, 0.2], back: [0.8, 0.6, 0.22] } as const;
/** 몸판 그림이 있는 꾸미기 */
const LAYERED = new Set(['gat', 'scarf', 'vest', 'fan']);

export function YardScene({ width, away, expr, line, lineId, onPet, onProp, onNote, note, equipped = {} }: Props) {
  const k = width / ART_W;
  const height = width / ART_RATIO.room;
  const catW = CAT_W * k;

  const [pos] = useState(() => new Animated.ValueXY({ x: SPOTS[0].x, y: SPOTS[0].y }));
  const [bob] = useState(() => new Animated.Value(0));
  const [pose, setPose] = useState<{ walking: boolean; right: boolean; react: Expr | null }>({ walking: false, right: false, react: null });
  const at = useRef<Spot>(SPOTS[0]);
  const pets = useRef<number[]>([]);

  // 돌아다니기: 5~12초 쉬고 다음 자리로 걸어감. 방석을 제일 좋아함. 졸리면 방석에서 안 움직임
  useEffect(() => {
    if (away) return;
    let timer: ReturnType<typeof setTimeout>;
    let alive = true;
    const loop = () => {
      timer = setTimeout(
        () => {
          if (!alive) return;
          if (expr === 'sleepy' && at.current.id === 'cushion') return loop();
          const pool = [SPOTS[0], ...SPOTS.filter((s) => s.id !== at.current.id)];
          const next = expr === 'sleepy' ? SPOTS[0] : pool[Math.floor(Math.random() * pool.length)];
          if (next.id === at.current.id) return loop();
          const dist = Math.hypot(next.x - at.current.x, next.y - at.current.y);
          setPose({ walking: true, right: next.x > at.current.x, react: null });
          const walkBob = Animated.loop(
            Animated.sequence([
              Animated.timing(bob, { toValue: -4, duration: 160, useNativeDriver: true }),
              Animated.timing(bob, { toValue: 0, duration: 160, useNativeDriver: true }),
            ]),
          );
          walkBob.start();
          Animated.timing(pos, { toValue: { x: next.x, y: next.y }, duration: (dist / 70) * 1000, easing: Easing.linear, useNativeDriver: true }).start(({ finished }) => {
            walkBob.stop();
            bob.setValue(0);
            if (finished) at.current = next;
            if (alive) {
              setPose((p) => ({ ...p, walking: false }));
              loop();
            }
          });
        },
        5000 + Math.random() * 7000,
      );
    };
    loop();
    return () => {
      alive = false;
      clearTimeout(timer);
      pos.stopAnimation((v) => {
        // 멈춘 자리 기억 (가까운 자리로)
        at.current = SPOTS.reduce((a, s) => (Math.hypot(s.x - v.x, s.y - v.y) < Math.hypot(a.x - v.x, a.y - v.y) ? s : a), SPOTS[0]);
      });
    };
  }, [away, expr, pos, bob]);

  // 말풍선: 새 말이 오면 3.5초
  const [bubble, setBubble] = useState<string | null>(null);
  useEffect(() => {
    if (!line) return;
    setBubble(line);
    const id = setTimeout(() => setBubble(null), 3500);
    return () => clearTimeout(id);
  }, [line, lineId]);

  const pet = () => {
    // 1분에 5번 넘게 만지면 짜증
    const now = Date.now();
    pets.current = [...pets.current.filter((t) => now - t < 60_000), now];
    const react: Expr = pets.current.length > 5 ? 'angry' : 'secret_happy';
    setPose((p) => ({ ...p, react }));
    setTimeout(() => setPose((p) => (p.react === react ? { ...p, react: null } : p)), 2500);
    onPet();
  };

  const face: Expr = pose.react ?? expr;
  const imgW = catW;
  const imgH = imgW / STAND_RATIO;
  // 발 위치 → 그림 왼쪽 위
  const left = Animated.subtract(Animated.multiply(pos.x, k), imgW / 2);
  const top = Animated.subtract(Animated.multiply(pos.y, k), imgH * 0.97);
  const layer = (uri: string, key: string) => <Image key={key} source={{ uri }} style={[StyleSheet.absoluteFill, { width: imgW, height: imgH }]} />;
  const wear = (slot: 'neck' | 'hand' | 'back', id: string) => {
    if (LAYERED.has(id)) return null;
    const [fx, fy, fs] = WEAR[slot];
    const sz = imgW * fs;
    return (
      <View key={slot} pointerEvents="none" style={{ position: 'absolute', left: imgW * fx - sz / 2, top: imgH * fy - sz / 2 }}>
        <ItemArt id={id} size={sz} />
      </View>
    );
  };

  return (
    <View style={{ width, height }}>
      <Image source={{ uri: YARD_ART.room }} style={{ width, height }} />
      {PROPS.map((p) => (
        <Pressable
          key={p.id}
          onPress={() => onProp(p.id)}
          accessibilityRole="button"
          accessibilityLabel={p.label}
          style={{ position: 'absolute', left: p.x * k, top: p.y * k, width: p.w * k, height: p.h * k }}
        />
      ))}
      {away ? (
        // 가출: 빈 방석에 쪽지
        <Pressable onPress={onNote} accessibilityLabel="냥반 쪽지" style={[styles.note, { left: 492 * k - 22, top: 560 * k - 34 }]}>
          <Text style={{ fontSize: 30 }}>📜</Text>
        </Pressable>
      ) : (
        <Animated.View style={[styles.cat, { width: imgW, height: imgH, transform: [{ translateX: left }, { translateY: Animated.add(top, bob) }] }]}>
          <Pressable onPress={pet} accessibilityLabel="냥반 쓰다듬기" style={StyleSheet.absoluteFill}>
            {equipped.back ? wear('back', equipped.back) : null}
            {layer(STAND[face], 'body')}
            {equipped.body === 'vest' ? layer(STAND.vest, 'vest') : null}
            {equipped.neck === 'scarf' ? layer(STAND.scarf, 'scarf') : null}
            {equipped.neck ? wear('neck', equipped.neck) : null}
            {equipped.head === 'gat' ? layer(STAND.ribbon, 'ribbon') : null}
            {equipped.hand === 'fan' ? layer(STAND.fan, 'fan') : null}
            {equipped.hand ? wear('hand', equipped.hand) : null}
            {equipped.head === 'gat' ? layer(STAND.gat, 'gat') : null}
          </Pressable>
          {bubble ? (
            <View pointerEvents="none" style={[styles.bubble, { bottom: imgH + 2 }]}>
              <Text style={styles.bubbleText}>{bubble}</Text>
            </View>
          ) : null}
        </Animated.View>
      )}
      {away && note ? (
        <View pointerEvents="none" style={[styles.bubble, styles.noteBubble, { left: 492 * k - 80, top: 560 * k - 90 }]}>
          <Text style={styles.bubbleText}>{note}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cat: { position: 'absolute', left: 0, top: 0, alignItems: 'center' },
  note: { position: 'absolute', width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  bubble: {
    position: 'absolute',
    width: 150,
    alignSelf: 'center',
    backgroundColor: '#FCF3EC',
    borderColor: '#30231E',
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  noteBubble: { width: 160 },
  bubbleText: { color: '#30231E', fontSize: 12, fontWeight: '700', textAlign: 'center' },
});
