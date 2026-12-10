/**
 * 제철 메뉴와 옷차림. 달마다 재료 12개(수산물·채소·과일·곡물) + 반찬 8개.
 * 수산물은 해양수산부 '2026 이달의 수산물'(3~12월) 품목을 포함하고, 나머지는 일반적인 제철 기준(대략, 산지·해마다 다름).
 * pub(술집) 업종은 성인 인증 유저에게만 쓰기로 해서 지금은 안 쓴다.
 */
/** kind: 수=수산물, 채=채소, 과=과일, 곡=곡물·기타 */
export type Food = { ingredient: string; menus: string[]; shop_types: string[]; kind?: '수' | '채' | '과' | '곡' };
export type Band = { min?: number; max?: number; items: string[]; lines: string[] };

export const MENU_LINES: { seasonal: string[]; weather: Record<string, string[]> } = {
 "seasonal": [
  "지금 {ingredient} 철이다. {place} 가 봐라.",
  "{ingredient} 철인데 안 먹으면 손해다. 내 손해다.",
  "{menu} 먹으러 가자. 내가 먹고 싶은 거 아니다.",
  "{place}에 {menu} 있다더라. 감다살 피셜이다.",
  "제철 {ingredient}다. 걸어가서 먹으면 두 배 맛있다.",
  "오늘 밥은 {menu}다. 이유는 묻지 마라.",
  "{ingredient} 철 지나면 1년 기다린다. 가자.",
  "배고프지? {place}까지 {km}km. 딱 산책이다."
 ],
 "weather": {
  "rain": [
   "비 온다. 전 먹는 날이다. 국룰이다.",
   "비 오는 날 칼국수. 이건 법이다."
  ],
  "cold": [
   "추우니까 국밥. 걱정 아니고 상식이다.",
   "붕어빵 냄새 난다. 따라가거라."
  ],
  "hot": [
   "더우니까 냉면. 네가 쓰러지면 곤란하다.",
   "빙수 먹고 와라. 그늘로 걸어서."
  ],
  "snow": [
   "눈 온다. 호빵 하나 사 와라. 내 것도."
  ]
 }
};

