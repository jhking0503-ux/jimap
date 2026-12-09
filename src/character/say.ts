import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Weather } from '../weather/weather';
import { localDateKey } from '../utils/date';
import type { Mood } from './faces';
import { BANK } from './lines';
import { callOf, type Profile } from './profile';
import { bandOf, foodsOf, MENU_LINES, OUTFIT } from './seasonal';
import { catsForShopTypes, nearestOf } from '../places/food';
import { DAEHEUNG_CENTER, type LatLng } from '../utils/geo';

/**
 * 냥반 대사 고르기. 대사 뱅크 v2 규칙:
 * 명절 > 츤데레 상황(날씨·밤·복귀·오래 걸음·뜸함·줍깅) > 특이 날씨 > 상황(뛰기·배고픔·체크인·일찍)
 * > 생활 시간대 > 걸음 구간 > 연령 양념 > MBTI(하루 1번) > 아침·밤 > 계절 > 누르기.
 * 츤데레 일반 대사는 4번 중 1번꼴로 섞는다 (표정 tsun).
 * 같은 문장은 하루 한 번만. 프로필 값은 유저가 직접 고른 것만 쓴다(추측 금지).
 */
export type Ctx = {
  now: Date;
  steps: number;
  km: string;
  running: boolean;
  tracking: boolean;
  fullness: number | null;
  weather: Weather | null;
  place: string | null;
  profile: Profile;
  here: LatLng | null;
  comeback: boolean; // 이틀 넘게 안 열다가 돌아옴
  lowStreak: boolean; // 최근 사흘 거의 안 걸음
};

type Pool = { key: string; mood: Mood; lines: readonly string[]; vars?: Record<string, string> };

const L = BANK.lines as Record<string, string[] & Record<string, string[]>>;
const sub = (group: string, key: string): string[] => (L[group] as unknown as Record<string, string[]>)[key] ?? [];

// 음력·절기 명절. 해마다 이 표만 늘린다 (2028년 것은 2027년 말에 추가)
const LUNAR: Record<string, string> = {
  '2026-12-22': 'dongji',
  '2027-02-04': 'ipchun',
  '2027-02-05': 'seollal', '2027-02-06': 'seollal', '2027-02-07': 'seollal',
  '2027-07-20': 'boknal', '2027-07-30': 'boknal', '2027-08-09': 'boknal',
  '2027-09-14': 'chuseok', '2027-09-15': 'chuseok', '2027-09-16': 'chuseok',
  '2027-12-22': 'dongji',
};

export function holidayOf(d: Date): string | null {
  const md = `${d.getMonth() + 1}/${d.getDate()}`;
  if (md === '1/1') return 'newyear';
  if (md === '10/31') return 'halloween';
  if (md === '12/24' || md === '12/25') return 'christmas';
  return LUNAR[localDateKey(d)] ?? null;
}

/** 날씨를 대사 뱅크 키로. 환경부 기준: PM2.5 36 이상, PM10 81 이상 나쁨 */
export function weatherKind(w: Weather): 'dust' | 'snow' | 'rain' | 'cold' | 'hot' | 'clear' | null {
  if ((w.pm25 ?? 0) >= 36 || (w.pm10 ?? 0) >= 81) return 'dust';
  if (w.code >= 71 && w.code <= 77) return 'snow';
  if (w.rain > 0 || (w.code >= 51 && w.code <= 67) || w.code >= 80) return 'rain';
  if (w.temp <= 0) return 'cold';
  if (w.temp >= 30) return 'hot';
  if (w.code <= 1) return 'clear';
  return null;
}

function season(m: number) {
  return m >= 3 && m <= 5 ? 'spring' : m <= 8 && m >= 6 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
}

function stepsBucket(s: number) {
  return s === 0 ? 'steps_0' : s < 3000 ? 'steps_low' : s < 7000 ? 'steps_mid' : s < 10000 ? 'steps_high' : 'steps_10k';
}

/** 시험 기간·방학 (대략). 학사일정은 학교마다 달라 넓게 잡는다 */
const isExam = (d: Date) => {
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return (m === 4 && day >= 15) || (m === 6 && day >= 10 && day <= 25) || (m === 10 && day >= 15) || (m === 12 && day >= 8 && day <= 22);
};
const isVacation = (d: Date) => [1, 2, 7, 8].includes(d.getMonth() + 1);

