import { foodsOf } from '../character/seasonal';
import { PLACES } from './daeheung';
import { CAT_NAMES, catsForShopTypes, FOODS, type Food, type FoodCat } from './food';
import { distanceMeters, type LatLng } from '../utils/geo';

/**
 * 가게 카드의 냥반 한 줄. 아는 사실(업종, 인증, 동, 거리, 근처 장소, 제철, 이름에 쓰인 말)만 쓴다.
 * 메뉴·맛·가격처럼 모르는 건 지어내지 않는다. 같은 가게는 늘 같은 문장(가게 id로 고름).
 */
const SINCE: Record<string, string> = { n12062473982: '1962년' }; // 서울미래유산 자료

const CAT_TEASE: Record<FoodCat, string[]> = {
  korean: ['밥집. 밥심으로 걸어라.', '집밥 그리우면 여기.'],
  soup: ['국물 집. 추우면 여기.', '뜨끈한 거 먹고 정신 차려라.'],
  noodle: ['면집. 불기 전에 가라.', '후루룩 하고 걸어라.'],
  bunsik: ['분식. 학생 때 생각나냐.', '떡볶이 앞에선 나도 약하다.'],
  seafood: ['바다 냄새 나는 집.', '생선은 내 전문.'],
  meat: ['고기집. 걸은 만큼만 먹어라.', '고기 냄새에 수염 떨린다.'],
  chicken: ['치킨. 뼈는 나 줘라.', '1인 1닭은 핑계다.'],
  chinese: ['중국집. 짜장 짬뽕 고민 짧게.', '중국집. 탕수육은 찍먹.'],
  japanese: ['일식. 날것은 나랑 겹친다.', '일식. 젓가락 예의 갖춰라.'],
  western: ['양식. 칼질 좀 하겠네.', '양식. 포크 떨구지 마라.'],
  asian: ['동남아 냄새 나는 집.', '향신료 세다. 각오해라.'],
  cafe: ['카페. 앉아만 있지 마라.', '카페. 걷다 쉬는 건 인정.'],
  bakery: ['빵집. 부스러기는 나 줘라.', '빵 냄새로 사람 홀린다.'],
};
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
function pick<T>(arr: readonly T[], seed: string): T {
  return arr[hash(seed) % arr.length];
}

function nameHint(f: Food): string | null {
  const n = f.name;
  if (/본점/.test(n)) return '본점. 원조 자존심.';
  if (/원조/.test(n)) return '원조라고 써 붙임. 믿거나 말거나.';
  if (/할매|할머니|엄마|이모/.test(n)) return '이름부터 손맛 주장.';
  if (/24/.test(n)) return '24 붙었다. 늦게까지 할지도.';
  if (/[a-zA-Z]{4,}/.test(n) && !/[가-힣]/.test(n)) return '영어 간판. 힙한 척.';
  return null;
}

function nearPlace(f: Food): string | null {
  let best: { name: string; d: number } | null = null;
  for (const p of PLACES) {
    const d = distanceMeters(p, f);
    if (d < 200 && (!best || d < best.d)) best = { name: p.name, d };
  }
  return best ? `${best.name} 근처. 들렀다 가라.` : null;
}

function rivals(f: Food): string | null {
  const n = FOODS.filter((x) => x.id !== f.id && x.cat === f.cat && distanceMeters(x, f) < 120).length;
  return n >= 3 ? `100m 안 ${CAT_NAMES[f.cat]} ${n}곳. 경쟁 치열.` : null;
}

function season(f: Food): string | null {
  const s = foodsOf().find((x) => catsForShopTypes(x.shop_types).includes(f.cat));
  return s ? `${s.ingredient} 철. 있는지 물어봐라.` : null;
}

function walk(f: Food, from: LatLng | null): string | null {
  if (!from) return null;
  const m = distanceMeters(from, f);
  if (m < 150) return '코앞. 그것도 못 걷냐.';
  if (m > 600) return '좀 멀다. 밥값 번다.';
  return null;
}

export function foodLine(f: Food, from: LatLng | null): string {
  if (f.certs?.includes('oraega') || f.certs?.includes('future')) {
    const since = SINCE[f.id];
    return `${since ? `${since}부터. ` : ''}서울시 인정 노포. 예의 갖춰라.`;
  }
  if (f.certs?.length) return '인증받은 집. 예의 갖춰라.';
  // 특징 하나 + 걷기 한마디. 특징 후보는 가게마다 다르게
  const facts = [nameHint(f), nearPlace(f), rivals(f), season(f)].filter(Boolean) as string[];
  const head = facts.length ? pick(facts, f.id) : pick(CAT_TEASE[f.cat], f.id);
  const tail = walk(f, from) ?? (facts.length ? pick(CAT_TEASE[f.cat], f.id + 'x') : null);
  return tail ? `${head} ${tail}` : head;
}
