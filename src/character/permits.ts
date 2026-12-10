import { Alert, Linking } from 'react-native';

/**
 * 권한이 막혔을 때 냥반이 설정 열라고 알럿을 띄운다.
 * iOS는 한 번 거절하면 다시 못 물어봐서, 설정 앱으로 보내는 수밖에 없다.
 */
const WHY = {
  camera: { title: '카메라 막혔다', body: '증거 없이는 못 믿는다.\n설정에서 카메라 켜고 와라.' },
  location: { title: '위치 막혔다', body: '어딨는지 알아야 따라가지.\n설정에서 위치 켜라. "앱 쓰는 동안"이면 된다.' },
  motion: { title: '걸음 수 막혔다', body: '몇 걸음 걸었는지 내가 어찌 아냐.\n설정에서 동작 및 피트니스 켜라.' },
} as const;

export type PermitKind = keyof typeof WHY;

const shown = new Set<PermitKind>();

/** once=true면 앱 켜져 있는 동안 한 번만 (자동으로 뜨는 경우) */
export function askOpenSettings(kind: PermitKind, once = false) {
  if (once && shown.has(kind)) return;
  shown.add(kind);
  const w = WHY[kind];
  Alert.alert(`냥반: ${w.title}`, w.body, [
    { text: '나중에', style: 'cancel' },
    { text: '설정 열기', onPress: () => Linking.openSettings().catch(() => {}) },
  ]);
}
