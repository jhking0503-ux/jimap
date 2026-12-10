import type { LatLng } from '../utils/geo';

export type Place = LatLng & {
  id: string;
  name: string;
  kind: 'history' | 'spot' | 'shop';
  story: string; // 냥반이 들려주는 한 줄 사연
  icon: string; // 지도에 뜨는 작은 그림
};

/**
 * 대흥동 첫 장소 12곳. 좌표는 사용자가 받은 OSM 데이터(map.osm)에서, 선통물천은 서울미래유산 CSV에서.
 * 앱 안에 들어 있어 서버·호출 비용 없음. 체크인 반경은 useCheckIns의 RADIUS_M.
 */
export const PLACES: Place[] = [
  { id: 'daeheung-stn', icon: '🚇', name: '대흥역', kind: 'spot', latitude: 37.547699, longitude: 126.942345, story: '여기서 뛰는 인간 많더라. 일찍 나오면 안 뛴다.' },
  { id: 'forest-daeheung', icon: '🌿', name: '경의선숲길 대흥 구간', kind: 'history', latitude: 37.54628, longitude: 126.943345, story: '발밑으로 기차 다니던 길이다. 위는 이제 내 산책로.' },
  { id: 'asojeong', icon: '🏯', name: '아소정소공원', kind: 'history', latitude: 37.545506, longitude: 126.948095, story: '흥선대원군 별장 이름 딴 곳이다. 양반끼린 통하지.' },
  { id: 'seontongmulcheon', icon: '💧', name: '선통물천(마포하수터널)', kind: 'history', latitude: 37.550619, longitude: 126.94641, story: '일제강점기 인공 하천이 발밑에 있다. 아직도 일한다.' },
  { id: 'sogeumnaru', icon: '🧂', name: '마포소금나루도서관', kind: 'history', latitude: 37.549552, longitude: 126.946232, story: '염리동은 옛 소금 장수 마을. 그래서 짭짤하다.' },
  { id: 'albatross', icon: '🕊️', name: '서강대 알바트로스탑', kind: 'spot', latitude: 37.551457, longitude: 126.938604, story: '날개 크다고 땅에서 잘 걷는 거 아니다. 너처럼.' },
  { id: 'gonzaga', icon: '🎓', name: '곤자가프라자', kind: 'spot', latitude: 37.550962, longitude: 126.943228, story: '학생들 틈에 껴서 젊은 척 좀 해 봐라.' },
  { id: 'nogosan-park', icon: '⛰️', name: '노고산동체육공원', kind: 'spot', latitude: 37.553712, longitude: 126.942353, story: '언덕 다 올라와 놓고 숨찬 척하지 마라.' },
  { id: 'ssangryong', icon: '🐉', name: '쌍룡산근린공원', kind: 'spot', latitude: 37.552731, longitude: 126.94991, story: '용 두 마리라던데 비둘기 두 마리만 봤다.' },
  { id: 'nature-park', icon: '🌳', name: '자연보호공원', kind: 'spot', latitude: 37.547508, longitude: 126.93806, story: '이름 참 정직하다. 그래서 마음에 든다.' },
  { id: 'daeheung-church', icon: '⛪', name: '대흥동성당', kind: 'spot', latitude: 37.544065, longitude: 126.940584, story: '여기선 조용히 지나가라. 나도 꼬리 내린다.' },
  { id: 'yeomni-church', icon: '🔔', name: '염리동성당', kind: 'spot', latitude: 37.547476, longitude: 126.949509, story: '종소리 나면 밥때다. 내 밥때.' },
];
