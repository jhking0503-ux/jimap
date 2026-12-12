import type { LatLng } from '../utils/geo';

export type Place = LatLng & {
  id: string;
  name: string;
  kind: 'history' | 'spot' | 'shop';
  story: string; // 냥반이 들려주는 한 줄 사연
  icon: string; // 지도에 뜨는 작은 그림
};

/**
 * 장소: 대흥동 12곳(좌표는 OSM map.osm, 선통물천은 서울미래유산 CSV) + 마포구·여의도 17곳(좌표는 Nominatim/OSM).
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
  // 마포구
  { id: 'mangwon-hangang', icon: '🌊', name: '망원한강공원', kind: 'spot', latitude: 37.550193, longitude: 126.902161, story: '강바람 맞으러 왔다. 치킨 냄새는 덤이다.' },
  { id: 'mangwonjeong', icon: '🏯', name: '망원정 터', kind: 'history', latitude: 37.549903, longitude: 126.904602, story: '세종 형님 정자 자리다. 나도 여기선 경치 본다.' },
  { id: 'mangwon-market', icon: '🛒', name: '망원시장', kind: 'shop', latitude: 37.556621, longitude: 126.90605, story: '고로케 하나 사라. 내 몫까지.' },
  { id: 'jeoldusan', icon: '⛪', name: '절두산 순교성지', kind: 'history', latitude: 37.544401, longitude: 126.911869, story: '이름 무섭지? 와 보면 조용하다. 고개 숙이고 지나가라.' },
  { id: 'dangin-power', icon: '🏭', name: '당인리 발전소', kind: 'history', latitude: 37.544145, longitude: 126.918028, story: '우리나라 첫 화력발전소다. 나보다 일 많이 했다.' },
  { id: 'red-road', icon: '🎸', name: '홍대 레드로드', kind: 'spot', latitude: 37.548133, longitude: 126.920185, story: '젊음의 거리다. 넌 구경만 해라.' },
  { id: 'hongik-stn', icon: '🚇', name: '홍대입구역', kind: 'spot', latitude: 37.557414, longitude: 126.923773, story: '사람 많다. 꼬리 밟히지 않게 조심.' },
  { id: 'yeontral', icon: '🌿', name: '경의선숲길 연남동 구간', kind: 'history', latitude: 37.562166, longitude: 126.922649, story: '기찻길이 공원 됐다. 돗자리 깔 자리는 없다.' },
  { id: 'peace-park', icon: '🕊️', name: '평화의공원', kind: 'spot', latitude: 37.562773, longitude: 126.894296, story: '쓰레기 산 옆이 이렇게 됐다. 너도 될 수 있다.' },
  { id: 'haneul-park', icon: '🌾', name: '하늘공원', kind: 'history', latitude: 37.568064, longitude: 126.884978, story: '옛 난지도 쓰레기 산이다. 지금은 억새밭. 반전이지.' },
  { id: 'worldcup-stadium', icon: '⚽', name: '서울월드컵경기장', kind: 'spot', latitude: 37.568302, longitude: 126.897248, story: '2002년엔 다들 뛰었다. 난 걸었다.' },
  { id: 'oil-tank', icon: '🛢️', name: '문화비축기지', kind: 'history', latitude: 37.571033, longitude: 126.894163, story: '석유 숨겨 두던 탱크다. 지금은 내 비밀 기지.' },
  { id: 'gongdeok-market', icon: '🥟', name: '공덕시장', kind: 'shop', latitude: 37.544723, longitude: 126.953538, story: '족발·전 골목이다. 걸은 만큼만 먹어라.' },
  // 여의도
  { id: 'yeouido-park', icon: '🌳', name: '여의도공원', kind: 'history', latitude: 37.525536, longitude: 126.921586, story: '옛날엔 비행장이었다. 지금은 점심 산책장.' },
  { id: 'assembly', icon: '🏛️', name: '국회의사당', kind: 'spot', latitude: 37.528016, longitude: 126.917964, story: '지붕 열리면 로봇 나온다더라. 아직 못 봤다.' },
  { id: 'saetgang', icon: '🦆', name: '여의도샛강생태공원', kind: 'spot', latitude: 37.524581, longitude: 126.913785, story: '빌딩 옆에 늪이 있다. 회사 탈출로로 딱이다.' },
  { id: 'thehyundai', icon: '🛍️', name: '더현대 서울', kind: 'shop', latitude: 37.525964, longitude: 126.928418, story: '구경만 해라. 지갑은 내가 지킨다.' },
  { id: 'yeouido-hangang', icon: '🌊', name: '여의도한강공원', kind: 'spot', latitude: 37.525673, longitude: 126.936059, story: '퇴근하고 강 보러 와라. 야근보단 낫다.' },
  { id: 'building63', icon: '🏙️', name: '63빌딩', kind: 'spot', latitude: 37.51985, longitude: 126.940252, story: '옛날 서울 제일 높은 놈. 나도 왕년엔 그랬다.' },
];