export const SEASONAL_FOOD: Record<string, Food[]> = {"1": [{"ingredient": "굴", "menus": ["굴국밥", "굴전"], "shop_types": ["soup", "korean"], "kind": "수"}, {"ingredient": "방어", "menus": ["방어회"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "과메기", "menus": ["과메기"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "대구", "menus": ["대구탕", "대구지리"], "shop_types": ["soup", "seafood"], "kind": "수"}, {"ingredient": "꼬막", "menus": ["꼬막비빔밥"], "shop_types": ["korean", "seafood"], "kind": "수"}, {"ingredient": "명태", "menus": ["동태찌개", "황태해장국"], "shop_types": ["soup", "korean"], "kind": "수"}, {"ingredient": "시금치", "menus": ["시금치나물 백반"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "우엉", "menus": ["우엉조림 김밥"], "shop_types": ["bunsik", "korean"], "kind": "채"}, {"ingredient": "연근", "menus": ["연근조림 백반"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "귤", "menus": ["귤"], "shop_types": ["fruit", "market"], "kind": "과"}, {"ingredient": "한라봉", "menus": ["한라봉 에이드"], "shop_types": ["cafe", "fruit"], "kind": "과"}, {"ingredient": "딸기", "menus": ["딸기 케이크"], "shop_types": ["bakery", "cafe"], "kind": "과"}], "2": [{"ingredient": "꼬막", "menus": ["꼬막비빔밥"], "shop_types": ["korean", "seafood"], "kind": "수"}, {"ingredient": "굴", "menus": ["굴국밥"], "shop_types": ["soup"], "kind": "수"}, {"ingredient": "대구", "menus": ["대구탕"], "shop_types": ["soup", "seafood"], "kind": "수"}, {"ingredient": "삼치", "menus": ["삼치구이"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "파래", "menus": ["파래무침 백반"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "매생이", "menus": ["매생이굴국"], "shop_types": ["soup", "korean"], "kind": "수"}, {"ingredient": "냉이", "menus": ["냉이 된장찌개"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "봄동", "menus": ["봄동 겉절이 비빔밥"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "시금치", "menus": ["시금치나물"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "딸기", "menus": ["딸기 라떼", "딸기 케이크"], "shop_types": ["cafe", "bakery"], "kind": "과"}, {"ingredient": "한라봉", "menus": ["한라봉"], "shop_types": ["fruit"], "kind": "과"}, {"ingredient": "천혜향", "menus": ["천혜향"], "shop_types": ["fruit"], "kind": "과"}], "3": [{"ingredient": "도다리", "menus": ["도다리쑥국"], "shop_types": ["soup", "seafood"], "kind": "수"}, {"ingredient": "멍게", "menus": ["멍게비빔밥"], "shop_types": ["seafood", "korean"], "kind": "수"}, {"ingredient": "주꾸미", "menus": ["주꾸미볶음"], "shop_types": ["korean", "seafood"], "kind": "수"}, {"ingredient": "바지락", "menus": ["바지락칼국수"], "shop_types": ["noodle", "soup"], "kind": "수"}, {"ingredient": "미더덕", "menus": ["미더덕찜"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "냉이", "menus": ["냉이 된장찌개"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "달래", "menus": ["달래 간장 비빔밥"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "쑥", "menus": ["쑥떡", "쑥 라떼"], "shop_types": ["cafe", "bakery", "market"], "kind": "채"}, {"ingredient": "봄동", "menus": ["봄동 겉절이"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "돌나물", "menus": ["돌나물 비빔밥"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "딸기", "menus": ["딸기 디저트"], "shop_types": ["bakery", "cafe"], "kind": "과"}, {"ingredient": "한라봉", "menus": ["한라봉"], "shop_types": ["fruit"], "kind": "과"}], "4": [{"ingredient": "가자미", "menus": ["가자미구이", "가자미조림"], "shop_types": ["korean", "seafood"], "kind": "수"}, {"ingredient": "홍어", "menus": ["홍어삼합"], "shop_types": ["seafood", "korean"], "kind": "수"}, {"ingredient": "주꾸미", "menus": ["주꾸미샤브"], "shop_types": ["seafood", "korean"], "kind": "수"}, {"ingredient": "바지락", "menus": ["바지락칼국수"], "shop_types": ["noodle", "soup"], "kind": "수"}, {"ingredient": "도다리", "menus": ["도다리쑥국"], "shop_types": ["seafood", "soup"], "kind": "수"}, {"ingredient": "키조개", "menus": ["키조개 관자구이"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "두릅", "menus": ["두릅전"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "미나리", "menus": ["미나리 삼겹살"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "취나물", "menus": ["취나물 비빔밥"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "쑥", "menus": ["쑥떡", "쑥 라떼"], "shop_types": ["cafe", "market", "bakery"], "kind": "채"}, {"ingredient": "죽순", "menus": ["죽순볶음"], "shop_types": ["korean", "chinese"], "kind": "채"}, {"ingredient": "딸기", "menus": ["딸기"], "shop_types": ["fruit"], "kind": "과"}], "5": [{"ingredient": "다시마", "menus": ["다시마쌈"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "조피볼락(우럭)", "menus": ["우럭매운탕", "우럭회"], "shop_types": ["seafood", "soup"], "kind": "수"}, {"ingredient": "멍게", "menus": ["멍게비빔밥"], "shop_types": ["seafood", "korean"], "kind": "수"}, {"ingredient": "꽃게(암)", "menus": ["꽃게찜"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "병어", "menus": ["병어조림"], "shop_types": ["korean", "seafood"], "kind": "수"}, {"ingredient": "오징어", "menus": ["오징어볶음"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "마늘종", "menus": ["마늘종볶음 백반"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "완두콩", "menus": ["완두콩밥"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "양파", "menus": ["양파링"], "shop_types": ["bunsik"], "kind": "채"}, {"ingredient": "참외", "menus": ["참외"], "shop_types": ["fruit", "market"], "kind": "과"}, {"ingredient": "토마토", "menus": ["토마토 주스"], "shop_types": ["cafe"], "kind": "과"}, {"ingredient": "매실", "menus": ["매실 에이드"], "shop_types": ["cafe"], "kind": "과"}], "6": [{"ingredient": "키조개", "menus": ["키조개 관자구이"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "전갱이", "menus": ["전갱이구이"], "shop_types": ["korean", "japanese"], "kind": "수"}, {"ingredient": "장어", "menus": ["장어덮밥", "장어구이"], "shop_types": ["korean", "japanese", "seafood"], "kind": "수"}, {"ingredient": "오징어", "menus": ["오징어순대"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "전복", "menus": ["전복죽"], "shop_types": ["korean", "soup"], "kind": "수"}, {"ingredient": "감자", "menus": ["감자전", "감자탕"], "shop_types": ["korean", "soup"], "kind": "채"}, {"ingredient": "오이", "menus": ["오이냉국", "오이소박이"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "애호박", "menus": ["애호박전"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "양배추", "menus": ["양배추쌈"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "매실", "menus": ["매실 에이드"], "shop_types": ["cafe"], "kind": "과"}, {"ingredient": "자두", "menus": ["자두"], "shop_types": ["fruit"], "kind": "과"}, {"ingredient": "수박", "menus": ["수박 주스"], "shop_types": ["cafe", "fruit"], "kind": "과"}], "7": [{"ingredient": "민어", "menus": ["민어탕", "민어회"], "shop_types": ["seafood", "soup"], "kind": "수"}, {"ingredient": "전복", "menus": ["전복삼계탕", "전복죽"], "shop_types": ["soup", "korean"], "kind": "수"}, {"ingredient": "갯장어", "menus": ["갯장어 샤브"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "성게", "menus": ["성게비빔밥"], "shop_types": ["seafood", "japanese"], "kind": "수"}, {"ingredient": "옥수수", "menus": ["찐 옥수수"], "shop_types": ["market"], "kind": "채"}, {"ingredient": "가지", "menus": ["가지튀김"], "shop_types": ["chinese", "korean"], "kind": "채"}, {"ingredient": "깻잎", "menus": ["깻잎전"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "열무", "menus": ["열무국수", "열무비빔밥"], "shop_types": ["noodle", "korean"], "kind": "채"}, {"ingredient": "콩", "menus": ["콩국수"], "shop_types": ["noodle"], "kind": "곡"}, {"ingredient": "수박", "menus": ["수박 주스", "수박 빙수"], "shop_types": ["cafe", "fruit"], "kind": "과"}, {"ingredient": "복숭아", "menus": ["복숭아 디저트"], "shop_types": ["cafe", "bakery", "fruit"], "kind": "과"}, {"ingredient": "블루베리", "menus": ["블루베리 스무디"], "shop_types": ["cafe"], "kind": "과"}], "8": [{"ingredient": "새우", "menus": ["새우튀김", "새우구이"], "shop_types": ["seafood", "japanese"], "kind": "수"}, {"ingredient": "장어", "menus": ["장어구이"], "shop_types": ["seafood", "korean"], "kind": "수"}, {"ingredient": "전복", "menus": ["전복죽"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "갈치", "menus": ["갈치조림", "갈치구이"], "shop_types": ["korean", "seafood"], "kind": "수"}, {"ingredient": "오징어", "menus": ["오징어순대"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "가지", "menus": ["가지볶음 백반"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "고추", "menus": ["고추전", "고추장아찌"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "호박잎", "menus": ["호박잎쌈"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "콩", "menus": ["콩국수"], "shop_types": ["noodle"], "kind": "곡"}, {"ingredient": "옥수수", "menus": ["찐 옥수수"], "shop_types": ["market"], "kind": "채"}, {"ingredient": "복숭아", "menus": ["복숭아"], "shop_types": ["fruit", "market"], "kind": "과"}, {"ingredient": "포도", "menus": ["포도"], "shop_types": ["fruit"], "kind": "과"}], "9": [{"ingredient": "전어", "menus": ["전어구이", "전어회"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "향어", "menus": ["향어회"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "대하", "menus": ["대하구이"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "꽃게(수)", "menus": ["꽃게탕"], "shop_types": ["seafood", "soup"], "kind": "수"}, {"ingredient": "고등어", "menus": ["고등어구이"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "갈치", "menus": ["갈치조림"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "고구마", "menus": ["군고구마", "고구마 라떼"], "shop_types": ["market", "cafe"], "kind": "채"}, {"ingredient": "토란", "menus": ["토란국"], "shop_types": ["korean", "soup"], "kind": "채"}, {"ingredient": "버섯", "menus": ["버섯전골"], "shop_types": ["soup", "korean"], "kind": "채"}, {"ingredient": "배", "menus": ["배"], "shop_types": ["fruit"], "kind": "과"}, {"ingredient": "사과", "menus": ["사과"], "shop_types": ["fruit"], "kind": "과"}, {"ingredient": "무화과", "menus": ["무화과 타르트"], "shop_types": ["bakery", "cafe"], "kind": "과"}], "10": [{"ingredient": "미꾸라지", "menus": ["추어탕"], "shop_types": ["soup", "korean"], "kind": "수"}, {"ingredient": "멸치", "menus": ["멸치쌈밥", "멸치국수"], "shop_types": ["korean", "noodle"], "kind": "수"}, {"ingredient": "꽃게", "menus": ["꽃게탕", "간장게장"], "shop_types": ["seafood", "korean"], "kind": "수"}, {"ingredient": "고등어", "menus": ["고등어구이"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "대하", "menus": ["대하구이"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "삼치", "menus": ["삼치구이"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "늙은호박", "menus": ["호박죽"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "도토리", "menus": ["도토리묵무침"], "shop_types": ["korean"], "kind": "곡"}, {"ingredient": "밤", "menus": ["군밤", "밤 라떼"], "shop_types": ["market", "cafe"], "kind": "곡"}, {"ingredient": "사과", "menus": ["사과 파이"], "shop_types": ["bakery", "fruit"], "kind": "과"}, {"ingredient": "감", "menus": ["단감", "홍시"], "shop_types": ["fruit", "market"], "kind": "과"}, {"ingredient": "석류", "menus": ["석류 에이드"], "shop_types": ["cafe"], "kind": "과"}], "11": [{"ingredient": "삼치", "menus": ["삼치구이", "삼치회"], "shop_types": ["korean", "seafood"], "kind": "수"}, {"ingredient": "가리비", "menus": ["가리비찜", "가리비구이"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "굴", "menus": ["굴보쌈"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "방어", "menus": ["방어회"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "도루묵", "menus": ["도루묵조림"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "대구", "menus": ["대구탕"], "shop_types": ["soup", "seafood"], "kind": "수"}, {"ingredient": "배추", "menus": ["보쌈", "김장 겉절이"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "무", "menus": ["뭇국 백반"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "브로콜리", "menus": ["브로콜리 숙회"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "유자", "menus": ["유자차"], "shop_types": ["cafe"], "kind": "과"}, {"ingredient": "귤", "menus": ["귤"], "shop_types": ["fruit", "market"], "kind": "과"}, {"ingredient": "사과", "menus": ["사과"], "shop_types": ["fruit"], "kind": "과"}], "12": [{"ingredient": "굴", "menus": ["굴국밥", "굴전", "굴보쌈"], "shop_types": ["soup", "korean"], "kind": "수"}, {"ingredient": "숭어", "menus": ["숭어회"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "방어", "menus": ["방어회"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "꼬막", "menus": ["꼬막무침 백반"], "shop_types": ["korean"], "kind": "수"}, {"ingredient": "과메기", "menus": ["과메기"], "shop_types": ["seafood"], "kind": "수"}, {"ingredient": "대구", "menus": ["대구탕", "대구지리"], "shop_types": ["soup", "seafood"], "kind": "수"}, {"ingredient": "홍합", "menus": ["홍합탕", "짬뽕"], "shop_types": ["soup", "chinese"], "kind": "수"}, {"ingredient": "무", "menus": ["뭇국 백반", "어묵탕"], "shop_types": ["korean", "bunsik"], "kind": "채"}, {"ingredient": "시금치", "menus": ["시금치나물 백반"], "shop_types": ["korean"], "kind": "채"}, {"ingredient": "팥", "menus": ["팥죽", "붕어빵"], "shop_types": ["korean", "bunsik", "market"], "kind": "곡"}, {"ingredient": "귤", "menus": ["귤"], "shop_types": ["fruit", "market"], "kind": "과"}, {"ingredient": "유자", "menus": ["유자차"], "shop_types": ["cafe"], "kind": "과"}]};

export const OUTFIT: { bands: Band[]; modifiers: Record<string, { items: string[]; lines: string[] }> } = {
 "bands": [
  {
   "max": -5,
   "items": [
    "롱패딩",
    "목도리",
    "장갑",
    "귀마개"
   ],
   "lines": [
    "영하 {temp}도다. 롱패딩. 이건 명령이다.",
    "목도리, 장갑 다 해라. 걱정 아니고 규칙이다.",
    "얼어 죽으면 내 밥은 누가 주냐. 껴입어라."
   ]
  },
  {
   "min": -4,
   "max": 4,
   "items": [
    "패딩",
    "목도리",
    "장갑"
   ],
   "lines": [
    "영하다. 목도리 둘러라. 걱정한 거 아니다.",
    "패딩 입어라. 멋은 봄에 부려라.",
    "손 시렵다. 장갑 챙겨라. 내 말 들어라."
   ]
  },
  {
   "min": 5,
   "max": 11,
   "items": [
    "코트",
    "니트",
    "히트텍"
   ],
   "lines": [
    "코트 각이다. 안에 니트 하나.",
    "얇게 입으면 후회한다. 너 말고 내가."
   ]
  },
  {
   "min": 12,
   "max": 16,
   "items": [
    "트렌치코트",
    "가디건",
    "맨투맨"
   ],
   "lines": [
    "가디건 하나 들고 나가라. 저녁엔 춥다.",
    "트렌치코트 날씨다. 멋 부려도 된다. 오늘만."
   ]
  },
  {
   "min": 17,
   "max": 22,
   "items": [
    "얇은 셔츠",
    "긴팔 티",
    "얇은 가디건"
   ],
   "lines": [
    "걷기 딱 좋은 온도다. 핑계 없다.",
    "긴팔 하나면 된다. 고민하지 마라."
   ]
  },
  {
   "min": 23,
   "max": 27,
   "items": [
    "반팔",
    "얇은 바지"
   ],
   "lines": [
    "반팔이다. 그늘로 걸어라.",
    "땀 날 거다. 손수건 챙겨라. 걱정 아니다."
   ]
  },
  {
   "min": 28,
   "items": [
    "반팔",
    "반바지",
    "모자",
    "물"
   ],
   "lines": [
    "{temp}도다. 모자 써라. 갓은 내 거다.",
    "물 들고 나가라. 쓰러지면 내가 곤란하다."
   ]
  }
 ],
 "modifiers": {
  "rain": {
   "items": [
    "우산",
    "방수 신발"
   ],
   "lines": [
    "우산 챙겨라. 젖으면 내가 귀찮다.",
    "흰 신발 신지 마라. 경고했다."
   ]
  },
  "snow": {
   "items": [
    "미끄럼 방지 신발"
   ],
   "lines": [
    "눈길이다. 미끄러운 신발 신지 마라."
   ]
  },
  "dust": {
   "items": [
    "마스크(KF94)"
   ],
   "lines": [
    "마스크 써라. 네 폐 걱정… 아니다."
   ]
  },
  "wind": {
   "items": [
    "바람막이",
    "모자"
   ],
   "lines": [
    "바람 분다. 모자 꽉 써라. 나는 갓 잡는다."
   ]
  },
  "uv": {
   "items": [
    "선크림",
    "모자"
   ],
   "lines": [
    "자외선 세다. 선크림 발라라. 저속노화다."
   ]
  }
 }
};

/** 이번 달 제철 (술집 업종만 있는 건 뺌) */
export function foodsOf(d = new Date()): Food[] {
  return (SEASONAL_FOOD[String(d.getMonth() + 1)] ?? []).filter((f) => f.shop_types.some((t) => t !== 'pub'));
}

/** 체감온도로 옷차림 구간 */
export function bandOf(feels: number): Band {
  const t = Math.round(feels);
  return OUTFIT.bands.find((b) => (b.min == null || t >= b.min) && (b.max == null || t <= b.max)) ?? OUTFIT.bands[OUTFIT.bands.length - 1];
}

/** 달마다 집에서 흔히 해 먹는 제철 반찬 (일반 상식 기준, 대략) */
export const BANCHAN: Record<string, string[]> = {"1": ["시금치나물", "굴무침", "무생채", "꼬막무침", "우엉조림", "연근조림", "동태전", "콩나물무침"], "2": ["꼬막무침", "냉이무침", "봄동겉절이", "시금치나물", "파래무침", "매생이전", "달래장", "김자반"], "3": ["달래무침", "냉이무침", "봄동겉절이", "돌나물무침", "쑥버무리", "주꾸미숙회", "미나리무침", "두부조림"], "4": ["두릅숙회", "취나물볶음", "미나리무침", "쑥국", "죽순볶음", "가자미조림", "머위나물", "달걀말이"], "5": ["마늘종볶음", "머위나물", "멍게무침", "참나물무침", "완두콩조림", "병어조림", "오징어젓", "양파장아찌"], "6": ["오이소박이", "감자조림", "애호박볶음", "매실장아찌", "양배추찜", "오징어볶음", "깻잎장아찌", "감자채볶음"], "7": ["오이냉국", "가지무침", "깻잎찜", "열무김치", "노각무침", "호박나물", "고추장아찌", "전복장"], "8": ["가지볶음", "호박잎쌈", "고추장아찌", "콩자반", "고추전", "갈치조림", "부추전", "노각무침"], "9": ["고구마줄기볶음", "토란국", "버섯볶음", "깻잎장아찌", "고등어조림", "도라지무침", "전어무침", "숙주나물"], "10": ["고등어조림", "무나물", "연근조림", "도토리묵무침", "호박죽", "멸치볶음", "추어 시래기국", "감말랭이"], "11": ["배추겉절이", "굴무침", "무생채", "시래기된장무침", "도루묵찌개", "브로콜리숙회", "총각김치", "삼치조림"], "12": ["무생채", "굴무침", "시금치나물", "동치미", "꼬막무침", "홍합탕", "시래기국", "물김치"]};
export const banchanOf = (d = new Date()) => BANCHAN[String(d.getMonth() + 1)] ?? [];
