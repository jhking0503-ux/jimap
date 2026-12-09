import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { foodsOf } from '../character/seasonal';
import { CAT_NAMES, CERT_NAMES, catsForShopTypes, FOODS, naverUrl, type Food, type FoodCat } from '../places/food';
import { useTheme } from '../theme';
import { distanceMeters, type LatLng } from '../utils/geo';

export type FoodFilter = 'off' | 'all' | 'season' | 'cert' | FoodCat;

const PRESENT = [...new Set(FOODS.map((f) => f.cat))];

/** 지금 필터에 맞는 가게들 */
export function filterFoods(filter: FoodFilter): Food[] {
  if (filter === 'off') return [];
  if (filter === 'all') return FOODS;
  if (filter === 'cert') return FOODS.filter((f) => f.certs?.length);
  if (filter === 'season') {
    const cats = new Set(foodsOf().flatMap((x) => catsForShopTypes(x.shop_types)));
    return FOODS.filter((f) => cats.has(f.cat));
  }
  return FOODS.filter((f) => f.cat === filter);
}

/** 지도 위 업종 필터 줄 */
export function FoodFilterBar({ value, onChange }: { value: FoodFilter; onChange: (f: FoodFilter) => void }) {
  const t = useTheme();
  const chips: { key: FoodFilter; label: string }[] = [
    { key: 'off', label: '먹을 곳 끄기' },
    { key: 'all', label: '전체' },
    { key: 'season', label: '제철' },
    { key: 'cert', label: '인증 가게' },
    ...PRESENT.map((c) => ({ key: c as FoodFilter, label: CAT_NAMES[c] })),
  ];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bar}>
      {chips.map((c) => {
        const on = c.key === value;
        return (
          <Pressable
            key={c.key}
            onPress={() => onChange(c.key)}
            style={[styles.chip, { backgroundColor: on ? t.lime : t.bg + 'E6', borderColor: t.border }]}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
          >
            <Text style={{ color: on ? t.onLime : t.text, fontSize: 12, fontWeight: '600' }}>{c.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** 네이버지도 앱이 있으면 앱으로, 없으면 모바일 웹으로 */
export async function openNaver(f: Food) {
  const app = `nmap://search?query=${encodeURIComponent(f.name)}&appname=com.jiman.app`;
  try {
    await Linking.openURL(app);
  } catch {
    Linking.openURL(naverUrl(f)).catch(() => {});
  }
}

/** 가게를 누르면 뜨는 작은 카드 */
export function FoodCard({ food, from, filter, onClose }: { food: Food; from: LatLng | null; filter: FoodFilter; onClose: () => void }) {
  const t = useTheme();
  const m = from ? Math.round(distanceMeters(from, food)) : null;
  const season = foodsOf().find((x) => catsForShopTypes(x.shop_types).includes(food.cat));
  const line = season
    ? `${season.ingredient} 철이다. ${season.menus[0]} 있나 물어봐라.`
    : filter === 'cert'
      ? '인증받은 집이다. 예의 갖춰라.'
      : '걸어가서 먹어라. 그래야 밥값 한다.';
  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
      <View style={styles.row}>
        <Text style={{ color: t.text, fontSize: 15, fontWeight: '800', flex: 1 }} numberOfLines={1}>
          {food.name}
        </Text>
        <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="닫기">
          <Text style={{ color: t.sub, fontSize: 16 }}>✕</Text>
        </Pressable>
      </View>
      <Text style={{ color: t.sub, fontSize: 12 }}>
        {CAT_NAMES[food.cat]}
        {m != null ? ` · 걸어서 ${Math.max(1, Math.round(m / 75))}분 (${m}m)` : ''}
        {food.certs?.length ? ` · ${food.certs.map((c) => CERT_NAMES[c]).join(', ')}` : ''}
      </Text>
      <Text style={{ color: t.text, fontSize: 13 }}>냥반: {line}</Text>
      <Pressable onPress={() => openNaver(food)} style={[styles.naver, { borderColor: t.border }]} accessibilityRole="link">
        <Text style={{ color: t.limeText, fontWeight: '700', fontSize: 13 }}>네이버지도에서 메뉴·영업시간 보기 ›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: 6, paddingHorizontal: 14 },
  chip: { borderRadius: 99, borderWidth: 1, paddingHorizontal: 12, minHeight: 32, justifyContent: 'center' },
  card: { borderRadius: 16, borderWidth: 1, padding: 12, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  naver: { borderTopWidth: 1, paddingTop: 8, marginTop: 2 },
});
