import AsyncStorage from '@react-native-async-storage/async-storage';
import { localDateKey } from '../utils/date';

/**
 * 일일 퀘스트 3개. 첫 번째는 항상 "착한 일"(필수).
 * 착한 일은 걷는 길 안의 작은 선행이라 산책하다 보면 하게 된다. 강요·죄책감 대신 냥반 깐족과 보상.
 * 확인이 되는 건 자동 완료, 안 되는 건 "했다"로 지운다. 증거는 안 받지만 냥반이 의심한다.
 * 정황(산책 중인지, 오늘 얼마나 걸었는지)으로 의심 강도만 바뀐다. 집에서 지우면 보상 절반.
 */
export type QuestCtx = { steps: number; checkins: number; pickups: number; farmed: number; earlyWalk: boolean };
export type Quest = {
  id: string;
  title: string;
  nudge: string; // 냥반이 꼬드기는 말
  good?: boolean; // 착한 일
  auto?: (c: QuestCtx) => boolean; // 없으면 스스로 "했다"
};

const GOOD: Quest[] = [
  { id: 'g-pick', title: '길에서 쓰레기 하나 줍기', nudge: '산책하다 하나만. 줍줍: 찍고, 줍고, 찍고.', good: true, auto: (c) => c.pickups >= 1 },
  { id: 'g-buy', title: '동네 가게에서 하나 사기', nudge: '노포 붕어빵 하나면 동네가 산다.', good: true },
  { id: 'g-thanks', title: '사장님께 "잘 먹었습니다"', nudge: '인사는 공짜다. 체통은 덤이다.', good: true },
  { id: 'g-stairs', title: '엘리베이터 말고 계단', nudge: '계단은 무료 헬스장이다.', good: true },
  { id: 'g-tumbler', title: '텀블러로 커피 사기', nudge: '컵 하나 덜 버리면 동네가 웃는다.', good: true },
  { id: 'g-flyer', title: '바닥 전단지 두 장 줍기', nudge: '두 장이면 멸치 재료도 된다.', good: true, auto: (c) => c.pickups >= 2 },
];

const WALK: Quest[] = [
  { id: 'w-3000', title: '3,000보 걷기', nudge: '천천히 3천. 뛰지 마라.', auto: (c) => c.steps >= 3000 },
  { id: 'w-6000', title: '6,000보 걷기', nudge: '6천이면 간식 두 개다.', auto: (c) => c.steps >= 6000 },
  { id: 'w-place', title: '동네 장소 한 곳 들르기', nudge: '지도에 파란 점. 가면 도장.', auto: (c) => c.checkins >= 1 },
  { id: 'w-farm', title: '파밍 포인트 2곳 밟기', nudge: '반짝이 두 개. 동선 안에 있다.', auto: (c) => c.farmed >= 2 },
  { id: 'w-early', title: '아침 9시 전에 나가기', nudge: '뛸 바엔 일찍 나온다.', auto: (c) => c.earlyWalk },
];

/** 날짜로 정해지는 의사난수 (같은 날엔 같은 퀘스트) */
function seeded(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function todaysQuests(date = localDateKey()): Quest[] {
  const r = seeded(date);
  const good = GOOD[Math.floor(r() * GOOD.length)];
  // 걸음 퀘스트(3천·6천)는 하루에 하나만
  const shuffled = [...WALK].sort(() => r() - 0.5);
  const walk = shuffled.filter((q, i) => !(q.id.startsWith('w-') && /\d/.test(q.id) && shuffled.slice(0, i).some((x) => /\d/.test(x.id)))).slice(0, 2);
  return [good, ...walk];
}

/** 보상: 착한 일 경험치 30·인지도 5·체통 15, 일반 15. 모두 간식 하나 */
export const REWARD = { good: { xp: 30, fame: 5, dignity: 15 }, normal: { xp: 15, fame: 0, dignity: 0 } };

const key = () => `quests:${localDateKey()}`;
export async function loadDone(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(key());
  return raw ? (JSON.parse(raw) as string[]) : [];
}
export const saveDone = (ids: string[]) => AsyncStorage.setItem(key(), JSON.stringify(ids));

/** 착한 일을 스스로 지울 때 냥반의 의심. 놀리는 대상은 유저의 "주장"뿐, 비하 없이 */
const DOUBT = {
  low: ['흠. 믿어 주마. 이번만.', '걸으면서 했다니 정황은 맞다.', '…진짜냐. 눈빛은 착하구나.'],
  mid: ['진짜 했냐? 표정이 수상하다.', '증거는 없다. 양심만 있다.', '착한 일 했다는 양아치 많이 봤다.'],
  high: ['집에서 착한 일? 양아치 냄새가 난다.', '소파에서 선행이라. 주옥같구나.', '거짓이면 갓 벗는다. 너 말고 내가.'],
};

export function doubt(tracking: boolean, steps: number): { line: string; level: 'low' | 'mid' | 'high'; rate: number } {
  const level = tracking ? 'low' : steps >= 1000 ? 'mid' : 'high';
  const pool = DOUBT[level];
  return { line: pool[Math.floor(Math.random() * pool.length)], level, rate: level === 'high' ? 0.5 : 1 };
}
