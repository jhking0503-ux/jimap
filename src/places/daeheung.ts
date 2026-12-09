import type { LatLng } from '../utils/geo';

export type Place = LatLng & {
  id: string;
  name: string;
  kind: 'history' | 'spot' | 'shop';
  story: string; // 냥반이 들려주는 한 줄 사연
};

/**
 * 대흥동 첫 장소 목록. 좌표는 오픈스트리트맵 데이터로 다시 맞출 예정 (현재 임시값).
 * 앱 안에 들어 있어 서버·호출 비용 없음.
 */
export const PLACES: Place[] = [
  { id: 'daeheung-stn', name: '대흥역', kind: 'spot', latitude: 37.5477, longitude: 126.9421, story: '옛 이름은 동막. 철길이 놓이며 마을 기운이 끊겼다는 전설이 있지.' },
  { id: 'forest-daeheung', name: '경의선숲길 대흥동 구간', kind: 'history', latitude: 37.5472, longitude: 126.9436, story: '1929년 당인리 발전소로 가던 철길이 숲이 되었느니라. 걸으면 끊긴 기운이 다시 이어진다.' },
];
