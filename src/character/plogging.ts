import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

/**
 * 줍줍 사진 인증: 앱 카메라로 그 자리에서 두 장 (쓰레기 → 치운 자리).
 * 앨범에서 고르기는 없다 (launchCameraAsync만 씀). 사진은 서버로 안 보내고 저장도 안 한다.
 * 두 장 사이 5초 이상이어야 인정.
 */
const MIN_GAP_MS = 5_000;

function ask(title: string, body: string, ok: string): Promise<boolean> {
  return new Promise((resolve) =>
    Alert.alert(title, body, [
      { text: '그만둘래', style: 'cancel', onPress: () => resolve(false) },
      { text: ok, onPress: () => resolve(true) },
    ]),
  );
}

async function shoot(): Promise<boolean> {
  const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.2, allowsEditing: false, exif: false });
  return !r.canceled && r.assets.length > 0;
}

export type ProofResult = 'ok' | 'denied' | 'canceled' | 'too_fast';

export async function provePickup(): Promise<ProofResult> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return 'denied';
  if (!(await ask('골목 냥반', '쓰레기부터 찍어라. 증거다.', '찍기'))) return 'canceled';
  if (!(await shoot())) return 'canceled';
  const first = Date.now();
  if (!(await ask('골목 냥반', '주웠으면 빈 자리 찍어라. 깨끗하게.', '찍기'))) return 'canceled';
  if (!(await shoot())) return 'canceled';
  return Date.now() - first < MIN_GAP_MS ? 'too_fast' : 'ok';
}

export const PROOF_LINES: Record<Exclude<ProofResult, 'ok'>, string> = {
  denied: '카메라를 막아 놨구나. 설정에서 열어라.',
  canceled: '사진 없으면 못 믿는다. 양아치냐.',
  too_fast: '줍는 데 5초도 안 걸렸다고? 수상하다.',
};
