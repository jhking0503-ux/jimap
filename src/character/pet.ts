import { kv } from '../storage/kv';
import { localDateKey } from '../utils/date';
import { FOUND_LINES, pickHide, type Hide } from './hideSeek';

/**
 * 다마고치 냥반. 전부 이 폰에만 저장. 밥(배부름, hunger.ts)은 여전히 밖에서만 찬다.
 *
 * 스탯
 * - 배부름 0~100: 시간당 -4. 걸음·장소 방문으로만 참 (hunger.ts)
 * - 기분 0~100: 시간당 -2. 쓰다듬기 +6(한 시간 3번까지, 넘으면 -3), 간식 +15, 체크인 +10, 퀘스트 +10
 * - 체통 0~100: 시간당 -1. 쓰다듬으면 -2, 아침 9시 전 산책 +20, 체크인·줍줍 +5~10, 착한 일 +15
 * - 친밀도(누적): 쓰다듬기 +1(하루 5), 간식 +2, 체크인 +3. 집에서도 오르지만 레벨은 안 오름
 * - 동네 인지도(누적): 새 장소 +10, 재방문 +2, 착한 일 +5, 줍줍 +1. 나중에 사장님 혜택 기준
 * - 경험치·레벨: 밖에서 한 일로만. 기분 30 미만(삐짐)이면 경험치 절반, 체통 80 이상이면 1.2배
 *
 * 삐짐: 기분 30 미만. 가출: 배부름 0이고 기분 15 미만이 12시간 → 산책 500보나 체크인하면 돌아옴
 */

// ---------- 레벨 ----------
export const XP = { per100Steps: 1, stepsDailyCap: 150, checkin: 20, newPlace: 30, goodDeed: 30, quest: 15, pickup: 10, farm: 5 };
export const MAX_LEVEL = 50;
/** L에서 L+1로 가는 데 필요한 경험치 */
export const needFor = (level: number) => 40 + 20 * level;

export function levelOf(xp: number): { level: number; into: number; need: number } {
  let level = 1;
  let left = xp;
  while (level < MAX_LEVEL && left >= needFor(level)) {
    left -= needFor(level);
    level++;
  }
  return { level, into: left, need: needFor(level) };
}

export type Stage = { name: string; from: number; size: number; line: string };
/** 성장 단계: 홈에서 몸집이 커지고, 한마디가 달라진다 */
export const STAGES: Stage[] = [
  { name: '새끼냥', from: 1, size: 56, line: '갓이 커서 앞이 안 보인다. 길 안내해라.' },
  { name: '골목대장', from: 10, size: 64, line: '이 골목에서 냥반 모르면 간첩이다.' },
  { name: '동네 유지', from: 25, size: 72, line: '사장님들이 먼저 인사한다. 체통 지켜라.' },
  { name: '동네 원로', from: 40, size: 80, line: '이 동네 일은 다 내 손을 거쳤다.' },
];
export const stageOf = (level: number) => [...STAGES].reverse().find((s) => level >= s.from)!;

// ---------- 꾸미기 (슬롯은 나중에 옷장으로 확장) ----------
export type Slot = 'head' | 'neck' | 'body' | 'hand' | 'back';
export const SLOT_NAMES: Record<Slot, string> = { head: '머리', neck: '목', body: '몸', hand: '손', back: '등' };
export type Item = { id: string; slot: Slot; name: string; emoji: string; story: string; level?: number; craft?: Partial<Record<Mat, number>> };
export const ITEMS: Item[] = [
  { id: 'gat', slot: 'head', name: '큰 갓', emoji: '🎩', level: 1, story: '처음부터 쓴 것. 몰락해도 갓은 크다.' },
  { id: 'fan', slot: 'hand', name: '합죽선', emoji: '🪭', level: 3, story: '더울 때 부치고, 잔소리할 때 접는다.' },
  { id: 'bell', slot: 'neck', name: '병뚜껑 방울', emoji: '🔔', craft: { 병뚜껑: 4 }, story: '주운 병뚜껑으로 만들었다. 소리는 싸구려다.' },
  { id: 'scarf', slot: 'neck', name: '파란 목도리', emoji: '🧣', craft: { 전단지: 3, 폐지: 2 }, story: '전단지 팔아 산 털실. 느좋 할매 솜씨.' },
  { id: 'vest', slot: 'body', name: '꽃무늬 조끼', emoji: '🌼', level: 1, story: '할매가 떠 준 조끼. 꽃무늬는 내 취향 아님.' },
  { id: 'glasses', slot: 'hand', name: '돋보기', emoji: '🔍', level: 12, story: '가게 원산지 볼 때 쓴다. 감다살한테 빌린 거.' },
  { id: 'lantern', slot: 'back', name: '청사초롱', emoji: '🏮', level: 20, story: '밤산책용. 큰길만 비춘다.' },
  { id: 'kerchief', slot: 'neck', name: '가출 손수건', emoji: '🧺', story: '가출 때 찾아와 준 날 받음. 주웠다고 우긴다.' },
  { id: 'seal', slot: 'back', name: '동네 인장', emoji: '🔖', level: 40, story: '동네 원로만 찍는 도장. 함부로 안 준다.' },
];