/** 생활 유형별 지금 시간대에 맞는 대사 묶음 키 */
function lifestyleSlot(p: Profile, d: Date): string | null {
  const h = d.getHours() + d.getMinutes() / 60;
  const dow = d.getDay();
  const weekday = dow >= 1 && dow <= 5;
  switch (p.lifestyle) {
    case 'office_worker': {
      if (!weekday) return null;
      const [a, b] = p.outTime === 'before7' ? [5.5, 7] : p.outTime === 'after9' ? [9, 10.5] : [7, 9];
      if (h >= a && h < b) return 'commute_am';
      if (h >= 11.5 && h < 13.5) return 'lunch';
      if (h >= 14 && h < 17) return 'afternoon';
      if (dow === 5 && h >= 17) return 'friday';
      if (h >= 18 && h < 20.5) return 'offwork';
      if (h >= 21 && h < 24) return 'overtime';
      return dow === 1 ? 'monday' : null;
    }
    case 'univ_student':
      if (isExam(d)) return 'exam';
      if (isVacation(d)) return 'vacation';
      return weekday && h >= 10 && h < 17 ? 'gap' : null;
    case 'teen_student':
      if (isExam(d)) return 'exam';
      return weekday && !isVacation(d) && ((h >= 7 && h < 8.5) || (h >= 16 && h < 18)) ? 'school' : null;
    case 'flex_worker':
    case 'parent':
    case 'retired':
      return 'general';
    default:
      return null;
  }
}

/** 지금 상황에서 고를 수 있는 대사 묶음들, 우선순위 순서 */
export function pools(c: Ctx): Pool[] {
  const out: Pool[] = [];
  const add = (key: string, mood: Mood, lines: readonly string[] | undefined, vars?: Record<string, string>) => {
    if (lines?.length) out.push({ key, mood, lines, vars });
  };
  const h = c.now.getHours();
  if (c.place) add('checkin', 'praise', L.checkin);
  const hol = holidayOf(c.now);
  if (hol) add(`holiday.${hol}`, 'base', sub('holiday', hol));
  const wk = c.weather ? weatherKind(c.weather) : null;
  const tsun = (k: string) => add(`tsun.${k}`, 'tsun', sub('tsundere', k));
  if (c.comeback) tsun('comeback');
  if (wk && wk !== 'clear' && wk !== 'snow') tsun(wk);
  if (h >= 22 || h < 4) tsun('night');
  if (c.steps >= 9000) tsun('long_walk');
  if (c.lowStreak && c.steps < 1000) tsun('low_streak');
  if (c.tracking) tsun('plogging');
  // 아침엔 옷차림 (체감온도 구간 + 비·눈·먼지·바람)
  if (c.weather && h >= 6 && h < 10) {
    const feels = c.weather.feels ?? c.weather.temp;
    add('outfit', 'tsun', bandOf(feels).lines, { temp: String(Math.abs(Math.round(feels))) });
    const mod = wk === 'rain' || wk === 'snow' || wk === 'dust' ? wk : (c.weather.wind ?? 0) >= 8 ? 'wind' : null;
    if (mod) add(`outfit.${mod}`, 'tsun', OUTFIT.modifiers[mod]?.lines);
  }
  if (wk && wk !== 'clear') add(`weather.${wk}`, 'base', sub('weather', wk));
  if (c.running) add('running', 'run', L.running);
  if (c.fullness != null && c.fullness < 30) add('hungry', 'hungry', L.hungry);
  if (c.tracking && h >= 5 && h < 10) add('early', 'early', L.early);
  // 밥때거나 배고프면 제철 메뉴
  const mealTime = (h >= 11 && h < 14) || (h >= 17 && h < 20);
  if (mealTime || (c.fullness != null && c.fullness < 30)) {
    if (wk && MENU_LINES.weather[wk]) add(`menu.${wk}`, 'base', MENU_LINES.weather[wk]);
    const foods = foodsOf(c.now);
    const f = foods[Math.floor(Math.random() * foods.length)];
    if (f) {
      // 근처에 그 업종 가게가 있으면 이름과 거리까지 (내장 OSM 목록)
      // 업종이 '밥집'(분류 불확실)인 곳은 빼서 엉뚱한 집을 추천하지 않게
      const shop = nearestOf(catsForShopTypes(f.shop_types).filter((x) => x !== 'korean'), c.here ?? DAEHEUNG_CENTER);
      const vars: Record<string, string> = { ingredient: f.ingredient, menu: f.menus[0] };
      if (shop) Object.assign(vars, { place: shop.name, km: Math.max(0.1, shop.m / 1000).toFixed(1) });
      add('menu.seasonal', 'base', MENU_LINES.seasonal, vars);
    }
  }
  const slot = lifestyleSlot(c.profile, c.now);
  if (slot && c.profile.lifestyle) add(`life.${slot}`, 'base', BANK.lifestyle[c.profile.lifestyle]?.[slot]);
  const b = stepsBucket(c.steps);
  add(b, b === 'steps_10k' ? 'praise' : b === 'steps_0' ? 'hungry' : 'base', L[b]);
  if (c.profile.age) add(`age.${c.profile.age}`, 'base', BANK.age[c.profile.age]);
  if (c.profile.mbti && !usedMbtiToday()) add('mbti', 'base', BANK.mbti[c.profile.mbti]);
  if (!c.profile.lifestyle) add('life.default', 'base', BANK.lifestyle.default?.general);
  if (h >= 5 && h < 10) add('morning', 'early', L.morning);
  if (h >= 21 || h < 4) add('night', 'base', L.night);
  if (wk === 'clear') add('weather.clear', 'base', sub('weather', 'clear'));
  add(`season.${season(c.now.getMonth() + 1)}`, 'base', sub('season', season(c.now.getMonth() + 1)));
  add('tap', 'base', L.tap);
  return out;
}

