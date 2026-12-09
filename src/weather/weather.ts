import AsyncStorage from '@react-native-async-storage/async-storage';
import { DAEHEUNG_CENTER } from '../utils/geo';

/**
 * 대흥동 현재 날씨와 미세먼지. Open-Meteo (무료, 키 없음, 비상업 용도).
 * 1시간 캐시라 하루 많아야 24번 호출. 상업 출시 전엔 기상청 단기예보(무료, 키 필요)로 교체.
 */
const KEY = 'weather:daeheung:v2';
const TTL = 60 * 60_000;

export type Weather = { temp: number; feels?: number; wind?: number; code: number; rain: number; pm10: number | null; pm25: number | null; at: number };

export async function getWeather(): Promise<Weather | null> {
  const cached = await AsyncStorage.getItem(KEY);
  if (cached) {
    const w = JSON.parse(cached) as Weather;
    if (Date.now() - w.at < TTL) return w;
  }
  try {
    const { latitude, longitude } = DAEHEUNG_CENTER;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code,precipitation&wind_speed_unit=ms&timezone=Asia%2FSeoul`;
    const res = await fetch(url);
    const j = (await res.json()) as { current: { temperature_2m: number; apparent_temperature: number; wind_speed_10m: number; weather_code: number; precipitation: number } };
    // 미세먼지: Open-Meteo 대기질 (무료, 키 없음). 실패해도 날씨는 보여준다
    let pm10: number | null = null;
    let pm25: number | null = null;
    try {
      const aq = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=pm10,pm2_5&timezone=Asia%2FSeoul`,
      );
      const a = (await aq.json()) as { current: { pm10: number; pm2_5: number } };
      pm10 = a.current.pm10;
      pm25 = a.current.pm2_5;
    } catch {}
    const w = { temp: j.current.temperature_2m, feels: j.current.apparent_temperature, wind: j.current.wind_speed_10m, code: j.current.weather_code, rain: j.current.precipitation, pm10, pm25, at: Date.now() };
    await AsyncStorage.setItem(KEY, JSON.stringify(w));
    return w;
  } catch {
    return cached ? (JSON.parse(cached) as Weather) : null;
  }
}

/** 날씨 한마디 (WMO 날씨 코드 기준) */
export function weatherLine(w: Weather): string {
  const t = Math.round(w.temp);
  // 환경부 기준: PM2.5 36 이상 나쁨, 76 이상 매우나쁨 / PM10 81 이상 나쁨
  if ((w.pm25 ?? 0) >= 76) return '먼지 지옥이다. 오늘은 짧게.';
  if ((w.pm25 ?? 0) >= 36 || (w.pm10 ?? 0) >= 81) return '먼지 나쁨. 마스크 써라.';
  if (w.code >= 71 && w.code <= 77) return '눈 온다. 갓에 쌓인다.';
  if (w.rain > 0 || (w.code >= 51 && w.code <= 67) || w.code >= 80) return '비 온다. 우산.';
  if (t <= 0) return `${t}도. 시베리아다.`;
  if (t >= 30) return `${t}도. 더위 먹겠다.`;
  if (w.code <= 1) return `${t}도, 맑다. 나가자.`;
  return `${t}도, 흐림. 걷기 딱.`;
}