// ---------- 간식·재료 ----------
export type Snack = '츄르' | '붕어빵' | '멸치' | '호떡' | '군고구마';
export const SNACKS: Snack[] = ['츄르', '붕어빵', '멸치', '호떡', '군고구마'];
/** 파밍 재료. 줍줍(플로깅)과 지도 파밍 포인트에서 나온다 */
export type Mat = '병뚜껑' | '폐지' | '빈 캔' | '전단지';
export const MATS: Mat[] = ['병뚜껑', '폐지', '빈 캔', '전단지'];
/** 냥반 공방: 주운 재료로 간식을 만든다 (반전: 쓰레기가 간식이 됨) */
export const RECIPES: { snack: Snack; need: Partial<Record<Mat, number>> }[] = [
  { snack: '츄르', need: { 병뚜껑: 3 } },
  { snack: '붕어빵', need: { 폐지: 3 } },
  { snack: '호떡', need: { '빈 캔': 2, 병뚜껑: 1 } },
  { snack: '멸치', need: { 전단지: 3 } },
  { snack: '군고구마', need: { 폐지: 2, '빈 캔': 2 } },
];

export type PetState = {
  mood: number;
  dignity: number;
  bond: number;
  fame: number;
  xp: number;
  updatedAt: number;
  day: string; // 하루 제한을 세는 날짜
  stepXp: number; // 오늘 걸음으로 받은 경험치
  bondPets: number; // 오늘 쓰다듬어서 얻은 친밀도
  snackSteps: number; // 오늘 간식으로 바꾼 걸음 (3,000보 단위)
  earlyBonusDay: string | null;
  pets: number[]; // 최근 1시간 쓰다듬은 시각
  snacks: Partial<Record<Snack, number>>;
  mats: Partial<Record<Mat, number>>;
  owned: string[]; // 만들어서 가진 꾸미기
  equipped: Partial<Record<Slot, string>>;
  pickups: number[]; // 오늘 "줍줍" 누른 시각
  farmed: string[]; // 오늘 밟은 파밍 포인트 id
  places: string[]; // 가 본 장소 (인지도·새 장소 보너스)
  lowSince: number | null;
  away: boolean; // 가출 중
  hide: Hide | null; // 가출해서 숨은 곳
  lastHide: string | null;
  finds: number; // 찾은 횟수
};

const KEY = 'nyangban:pet';
const clamp = (n: number) => Math.max(0, Math.min(100, n));

export function freshPet(): PetState {
  return {
    mood: 70, dignity: 70, bond: 0, fame: 0, xp: 0, updatedAt: Date.now(), day: localDateKey(),
    stepXp: 0, bondPets: 0, snackSteps: 0, earlyBonusDay: null, pets: [],
    snacks: { 츄르: 1 }, mats: {}, owned: [], equipped: { head: 'gat' },
    pickups: [], farmed: [], places: [], lowSince: null, away: false, hide: null, lastHide: null, finds: 0,
  };
}

export async function loadPet(): Promise<PetState> {
  const raw = await kv.getItem(KEY);
  return raw ? { ...freshPet(), ...(JSON.parse(raw) as Partial<PetState>) } : freshPet();
}
export const savePet = (p: PetState) => kv.setItem(KEY, JSON.stringify(p));

/** 시간 흐름 반영 + 날짜 바뀌면 하루 제한 초기화 + 가출 판정 */
export function tick(p: PetState, fullness: number | null, now = Date.now()): PetState {
  const hours = Math.max(0, (now - p.updatedAt) / 3_600_000);
  let next: PetState = { ...p, mood: clamp(p.mood - 2 * hours), dignity: clamp(p.dignity - hours), updatedAt: now };
  const today = localDateKey(new Date(now));
  if (next.day !== today) next = { ...next, day: today, stepXp: 0, bondPets: 0, snackSteps: 0, pickups: [], farmed: [] };
  const low = fullness != null && fullness <= 0 && next.mood < 15;
  if (low && next.lowSince == null) next.lowSince = now;
  if (!low && !next.away) next.lowSince = null;
  // 가출: 굶고 삐진 채 12시간, 또는 하루 넘게 안 열어 봄
  if (!next.away && ((next.lowSince != null && now - next.lowSince > 12 * 3_600_000) || hours > 24)) next = runAway(next, now);
  if (next.away && !next.hide) next = { ...next, hide: pickHide(now, next.lastHide) };
  return next;
}