function fill(line: string, c: Ctx, vars: Record<string, string> = {}): string | null {
  if (line.includes('{minutes}')) return null; // 약속 시간 기능 전까지 안 씀
  // 가게가 그 메뉴를 판다고 단정하는 문장은 쓰지 않는다 (메뉴 데이터가 없음)
  if (line.includes('{place}') && line.includes('{menu}')) return null;
  for (const [k, v] of Object.entries(vars)) line = line.split(`{${k}}`).join(v);
  if (line.includes('{place}') && !c.place) return null;
  if (/\{(ingredient|menu|temp)\}/.test(line)) return null;
  return line
    .replace(/\{steps\}/g, c.steps.toLocaleString())
    .replace(/\{km\}/g, c.km)
    .replace(/\{place\}/g, c.place ?? '')
    .replace(/\{call\}/g, callOf(c.profile));
}

/** 하루 한 번만 규칙을 지키는 기억장치 */
const usedKey = () => `lines:used:${localDateKey()}`;
let used = new Set<string>();
let usedDate = '';
let saveTimer: ReturnType<typeof setTimeout> | null = null;

export async function loadUsed() {
  usedDate = localDateKey();
  const raw = await AsyncStorage.getItem(usedKey());
  used = new Set(raw ? (JSON.parse(raw) as string[]) : []);
}

function markUsed(line: string) {
  if (usedDate !== localDateKey()) {
    usedDate = localDateKey();
    used = new Set();
  }
  used.add(line);
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => AsyncStorage.setItem(usedKey(), JSON.stringify([...used])).catch(() => {}), 1000);
}

/** 오늘 냥반이 한 말 (냥반 탭 기록용) */
export const saidToday = () => [...used];

/** MBTI 대사는 하루 최대 1번 */
const usedMbtiToday = () => Object.values(BANK.mbti).some((ls) => ls.some((l) => used.has(l)));

function pickFrom(pool: Pool, c: Ctx): string | null {
  const fresh = pool.lines.filter((l) => !used.has(l)).map((l) => [l, fill(l, c, pool.vars)] as const).filter(([, f]) => f);
  if (!fresh.length) return null;
  const [raw, filled] = fresh[Math.floor(Math.random() * fresh.length)];
  markUsed(raw);
  return filled;
}

/**
 * 오늘 안 한 말을 하나 고른다.
 * strict: 상황이 바뀌었을 때는 가장 우선인 묶음에서. 평소(혼자 깐족)는 위쪽 4묶음에서 4:3:2:1로 섞어 단조롭지 않게.
 */
export function say(c: Ctx, only?: string, strict = false): { mood: Mood; line: string; key: string } {
  if (!only && !strict && Math.random() < 0.25) {
    const line = pickFrom({ key: 'tsun.general', mood: 'tsun', lines: sub('tsundere', 'general') }, c);
    if (line) return { mood: 'tsun', line, key: 'tsun.general' };
  }
  const list = pools(c).filter((p) => (!only || p.key === only) && p.lines.some((l) => !used.has(l)));
  if (!strict && !only && list.length > 1) {
    const top = list.slice(0, 4);
    const w = top.map((_, i) => 4 - i);
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    const i = w.findIndex((x) => (r -= x) < 0);
    const chosen = top[Math.max(0, i)];
    list.splice(list.indexOf(chosen), 1);
    list.unshift(chosen);
  }
  for (const p of list) {
    const line = pickFrom(p, c);
    if (line) return { mood: p.mood, line, key: p.key };
  }
  // 오늘 할 말을 다 했으면 누르기 대사를 다시 쓴다
  const tap = L.tap;
  return { mood: 'base', line: fill(tap[Math.floor(Math.random() * tap.length)], c) ?? '…', key: 'tap' };
}

/** 지금 가장 우선인 상황 키. 이게 바뀔 때만 냥반이 먼저 말을 건다 */
export const topKey = (c: Ctx) => pools(c)[0]?.key ?? 'tap';

/** 이벤트용 츤데레 한마디 (선물·착한 일) */
export function tsunLine(kind: 'gift' | 'good_deed' | 'plogging', c: Ctx): string | null {
  return pickFrom({ key: `tsun.${kind}`, mood: 'tsun', lines: sub('tsundere', kind) }, c);
}
