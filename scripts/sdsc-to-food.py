"""소상공인 상가(상권)정보(공공데이터포털, 영업 중인 곳 기준·분기 갱신)로 맛집 목록을 만든다.
사용: DATA_GO_KR_KEY 환경변수 + python3 -I scripts/sdsc-to-food.py src/places/food.ts
- 대흥역 750m 안, 음식(I2)만, 주점·구내식당 제외
- 키는 파일에 남기지 않는다 (받아서 목록만 앱에 넣음)
- 인증 가게처럼 상가정보에 간판 이름이 안 잡히는 곳은 food.ts의 EXTRA에 손으로 둔다
"""
import json, math, os, re, sys, time, urllib.parse, urllib.request

C = (37.547699, 126.942345)
K = urllib.parse.quote(os.environ['DATA_GO_KR_KEY'], safe='')
items, page = [], 1
while True:
    u = (f'https://apis.data.go.kr/B553077/api/open/sdsc2/storeListInRadius?serviceKey={K}'
         f'&pageNo={page}&numOfRows=1000&radius=760&cx={C[1]}&cy={C[0]}&indsLclsCd=I2&type=json')
    r = json.load(urllib.request.urlopen(u, timeout=60))
    got = r.get('body', {}).get('items') or []
    items += got
    if not got or len(items) >= int(r['body']['totalCount']):
        break
    page += 1
    time.sleep(0.5)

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
rows, seen = [], set()
for x in items:
    if x['indsMclsNm'].strip() in ('주점', '구내식당·뷔페'):
        continue
    cat = CAT.get(x['indsSclsNm'])
    if not cat:
        continue
    d = math.hypot((x['lat'] - C[0]) * 111000, (x['lon'] - C[1]) * 88000)
    if d > 750:
        continue
    name = (x['bizesNm'] + (' ' + x['brchNm'] if x['brchNm'] else '')).strip().replace('"', '')
    key = (name, round(x['lat'], 4), round(x['lon'], 4))
    if key in seen:
        continue
    seen.add(key)
    rows.append(f"  ['s{x['bizesId'][-10:]}', \"{name}\", '{cat}', {x['lat']:.6f}, {x['lon']:.6f}, '{x['ldongNm']}'],")
rows.sort()
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
a = s.index('const RAW: ')
b = s.index('\n];', a) + 3
s = s[:a] + 'const RAW: [string, string, FoodCat, number, number, string][] = [\n' + '\n'.join(rows) + '\n];' + s[b:]
s = re.sub(r'/\*\* 상가정보 기준일: .*? \*/\n', '', s)
s = s.replace('const RAW: ', f"/** 상가정보 기준일: {time.strftime('%Y-%m-%d')} 받음 (분기 갱신) */\nconst RAW: ", 1)
open(p, 'w', encoding='utf-8').write(s)
print(len(rows), 'shops')
