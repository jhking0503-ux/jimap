/** 도감: 동네 길냥이 NPC와 길거리 생물 (대사 뱅크 v5에서 첫 대사만). 만나는 기능 전까지는 잠금 표시 */
export type Cat = { id: string; name: string; look: string; desc: string; line: string };
export type Critter = { id: string; name: string; species: string; where: string; line: string };

export const CATS: Cat[] = [
 {
  "id": "teto",
  "name": "테토",
  "look": "점박이",
  "desc": "이름만 테토, 속은 에겐. 밤 순찰 담당",
  "line": "나 테토야. 쫄 거 없다."
 },
 {
  "id": "gamdasal",
  "name": "감다살",
  "look": "고등어",
  "desc": "가게 감별사. 맛집 소문의 출처",
  "line": "이 집 감다살."
 },
 {
  "id": "bamti",
  "name": "밤티",
  "look": "안경 쓴 치즈냥",
  "desc": "유행어가 3년 늦다. 본인만 모름",
  "line": "요즘 애들은 킹받네라고 하지?"
 },
 {
  "id": "dopamine",
  "name": "도파민",
  "look": "까망이",
  "desc": "냥반 조카. 챌린지에 진심",
  "line": "삼촌!! 3초 지났어!! 뛰자!!"
 },
 {
  "id": "neujot",
  "name": "느좋",
  "look": "삼색 할매",
  "desc": "\"…지만 재밌는 거 하네\" 원작자",
  "line": "밥은 먹고 다니냐."
 }
];

export const CRITTERS: Critter[] = [
 {
  "id": "kingbat",
  "name": "킹받",
  "species": "비둘기",
  "where": "골목",
  "line": "구구. 지나가려면 통행료 내셈."
 },
 {
  "id": "aljalttak",
  "name": "알잘딱",
  "species": "쥐",
  "where": "골목",
  "line": "부스러기 3개 수거 완. 알잘딱했지?"
 },
 {
  "id": "haekinssa",
  "name": "핵인싸",
  "species": "강아지",
  "where": "공원·숲길",
  "line": "안녕!! 너 누구야!! 친구 하자!!"
 },
 {
  "id": "hyeonta",
  "name": "현타",
  "species": "콩벌레",
  "where": "숲길",
  "line": "…굳이? (또르르)"
 },
 {
  "id": "tmi",
  "name": "TMI",
  "species": "모기",
  "where": "물가",
  "line": "있잖아 그거 알아? 저 집 사장님 어제…"
 },
 {
  "id": "gatsaeng",
  "name": "갓생",
  "species": "다람쥐",
  "where": "산",
  "line": "벌써 6시야. 도토리 3개 묻었고 너는?"
 }
];
