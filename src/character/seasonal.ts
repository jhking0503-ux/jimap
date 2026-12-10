/**
 * 제철 메뉴와 옷차림 (대사 뱅크 v5 data). 제철은 일반적인 대략 기준.
 * pub(술집) 업종은 성인 인증 유저에게만 쓰기로 해서 지금은 안 쓴다.
 */
export type Food = { ingredient: string; menus: string[]; shop_types: string[] };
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

export const SEASONAL_FOOD: Record<string, Food[]> = {"1": [{"ingredient": "굴", "menus": ["굴국밥", "굴전"], "shop_types": ["soup", "korean"]}, {"ingredient": "방어", "menus": ["방어회"], "shop_types": ["seafood", "pub"]}, {"ingredient": "과메기", "menus": ["과메기"], "shop_types": ["seafood", "pub"]}, {"ingredient": "시금치", "menus": ["시금치나물 백반"], "shop_types": ["korean"]}, {"ingredient": "귤", "menus": ["귤"], "shop_types": ["fruit", "market"]}], "2": [{"ingredient": "꼬막", "menus": ["꼬막비빔밥"], "shop_types": ["korean", "seafood"]}, {"ingredient": "딸기", "menus": ["딸기 케이크", "딸기 라떼"], "shop_types": ["bakery", "cafe", "fruit"]}, {"ingredient": "냉이", "menus": ["냉이 된장찌개"], "shop_types": ["korean"]}, {"ingredient": "한라봉", "menus": ["한라봉"], "shop_types": ["fruit"]}], "3": [{"ingredient": "냉이", "menus": ["냉이 된장찌개"], "shop_types": ["korean"]}, {"ingredient": "달래", "menus": ["달래 간장 비빔밥"], "shop_types": ["korean"]}, {"ingredient": "주꾸미", "menus": ["주꾸미볶음"], "shop_types": ["korean", "seafood"]}, {"ingredient": "딸기", "menus": ["딸기 디저트"], "shop_types": ["bakery", "cafe"]}], "4": [{"ingredient": "주꾸미", "menus": ["주꾸미샤브"], "shop_types": ["seafood", "korean"]}, {"ingredient": "두릅", "menus": ["두릅전"], "shop_types": ["korean", "pub"]}, {"ingredient": "쑥", "menus": ["쑥떡", "쑥 라떼"], "shop_types": ["cafe", "market", "bakery"]}, {"ingredient": "도다리", "menus": ["도다리쑥국"], "shop_types": ["seafood", "soup"]}], "5": [{"ingredient": "멍게", "menus": ["멍게비빔밥"], "shop_types": ["seafood", "korean"]}, {"ingredient": "참외", "menus": ["참외"], "shop_types": ["fruit", "market"]}, {"ingredient": "마늘종", "menus": ["마늘종 볶음 백반"], "shop_types": ["korean"]}], "6": [{"ingredient": "매실", "menus": ["매실 에이드"], "shop_types": ["cafe"]}, {"ingredient": "감자", "menus": ["감자전", "감자탕"], "shop_types": ["korean", "soup", "pub"]}, {"ingredient": "오이", "menus": ["오이냉국", "오이소박이"], "shop_types": ["korean"]}, {"ingredient": "장어", "menus": ["장어덮밥"], "shop_types": ["korean", "seafood"]}], "7": [{"ingredient": "옥수수", "menus": ["찐 옥수수"], "shop_types": ["market"]}, {"ingredient": "수박", "menus": ["수박 주스", "수박 빙수"], "shop_types": ["cafe", "fruit"]}, {"ingredient": "복숭아", "menus": ["복숭아 디저트"], "shop_types": ["cafe", "bakery", "fruit"]}, {"ingredient": "민어", "menus": ["민어탕"], "shop_types": ["seafood", "soup"]}], "8": [{"ingredient": "복숭아", "menus": ["복숭아"], "shop_types": ["fruit", "market"]}, {"ingredient": "포도", "menus": ["포도"], "shop_types": ["fruit"]}, {"ingredient": "가지", "menus": ["가지볶음 백반"], "shop_types": ["korean"]}, {"ingredient": "콩", "menus": ["콩국수"], "shop_types": ["noodle"]}], "9": [{"ingredient": "전어", "menus": ["전어구이"], "shop_types": ["seafood", "pub"]}, {"ingredient": "대하", "menus": ["대하구이"], "shop_types": ["seafood", "pub"]}, {"ingredient": "배", "menus": ["배"], "shop_types": ["fruit"]}, {"ingredient": "고구마", "menus": ["군고구마", "고구마 라떼"], "shop_types": ["market", "cafe"]}], "10": [{"ingredient": "꽃게", "menus": ["꽃게탕", "간장게장"], "shop_types": ["seafood", "korean"]}, {"ingredient": "사과", "menus": ["사과 파이"], "shop_types": ["bakery", "fruit"]}, {"ingredient": "밤", "menus": ["군밤", "밤 라떼"], "shop_types": ["market", "cafe"]}, {"ingredient": "고등어", "menus": ["고등어구이"], "shop_types": ["korean"]}], "11": [{"ingredient": "굴", "menus": ["굴보쌈"], "shop_types": ["korean", "pub"]}, {"ingredient": "배추", "menus": ["보쌈", "김장 겉절이"], "shop_types": ["korean"]}, {"ingredient": "유자", "menus": ["유자차"], "shop_types": ["cafe"]}, {"ingredient": "귤", "menus": ["귤"], "shop_types": ["fruit", "market"]}], "12": [{"ingredient": "방어", "menus": ["방어회"], "shop_types": ["seafood", "pub"]}, {"ingredient": "굴", "menus": ["굴국밥"], "shop_types": ["soup"]}, {"ingredient": "무", "menus": ["뭇국 백반", "어묵탕"], "shop_types": ["korean", "bunsik"]}, {"ingredient": "팥", "menus": ["팥죽", "붕어빵"], "shop_types": ["korean", "bunsik", "market"]}]};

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
export const BANCHAN: Record<string, string[]> = {
  '1': ['시금치나물', '굴무침', '무생채', '꼬막무침'],
  '2': ['꼬막무침', '냉이무침', '시금치나물', '봄동겉절이'],
  '3': ['달래무침', '냉이무침', '봄동겉절이', '돌나물무침'],
  '4': ['두릅숙회', '쑥국', '취나물볶음', '미나리무침'],
  '5': ['마늘종볶음', '머위나물', '멍게무침', '참나물무침'],
  '6': ['오이소박이', '감자조림', '애호박볶음', '매실장아찌'],
  '7': ['오이냉국', '가지무침', '깻잎찜', '열무김치'],
  '8': ['가지볶음', '호박잎쌈', '고추장아찌', '콩자반'],
  '9': ['고구마줄기볶음', '토란국', '버섯볶음', '깻잎장아찌'],
  '10': ['고등어조림', '무나물', '연근조림', '도토리묵무침'],
  '11': ['배추겉절이', '굴무침', '무생채', '시래기된장무침'],
  '12': ['무생채', '굴무침', '시금치나물', '동치미'],
};
export const banchanOf = (d = new Date()) => BANCHAN[String(d.getMonth() + 1)] ?? [];