/** 가출시키기 (개발용 버튼도 이걸 쓴다) */
export function runAway(p: PetState, now = Date.now()): PetState {
  return { ...p, away: true, hide: pickHide(now, p.lastHide), mood: clamp(Math.min(p.mood, 25)) };
}

/** 숨은 곳 40m 안에 왔을 때: 귀가 + 보상. 처음 찾으면 가출 손수건 */
/** 그냥 길 알려줘: 이번 숨바꼭질은 보상 절반 */
export function easyMode(p: PetState): PetState {
  return p.hide ? { ...p, hide: { ...p.hide, easy: true } } : p;
}

export function foundHim(p: PetState): { p: PetState; text: string } {
  const first = !p.owned.includes('kerchief');
  const s = randomOf(SNACKS);
  // 길 알려줘로 찾으면 보상 절반, 간식 없음
  const easy = !!p.hide?.easy;
  const h = easy ? 0.5 : 1;
  const r = gain(
    { ...p, away: false, lowSince: null, lastHide: p.hide?.placeId ?? null, hide: null, finds: p.finds + 1, snacks: easy ? p.snacks : addTo(p.snacks, s), owned: first ? [...p.owned, 'kerchief'] : p.owned },
    40 * h,
    { bond: 5 * h, mood: 40 * h, dignity: 10 * h },
  );
  const line = FOUND_LINES[p.finds % FOUND_LINES.length];
  if (first) return { p: r.p, text: `${line} 이 손수건, 길에서 주웠다.` };
  return { p: r.p, text: easy ? `${line} 길 물어보고 왔지? 반만 쳐준다.` : `${line} ${s} 챙겨라.` };
}

export type Event = { levelUp?: number; stageUp?: Stage; newItem?: Item };

function randomOf<T>(a: readonly T[]): T {
  return a[Math.floor(Math.random() * a.length)];
}
function addTo<K extends string>(bag: Partial<Record<K, number>>, k: K, n = 1): Partial<Record<K, number>> {
  return { ...bag, [k]: (bag[k] ?? 0) + n };
}

/** 경험치 주기. 기분·체통이 배율을 정하고, 레벨·단계·새 꾸미기를 알려 준다 */
export function gain(p: PetState, base: number, extra: Partial<Pick<PetState, 'bond' | 'fame' | 'mood' | 'dignity'>> = {}): { p: PetState; ev: Event } {
  const rate = p.mood < 30 ? 0.5 : p.dignity >= 80 ? 1.2 : 1;
  const add = Math.round(base * rate);
  const before = levelOf(p.xp).level;
  const next: PetState = {
    ...p,
    xp: p.xp + add,
    bond: p.bond + (extra.bond ?? 0),
    fame: p.fame + (extra.fame ?? 0),
    mood: clamp(p.mood + (extra.mood ?? 0)),
    dignity: clamp(p.dignity + (extra.dignity ?? 0)),
  };
  const after = levelOf(next.xp).level;
  if (after === before) return { p: next, ev: {} };
  const stageUp = STAGES.find((s) => s.from > before && s.from <= after);
  const newItem = ITEMS.find((i) => i.level && i.level > before && i.level <= after);
  return { p: next, ev: { levelUp: after, stageUp, newItem } };
}

/** 레벨 이벤트가 있으면 그걸 우선 말한다 */
export function announce(ev: Event, fallback: string): string {
  if (ev.stageUp) return `${ev.stageUp.name}이 되었다. 축하는 안 받는다.`;
  if (ev.newItem) return `Lv.${ev.levelUp}. ${ev.newItem.name} 생겼다. 써 보든가.`;
  if (ev.levelUp) return `Lv.${ev.levelUp}. 별거 아니다. 계속 걸어라.`;
  return fallback;
}

