import { useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';
import { kv } from './storage/kv';

/** 밤산책 라임: 다크가 기본. 폰 설정을 따르되, 앱 안 버튼으로 라이트·다크 고정 가능 */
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

export type ThemeMode = 'auto' | 'light' | 'dark';

// 앱 안 전환: 모든 화면이 같이 바뀌도록 작은 공용 저장소
let mode: ThemeMode = 'auto';
const subs = new Set<() => void>();
const KEY = 'theme:mode';
kv.getItem(KEY).then((v) => {
  if (v === 'light' || v === 'dark') setThemeMode(v);
});

export function setThemeMode(m: ThemeMode) {
  mode = m;
  kv.setItem(KEY, m).catch(() => {});
  subs.forEach((f) => f());
}

function subscribe(f: () => void) {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}

export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribe, () => mode);
}

export function useIsLight(): boolean {
  const sys = useColorScheme();
  const m = useThemeMode();
  return m === 'auto' ? sys === 'light' : m === 'light';
}

export function useTheme(): Theme {
  return useIsLight() ? light : dark;
}
