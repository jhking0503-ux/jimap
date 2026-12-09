import AsyncStorage from '@react-native-async-storage/async-storage';
import { DAEHEUNG_CENTER } from '../utils/geo';

/**
 * 대흥동 현재 날씨. Open-Meteo (무료, 키 없음, 비상업 용도).
 * 1시간 캐시라 하루 많아야 24번 호출. 상업 출시 전엔 기상청 단기예보(무료, 키 필요)로 교체.
 */
const KEY = 'weather:daeheung';
const TTL = 60 * 60_000;

export type Weather = { temp: number; code: number; rain: number; at: number };

export async function getWeather(): Promise<Weather | null> {
  const cached = await AsyncStorage.getItem(KEY);
  if (cached) {
    const w = JSON.parse(cached) as Weather;
    if (Date.now() - w.at < TTL) return w;
  }
  try {
    const { latitude, longitude } = DAEHEUNG_CENTER;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,precipitation&timezone=Asia%2FSeoul`;
    const res = await fetch(url);
    const j = (await res.json()) as { current: { temperature_2m: number; weather_code: number; precipitation: number } };
    const w = { temp: j.current.temperature_2m, code: j.current.weather_code, rain: j.current.precipitation, at: Date.now() };
    await AsyncStorage.setItem(KEY, JSON.stringify(w));
    return w;
  } catch {
    return cached ? (JSON.parse(cached) as Weather) : null;
  }
}

/** 날씨 한마디 (WMO 날씨 코드 기준) */
export function weatherLine(w: Weather): string {
  const t = Math.round(w.temp);
  if (w.code >= 71 && w.code <= 77) return '눈 온다. 갓에 눈 쌓이는 건 양반의 멋이니라.';
  if (w.rain > 0 || (w.code >= 51 && w.code <= 67) || w.code >= 80) return '비 온다. 우산 챙겨라, 갓은 내가 쓰마.';
  if (t <= 0) return `${t}도. 시베리아로구나. 목도리 두르고 짧게라도 나가자.`;
  if (t >= 30) return `${t}도. 더위 먹겠다. 그늘길로만 다니자.`;
  if (w.code <= 1) return `${t}도에 맑음. 이런 날 집에 있으면 주옥같은 날 버리는 거다.`;
  return `${t}도, 흐림. 걷기엔 딱 좋구먼.`;
}