/** 오늘 걸음이 늘면: 경험치, 간식, 아침 체통, 가출 복귀 */
export function onSteps(p: PetState, todaySteps: number, tracking: boolean, now = new Date()): { p: PetState; text: string | null } {
  let next = p;
  let text: string | null = null;
  const stepXp = Math.min(XP.stepsDailyCap, Math.floor(todaySteps / 100) * XP.per100Steps);
  if (stepXp > next.stepXp) {
    const r = gain(next, stepXp - next.stepXp);
    next = { ...r.p, stepXp };
    if (r.ev.levelUp) text = announce(r.ev, '');
  }
  const snackUnits = Math.floor(todaySteps / 3000);
  if (snackUnits > next.snackSteps) {
    const s = randomOf(SNACKS);
    next = { ...next, snackSteps: snackUnits, snacks: addTo(next.snacks, s) };
    text = text ?? `오다 주웠다. ${s}. 너 주려던 거 아니다.`;
  }
  if (tracking && now.getHours() < 9 && next.earlyBonusDay !== next.day) {
    next = { ...next, dignity: clamp(next.dignity + 20), earlyBonusDay: next.day };
    text = text ?? '아침 산책이라. 체통이 선다.';
  }
  return { p: next, text };
}

export function onCheckIn(p: PetState, placeId: string): { p: PetState; text: string } {
  const isNew = !p.places.includes(placeId);
  const s = randomOf(SNACKS);
  const wasAway = p.away;
  const r = gain(
    { ...p, places: isNew ? [...p.places, placeId] : p.places, snacks: addTo(p.snacks, s) },
    XP.checkin + (isNew ? XP.newPlace : 0),
    { bond: 3, fame: isNew ? 10 : 2, mood: 10, dignity: 10 },
  );
  const text = wasAway ? '(냥반이 없다. 여긴 아닌가 보다)' : announce(r.ev, isNew ? `처음 온 곳이다. 인지도 +10. ${s} 챙겨라.` : `또 왔구나. 단골 되겠다. ${s}.`);
  return { p: r.p, text };
}

/** 쓰다듬기. 친밀도·기분만, 레벨은 안 오름. 너무 자주 하면 귀찮아하고 체통이 깎인다 */
export function pet(p: PetState, now = Date.now()): { p: PetState; text: string } {
  if (p.away) return { p, text: '…(냥반이 없다. 골목에 있을 거다)' };
  const recent = p.pets.filter((t) => now - t < 3_600_000);
  if (recent.length >= 3) return { p: { ...p, mood: clamp(p.mood - 3), pets: [...recent, now] }, text: randomOf(ANNOYED) };
  const bondAdd = p.bondPets < 5 ? 1 : 0;
  return {
    p: { ...p, mood: clamp(p.mood + 6), dignity: clamp(p.dignity - 2), pets: [...recent, now], bondPets: p.bondPets + bondAdd, bond: p.bond + bondAdd },
    text: randomOf(PETTED),
  };
}

/** 간식 주기. 기분·친밀도만 오르고 배부름은 안 찬다 (밥은 밖에서만) */
export function giveSnack(p: PetState, s: Snack): { p: PetState; text: string } {
  if (p.away) return { p, text: '…(냥반이 없다)' };
  if (!p.snacks[s]) return { p, text: '없는 걸 주는 척하지 마라.' };
  return { p: { ...p, mood: clamp(p.mood + 15), bond: p.bond + 2, snacks: addTo(p.snacks, s, -1) }, text: SNACK_LINES[s] };
}

export const PICKUP_LIMIT = 10;
/** 줍줍을 시작해도 되는지. 안 되면 냥반의 한마디 */
export function pickUpBlocked(p: PetState, tracking: boolean, now = Date.now()): string | null {
  if (!tracking) return '산책 중에만 줍는다. 집 청소는 네 일.';
  if (p.pickups.length >= PICKUP_LIMIT) return '오늘은 충분히 살렸다. 내일 또.';
  const last = p.pickups[p.pickups.length - 1];
  if (last && now - last < 60_000) return '방금 주웠잖느냐. 좀 걸어라.';
  return null;
}

/**
 * 줍줍(플로깅). 앱 카메라로 쓰레기·치운 자리 두 장 찍은 뒤에만 호출 (plogging.ts).
 * 산책 중, 하루 10번, 1분 간격. 동네를 치우면 체통·인지도가 오른다
 */
export function pickUp(p: PetState, tracking: boolean, now = Date.now()): { p: PetState; text: string } {
  const blocked = pickUpBlocked(p, tracking, now);
  if (blocked) return { p, text: blocked };
  const m = randomOf(MATS);
  const r = gain({ ...p, mats: addTo(p.mats, m), pickups: [...p.pickups, now] }, XP.pickup, { fame: 1, dignity: 5 });
  return { p: r.p, text: announce(r.ev, `${m} 챙겼다. 동네가 산다.`) };
}

