import { foodsOf } from '../character/seasonal';
import type { Weather } from '../weather/weather';
import { distanceMeters, type LatLng } from '../utils/geo';
import { CAT_NAMES, catsForShopTypes, FOODS, type Food, type FoodCat } from './food';

/**
 * 오늘 뭐 먹지: 날씨 → 제철 → 시간대 순으로 업종을 고르고, 그 업종 가까운 집 3곳.
 * 같은 날엔 같은 답 (다시 고르기를 누르면 바뀜). 메뉴·맛은 지어내지 않고 업종까지만 말한다.
 */
export type Pick = { cat: FoodCat; why: string; shops: (Food & { m: number })[] };

const seedOf = (d: Date, n: number) => d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate() + n * 7;

export function whatToEat(weather: Weather | null, from: LatLng, reroll = 0, now = new Date()): Pick | null {
  const feels = weather ? (weather.feels ?? weather.temp) : null;
  const rainy = !!weather && (weather.rain > 0 || (weather.code >= 51 && weather.code <= 67) || weather.code >= 80);
  const h = now.getHours();
  const options: { cats: FoodCat[]; why: string }[] = [];
  if (rainy) options.push({ cats: ['bunsik', 'korean'], why: '비 온다. 이런 날은 분식이 땡긴다.' });
  if (feels != null && feels <= 3) options.push({ cats: ['soup', 'noodle'], why: `체감 ${Math.round(feels)}도. 국물 아니면 반칙이다.` });
  if (feels != null && feels >= 27) options.push({ cats: ['noodle', 'cafe'], why: '덥다. 시원한 거 찾아라.' });
  for (const f of foodsOf(now)) {
    const cats = catsForShopTypes(f.shop_types).filter((c) => c !== 'korean');
    if (cats.length) options.push({ cats, why: `${f.ingredient} 철이다. ${f.menus[0]} 파는지 물어봐라.` });
  }
  if (h >= 6 && h < 10) options.push({ cats: ['bakery', 'cafe'], why: '아침이다. 빵이라도 물어라.' });
  if (h >= 14 && h < 17) options.push({ cats: ['cafe', 'bakery'], why: '애매한 시간. 간식이나 해라.' });
  options.push({ cats: ['korean', 'soup', 'meat', 'chinese', 'japanese', 'western', 'asian', 'chicken'], why: '고민될 땐 걸어가서 정해라.' });

  const seed = seedOf(now, reroll);
  // 날씨 이유가 있으면 첫 번째는 날씨, 다시 고르면 다음 후보로
  const opt = options[reroll % options.length] ?? options[0];
  const cat = opt.cats[seed % opt.cats.length];
  const shops = FOODS.filter((f) => f.cat === cat)
    .map((f) => ({ ...f, m: Math.round(distanceMeters(from, f)) }))
    .sort((a, b) => a.m - b.m)
    .slice(0, 3);
  if (!shops.length) return null;
  return { cat, why: opt.why, shops };
}

export const catName = (c: FoodCat) => CAT_NAMES[c];
