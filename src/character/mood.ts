import type { Mood } from './faces';
import type { Verdict } from '../transit/runOrNot';

type Input = { steps: number; tracking: boolean; verdict: Verdict | null; fullness: number | null; weatherLine: string | null };

/** 냥반 표정과 한마디. 짧게 툭 던지는 깐족 톤. 놀리는 대상은 걸음 수와 냥반 자신뿐 */
export function pickMood({ steps, tracking, verdict, fullness, weatherLine }: Input): { mood: Mood; line: string } {
  if (verdict === 'run') return { mood: 'run', line: '뛰지 마라. 늙는다.' };
  if (tracking) return { mood: 'early', line: '흠, 여유롭군.' };
  if (fullness != null && fullness < 15) return { mood: 'hungry', line: '굶는 중이다.' };
  if (fullness != null && fullness < 30) return { mood: 'hungry', line: '배고프다. 나가자.' };
  if (steps >= 8000) return { mood: 'praise', line: '…재밌는 거 하네.' };
  if (weatherLine) return { mood: 'base', line: weatherLine };
  return { mood: 'base', line: `왔느냐. ${steps.toLocaleString()}보다.` };
}

/** 가끔 혼자 던지거나, 냥반을 누르면 하는 말 */
export const QUIPS = [
  '또 폰이냐.',
  '주옥같구나.',
  '갓 쓴 생이다.',
  '뛸 바엔 일찍.',
  '밥은 밖에 있다.',
  '체통 지켜라.',
  '오늘도 집이냐.',
  '십장생 같은…',
  '시베리아다, 배 속이.',
  '날 누르지 마라.',
];