/** 지도 파밍 포인트를 밟으면 재료 하나 */
export function farm(p: PetState, id: string): { p: PetState; text: string } | null {
  if (p.farmed.includes(id)) return null;
  const m = randomOf(MATS);
  const r = gain({ ...p, farmed: [...p.farmed, id], mats: addTo(p.mats, m) }, XP.farm);
  return { p: r.p, text: announce(r.ev, `${m} 발견. 반짝이는 건 다 내 거다.`) };
}

export const canMake = (p: PetState, need: Partial<Record<Mat, number>>) =>
  (Object.entries(need) as [Mat, number][]).every(([m, n]) => (p.mats[m] ?? 0) >= n);

function spend(p: PetState, need: Partial<Record<Mat, number>>) {
  const mats = { ...p.mats };
  for (const [m, n] of Object.entries(need) as [Mat, number][]) mats[m] = (mats[m] ?? 0) - n;
  return mats;
}

export function craftSnack(p: PetState, i: number): { p: PetState; text: string } {
  const r = RECIPES[i];
  if (!r || !canMake(p, r.need)) return { p, text: '재료가 모자란다. 더 주워 와라.' };
  return { p: { ...p, mats: spend(p, r.need), snacks: addTo(p.snacks, r.snack) }, text: `${r.snack} 완성. 쓰레기가 간식이 됐다.` };
}

export function craftItem(p: PetState, id: string): { p: PetState; text: string } {
  const it = ITEMS.find((x) => x.id === id);
  if (!it?.craft || p.owned.includes(id)) return { p, text: '이미 있다.' };
  if (!canMake(p, it.craft)) return { p, text: '재료가 모자란다. 더 주워 와라.' };
  return { p: { ...p, mats: spend(p, it.craft), owned: [...p.owned, id] }, text: `${it.name} 만들었다. …나쁘지 않군.` };
}

export const hasItem = (p: PetState, it: Item) => p.owned.includes(it.id) || (!!it.level && levelOf(p.xp).level >= it.level);

/** 개발용: 옷장 전부 열기 */
export const unlockAll = (p: PetState): PetState => ({ ...p, owned: [...new Set([...p.owned, ...ITEMS.map((i) => i.id)])] });

/** 꾸미기 끼고 빼기 */
export function toggleEquip(p: PetState, id: string): PetState {
  const it = ITEMS.find((x) => x.id === id);
  if (!it || !hasItem(p, it)) return p;
  const on = p.equipped[it.slot] === id;
  return { ...p, equipped: { ...p.equipped, [it.slot]: on ? undefined : id } };
}

/** 퀘스트 보상: 경험치 + 간식 하나 */
export function reward(p: PetState, xp: number, extra: Partial<Pick<PetState, 'fame' | 'dignity'>>): { p: PetState; text: string } {
  const s = randomOf(SNACKS);
  const r = gain({ ...p, snacks: addTo(p.snacks, s) }, xp, { ...extra, mood: 10 });
  return { p: r.p, text: announce(r.ev, `퀘스트 끝. ${s} 받아라.`) };
}

const PETTED = ['…흠. 계속해도 된다.', '갓은 건드리지 마라.', '그르릉. 방금 그건 못 들은 걸로.', '체통 상한다. 조금만 더.'];
const ANNOYED = ['그만. 털 빠진다.', '쓰다듬을 시간에 나가거라.', '한 시간에 세 번이다. 규칙이다.'];
const SNACK_LINES: Record<Snack, string> = {
  츄르: '츄르는… 인정한다. 이번만.',
  붕어빵: '팥이냐 슈크림이냐. 팥이면 됐다.',
  멸치: '멸치 국물 내는 집 거로구나.',
  호떡: '뜨겁다. 너 먼저 후후 해라.',
  군고구마: '겨울엔 이게 양반 간식이다.',
};

/** 상태를 한 단어로 */
export function moodWord(p: PetState, fullness: number | null): string {
  if (p.away) return '가출 중 (찾으러 가야 함)';
  if (fullness != null && fullness < 15) return '굶주림';
  if (p.mood < 30) return '삐짐 (경험치 절반)';
  if (p.dignity >= 80) return '체통 만렙 (경험치 1.2배)';
  if (p.dignity < 30) return '체통 바닥';
  if (p.mood >= 80) return '기분 좋음 (티 안 냄)';
  return '평소처럼 띠꺼움';
}

/** 홈 냥반 옆에 붙는 꾸미기 표시 (갓 빼고) */
export const badgeOf = (p: PetState) =>
  (['neck', 'hand', 'back'] as Slot[]).map((s) => ITEMS.find((i) => i.id === p.equipped[s])?.emoji).filter(Boolean).join('');
