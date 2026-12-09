import type { Mood } from './faces';
import type { Verdict } from '../transit/runOrNot';

type Input = { steps: number; tracking: boolean; verdict: Verdict | null; fullness: number | null; weatherLine: string | null };

/** 냥반 표정과 한마디. 말투: 욕 같지만 욕 아닌 말장난, 놀리는 대상은 걸음 수와 냥반 자신뿐 */
export function pickMood({ steps, tracking, verdict, fullness, weatherLine }: Input): { mood: Mood; line: string } {
  if (verdict === 'run') return { mood: 'run', line: '십장생 같은… 뛸 바엔 일찍 나오거라.' };
  if (tracking) return { mood: 'early', line: '흠, 여유 있구먼. 주옥같은 산책이로다.' };
  if (fullness != null && fullness < 15) return { mood: 'hungry', line: '굶은 양반은 체통도 없다. 딱 10분만 걷자.' };
  if (fullness != null && fullness < 30) return { mood: 'hungry', line: '배 속이 시베리아다. 밥은 밖에 있느니라.' };
  if (steps >= 8000) return { mood: 'praise', line: '…지만 재밌는 거 하네.' };
  if (weatherLine) return { mood: 'base', line: weatherLine };
  return { mood: 'base', line: `왔느냐. 오늘 ${steps.toLocaleString()}보다.` };
}
