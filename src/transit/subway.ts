/**
 * 서울 열린데이터광장 지하철 실시간 도착정보 (무료).
 * - 키가 없으면 'sample' 키로 동작 (결과 최대 5건, 개발용)
 * - 서버 없이 앱에서 바로 호출해서 서버 비용 0원
 */
const API_KEY = process.env.EXPO_PUBLIC_SEOUL_API_KEY || 'sample';
const BASE = 'http://swopenapi.seoul.go.kr/api/subway';

export type Arrival = {
  line: string; // 예: 6호선
  direction: string; // 예: 응암순환행 - 광흥창방면
  updn: string; // 상행/하행 (6호선은 내선/외선 표기일 수 있음)
  secondsLeft: number | null; // 지금부터 도착까지 남은 초 (알 수 없으면 null)
  message: string; // 원본 안내 문구 (예: 전역 도착)
};

const LINE_NAMES: Record<string, string> = { '1006': '6호선' };

type RawArrival = {
  subwayId: string;
  updnLine: string;
  trainLineNm: string;
  barvlDt: string;
  arvlMsg2: string;
  recptnDt: string;
};

/** "3분 20초 후 (광흥창)" 같은 문구에서 초를 뽑는다. barvlDt가 0으로 올 때 대비 */
export function parseMessageSeconds(msg: string): number | null {
  const m = msg.match(/(?:(\d+)분)?\s*(?:(\d+)초)?\s*후/);
  if (!m || (!m[1] && !m[2])) return null;
  return Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0);
}

export function toArrival(raw: RawArrival, now = Date.now()): Arrival {
  let secs: number | null = Number(raw.barvlDt) > 0 ? Number(raw.barvlDt) : parseMessageSeconds(raw.arvlMsg2);
  if (secs == null && /도착/.test(raw.arvlMsg2)) secs = 0;
  // 정보 수신 시각 이후 흐른 시간만큼 빼서 보정
  const received = Date.parse(raw.recptnDt.replace(' ', 'T') + '+09:00');
  if (secs != null && !Number.isNaN(received)) secs = Math.max(0, secs - Math.max(0, (now - received) / 1000));
  return {
    line: LINE_NAMES[raw.subwayId] ?? raw.subwayId,
    direction: raw.trainLineNm,
    updn: raw.updnLine,
    secondsLeft: secs == null ? null : Math.round(secs),
    message: raw.arvlMsg2,
  };
}

export async function fetchArrivals(station: string): Promise<Arrival[]> {
  const url = `${BASE}/${API_KEY}/json/realtimeStationArrival/0/10/${encodeURIComponent(station)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`지하철 정보 오류 (${res.status})`);
  const json = (await res.json()) as { realtimeArrivalList?: RawArrival[]; errorMessage?: { message?: string } };
  const list = json.realtimeArrivalList ?? [];
  if (!list.length && json.errorMessage?.message) throw new Error(json.errorMessage.message);
  return list.map((r) => toArrival(r));
}
