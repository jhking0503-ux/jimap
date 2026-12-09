import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * 냥반이 가입 때 묻는 생활 정보. 전부 선택, 건너뛰기 가능.
 * 이 폰(AsyncStorage)에만 저장하고 서버로 보내지 않는다.
 * 안 묻는 것: 이름, 생년월일, 성별, 연락처, 집·회사 주소, 건강·체중·질병(민감정보).
 * 호칭은 성별 대신 직접 고르게 한다.
 */
export type Call = '도령' | '낭자' | '주인장' | '나리';
export type AgeBand = 'teen' | '20s' | '30s' | '40s' | '50s_plus';
export type Lifestyle = 'office_worker' | 'univ_student' | 'teen_student' | 'flex_worker' | 'parent' | 'retired';
export type OutTime = 'before7' | '7to9' | 'after9' | 'none';
export type WalkTime = 'morning' | 'lunch' | 'evening' | 'night';
export type WalkWith = 'alone' | 'dog' | 'kid' | 'friend';
export const MBTIS = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'] as const;
export type Mbti = (typeof MBTIS)[number];
export type Like = 'noodle' | 'cafe' | 'bakery' | 'bunsik' | 'market' | 'books' | 'park';

export type Profile = {
  call?: Call;
  age?: AgeBand;
  lifestyle?: Lifestyle;
  outTime?: OutTime;
  walkTime?: WalkTime;
  walkWith?: WalkWith;
  likes?: Like[];
  mbti?: Mbti;
  /** 질문을 끝까지 봤거나 건너뛴 적 있음 */
  asked?: boolean;
};

const KEY = 'profile';

export async function loadProfile(): Promise<Profile> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as Profile) : {};
}

export async function saveProfile(p: Profile): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(p));
}

/** 유저가 고른 호칭 우선, 없으면 40대 이상은 나리, 나머지는 주인장 */
export function callOf(p: Profile): Call {
  if (p.call) return p.call;
  if (p.age === '40s' || p.age === '50s_plus') return '나리';
  return '주인장';
}

type Option<T> = { value: T; label: string };
export type Question =
  | { key: 'call'; ask: string; multi?: false; options: Option<Call>[] }
  | { key: 'age'; ask: string; multi?: false; options: Option<AgeBand>[] }
  | { key: 'lifestyle'; ask: string; multi?: false; options: Option<Lifestyle>[] }
  | { key: 'outTime'; ask: string; multi?: false; options: Option<OutTime>[] }
  | { key: 'walkTime'; ask: string; multi?: false; options: Option<WalkTime>[] }
  | { key: 'walkWith'; ask: string; multi?: false; options: Option<WalkWith>[] }
  | { key: 'mbti'; ask: string; multi?: false; options: Option<Mbti>[] }
  | { key: 'likes'; ask: string; multi: true; options: Option<Like>[] };

/** 냥반이 하나씩 묻는다. 짧게, 깐족 톤 */
export const QUESTIONS: Question[] = [
  {
    key: 'call',
    ask: '뭐라고 불러 주랴.',
    options: [
      { value: '도령', label: '도령' },
      { value: '낭자', label: '낭자' },
      { value: '주인장', label: '주인장' },
      { value: '나리', label: '나리' },
    ],
  },
  {
    key: 'age',
    ask: '나이대만. 생일은 안 묻는다.',
    options: [
      { value: 'teen', label: '10대' },
      { value: '20s', label: '20대' },
      { value: '30s', label: '30대' },
      { value: '40s', label: '40대' },
      { value: '50s_plus', label: '50대 이상' },
    ],
  },
  {
    key: 'lifestyle',
    ask: '평일엔 주로 뭐 하느냐.',
    options: [
      { value: 'office_worker', label: '회사 다님' },
      { value: 'univ_student', label: '대학생' },
      { value: 'teen_student', label: '중고등학생' },
      { value: 'flex_worker', label: '자유롭게 일함' },
      { value: 'parent', label: '육아 중' },
      { value: 'retired', label: '쉬는 중' },
    ],
  },
  {
    key: 'outTime',
    ask: '아침엔 몇 시쯤 나가느냐.',
    options: [
      { value: 'before7', label: '7시 전' },
      { value: '7to9', label: '7~9시' },
      { value: 'after9', label: '9시 넘어서' },
      { value: 'none', label: '정해진 거 없음' },
    ],
  },
  {
    key: 'walkTime',
    ask: '걷기 좋은 때는 언제냐.',
    options: [
      { value: 'morning', label: '아침' },
      { value: 'lunch', label: '점심' },
      { value: 'evening', label: '저녁' },
      { value: 'night', label: '밤' },
    ],
  },
  {
    key: 'walkWith',
    ask: '주로 누구랑 걷느냐.',
    options: [
      { value: 'alone', label: '혼자' },
      { value: 'dog', label: '강아지랑' },
      { value: 'kid', label: '아이랑' },
      { value: 'friend', label: '친구·연인이랑' },
    ],
  },
  {
    key: 'mbti',
    ask: 'MBTI 뭐냐. 몰라도 된다.',
    options: MBTIS.map((m) => ({ value: m, label: m })),
  },
  {
    key: 'likes',
    ask: '좋아하는 가게. 여러 개 골라라.',
    multi: true,
    options: [
      { value: 'noodle', label: '노포 밥집' },
      { value: 'cafe', label: '카페' },
      { value: 'bakery', label: '빵집' },
      { value: 'bunsik', label: '분식' },
      { value: 'market', label: '시장' },
      { value: 'books', label: '책방·문구' },
      { value: 'park', label: '공원·숲길' },
    ],
  },
];
