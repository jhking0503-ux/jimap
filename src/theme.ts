import { useColorScheme } from 'react-native';

/** 밤산책 라임: 다크가 기본, 폰 설정이 라이트면 라이트 */
const dark = {
  bg: '#11151F',
  card: '#1A2030',
  border: '#2C3447',
  text: '#F2F4F8',
  sub: '#A3ABBD',
  lime: '#C6F432',
  limeText: '#C6F432',
  onLime: '#11151F',
  place: '#8FA8FF',
  stamp: '#FFB547',
  error: '#FF8A7A',
  bubble: '#F2F4F8',
  onBubble: '#11151F',
};

const light: typeof dark = {
  bg: '#F7F8F3',
  card: '#FFFFFF',
  border: '#DDE0D5',
  text: '#11151F',
  sub: '#5A6170',
  lime: '#C6F432',
  limeText: '#3F6B00',
  onLime: '#11151F',
  place: '#4A63D9',
  stamp: '#B86E00',
  error: '#C0392B',
  bubble: '#11151F',
  onBubble: '#F7F8F3',
};

export type Theme = typeof dark;

export function useTheme(): Theme {
  return useColorScheme() === 'light' ? light : dark;
}
