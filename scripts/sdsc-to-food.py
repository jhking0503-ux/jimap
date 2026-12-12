"""소상공인 상가(상권)정보(공공데이터포털, 영업 중인 곳 기준·분기 갱신)로 맛집 목록을 만든다.
사용: DATA_GO_KR_KEY 환경변수 + python3 -I scripts/sdsc-to-food.py src/places/food.ts
- 마포구 전체 + 여의도(scripts/region 경계 안), 음식(I2)만, 주점·구내식당 제외
- 앱 크기 줄이려고 좌표는 정수(1e-5도, 기준점 차이), 법정동은 번호로 줄여 넣는다
- 키는 파일에 남기지 않는다 (받아서 목록만 앱에 넣음)
- 인증 가게처럼 상가정보에 간판 이름이 안 잡히는 곳은 food.ts의 EXTRA에 손으로 둔다
"""
import json, math, os, re, sys, time, urllib.parse, urllib.request
from shapely.geometry import Point, shape
from shapely.ops import unary_union

K = urllib.parse.quote(os.environ['DATA_GO_KR_KEY'], safe='')
HERE = os.path.dirname(os.path.abspath(__file__))
REG = unary_union([shape(json.load(open(os.path.join(HERE, 'region', f)))[0]['geojson']) for f in ('mapo.json', 'yeouido.json')])

def fetch(q):
    out, page = [], 1
    while True:
        u = f'https://apis.data.go.kr/B553077/api/open/sdsc2/{q}&serviceKey={K}&pageNo={page}&numOfRows=1000&indsLclsCd=I2&type=json'
        for t in range(5):
            try:
                r = json.load(urllib.request.urlopen(u, timeout=60))
                break
            except Exception as e:  # 가끔 연결이 끊긴다
                print('retry', page, e, file=sys.stderr)
                time.sleep(2 + t * 2)
        got = r.get('body', {}).get('items') or []
        out += got
        if not got or len(out) >= int(r['body']['totalCount']):
            return out
        page += 1
        time.sleep(0.5)

# 마포구 전체(시군구 코드) + 여의도(반경 2km로 받고 경계로 거름)
items = fetch('storeListInDong?divId=signguCd&key=11440') + fetch('storeListInRadius?radius=2000&cx=126.9255&cy=37.5255')

CAT = {
    '카페': 'cafe', '아이스크림/빙수': 'cafe',
    '백반/한정식': 'korean', '기타 한식 음식점': 'korean', '닭/오리고기 구이/찜': 'korean',
    '김밥/만두/분식': 'bunsik', '떡/한과': 'bunsik', '그 외 기타 간이 음식점': 'bunsik',
    '빵/도넛': 'bakery', '토스트/샌드위치/샐러드': 'bakery',
    '경양식': 'western', '기타 서양식 음식점': 'western', '파스타/스테이크': 'western', '피자': 'western', '버거': 'western',
    '일식 회/초밥': 'japanese', '일식 카레/돈가스/덮밥': 'japanese', '기타 일식 음식점': 'japanese',
    '돼지고기 구이/찜': 'meat', '소고기 구이/찜': 'meat', '곱창 전골/구이': 'meat', '족발/보쌈': 'meat',
    '치킨': 'chicken', '국/탕/찌개류': 'soup', '중국집': 'chinese', '마라탕/훠궈': 'chinese',
    '국수/칼국수': 'noodle', '냉면/밀면': 'noodle', '일식 면 요리': 'noodle',
    '베트남식 전문': 'asian', '기타 동남아식 전문': 'asian', '해산물 구이/찜': 'seafood', '횟집': 'seafood',
}
# 등록 상호를 간판처럼 보기 좋게: 지점 앞 띄어쓰기, 법인명 떼기, 몇 곳은 손으로
FIX = {
    '케이에프씨KFC공덕역 코리아': 'KFC 공덕역점',
    '락희앤컴퍼니락희옥마포 본점': '락희옥 마포본점',
    '에이치케이에프앤비양산도 공덕점': '양산도 공덕점',
    '씨앤코컴퍼니서강대학교점카페아이엔지': '카페아이엔지 서강대학교점',
    '가야한우갈비살서강대비앤케이컴퍼니서울지점 직영점': '가야한우갈비살 서강대점',
    '미스터리브루잉컴퍼니': '미스터리 브루잉 컴퍼니',
}
LOC = r'(마포대흥역|대흥역|서강대학교|신촌서강대|마포서강대|서강신수|서강대|공덕경의선숲길|공덕역|공덕더샵|공덕 파크자이|공덕동|공덕|마포신수|마포염리초|마포|신수|염리|광흥창역|신촌|용강)'
def clean(n):
    if n in FIX:
        return FIX[n]
    n = re.sub(r'\(주\)|주식회사', '', n).strip()
    # 'OO대흥역점' → 'OO 대흥역점' (이름 뒤에 지점이 붙은 경우만)
    m = re.match(r'^(.+?[가-힣A-Za-z0-9&])' + LOC + r'(\S*점|\S*지점)$', n)
    if m and len(m.group(1)) >= 2:
        n = f'{m.group(1)} {m.group(2)}{m.group(3)}'
    return n

rows, seen, dongs = [], set(), []
CATS = ['korean', 'soup', 'noodle', 'bunsik', 'seafood', 'meat', 'chicken', 'chinese', 'japanese', 'western', 'asian', 'cafe', 'bakery']
for x in items:
    if x['indsMclsNm'].strip() in ('주점', '구내식당·뷔페'):
        continue
    cat = CAT.get(x['indsSclsNm'])
    if not cat:
        continue
    if not REG.contains(Point(x['lon'], x['lat'])):
        continue
    name = clean((x['bizesNm'] + (' ' + x['brchNm'] if x['brchNm'] else '')).strip().replace('"', '').replace('\\', ''))
    key = (name, round(x['lat'], 4), round(x['lon'], 4))
    if key in seen:
        continue
    seen.add(key)
    d = x['ldongNm']
    if d not in dongs:
        dongs.append(d)
    rows.append(f"['s{x['bizesId'][-10:]}',\"{name}\",{CATS.index(cat)},{round((x['lat'] - 37.5) * 1e5)},{round((x['lon'] - 126.85) * 1e5)},{dongs.index(d)}],")
rows.sort()
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
a = s.index('/** 상가정보 기준일')
b = s.index('\n];', s.index('const RAW: ', a)) + 3
s = (s[:a] + f"/** 상가정보 기준일: {time.strftime('%Y-%m-%d')} 받음 (분기 갱신). 법정동 목록 */\n"
     + 'const DONGS = ' + json.dumps(dongs, ensure_ascii=False) + ';\n'
     + '/** [id, 이름, 업종 번호(CATS), (위도-37.5)×1e5, (경도-126.85)×1e5, 법정동 번호] */\n'
     + 'const RAW: [string, string, number, number, number, number][] = [\n' + '\n'.join(rows) + '\n];' + s[b:])
open(p, 'w', encoding='utf-8').write(s)
print(len(rows), 'shops', len(dongs), 'dongs')
