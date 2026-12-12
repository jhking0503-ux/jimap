"""OpenFreeMap(OpenMapTiles) z14 벡터 타일 → 앱 내장 지도 모양 (타일 = 칸).
사용: python3 scripts/tiles-to-shapes.py <pbf 폴더> src/map/regionShapes.ts
좌표 단위: z16 월드 픽셀의 1/2 (SHAPE_UNIT 0.5), 원점 DAEHEUNG_CENTER. 칸 하나 = z14 타일 하나(= z16 1024px)."""
import mapbox_vector_tile as mvt, os, sys, gzip, math, json
src,out=sys.argv[1],sys.argv[2]
Z=16;T=256
def proj(lat,lon):
  n=2**Z; x=(lon+180)/360*n; r=math.radians(lat); y=(1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n
  return x*T,y*T
cx,cy=proj(37.5477,126.9421)
def dp(pts,eps):
  if len(pts)<3: return pts
  a,b=pts[0],pts[-1]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy)
  idx,dm=0,0
  for i in range(1,len(pts)-1):
    p=pts[i]
    d=abs(dy*p[0]-dx*p[1]+b[0]*a[1]-b[1]*a[0])/L if L>1e-9 else math.hypot(p[0]-a[0],p[1]-a[1])
    if d>dm: idx,dm=i,d
  if dm>eps: return dp(pts[:idx+1],eps)[:-1]+dp(pts[idx:],eps)
  return [a,b]
MAJOR={'motorway','trunk','primary','secondary','tertiary'}
MINOR={'minor','service'}
FOOT={'path','track'}
GREEN_LC={'grass','wood','farmland','wetland'}
GREEN_LU={'pitch','playground','cemetery','grass'}
SCHOOL={'school','university','college','kindergarten'}
def lines_of(g):
  t=g['type'];c=g['coordinates']
  if t=='LineString': return [c]
  if t=='MultiLineString': return c
  if t=='Polygon': return c
  if t=='MultiPolygon': return [r for p in c for r in p]
  return []
from shapely.geometry import shape, LineString, Polygon
from shapely.ops import unary_union
here=os.path.dirname(os.path.abspath(__file__))
REG=unary_union([shape(json.load(open(os.path.join(here,'region',f)))[0]['geojson']) for f in ('mapo.json','yeouido.json')])
# 경계 밖 300m까지 (위경도 대충 0.003도)
REGB=REG.buffer(0.003)
def inreg(pts):
  ll=[]
  for x,y in pts[::max(1,len(pts)//8)]:
    wx=x/2+cx; wy=y/2+cy; n=2**Z*T
    lon=wx/n*360-180; lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*wy/n))))
    ll.append((lon,lat))
  g=LineString(ll) if len(ll)>1 else None
  return g is not None and g.intersects(REGB)
cells={}
for f in sorted(os.listdir(src)):
  if not f.endswith('.pbf'): continue
  _,tx,ty=f[:-4].split('_'); tx,ty=int(tx),int(ty)
  d=open(os.path.join(src,f),'rb').read()
  try: d=gzip.decompress(d)
  except Exception: pass
  t=mvt.decode(d,default_options={'y_coord_down':True})
  L={k:[] for k in ['water','green','school','building','major','minor','foot']}
  def add(key,g,eps,poly,minA=16):
    for ring in lines_of(g):
      pts=[((tx*1024+x/4-cx)*2,(ty*1024+y/4-cy)*2) for x,y in ring]
      pts=dp(pts,eps)
      if len(pts)<(3 if poly else 2): continue
      if not inreg(pts): continue
      if not poly and key=='foot' and sum(math.hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(pts,pts[1:]))<40: continue
      if poly:
        xs=[p[0] for p in pts];ys=[p[1] for p in pts]
        if (max(xs)-min(xs))*(max(ys)-min(ys))<minA: continue
      L[key].append(pts)
  for ft in t.get('transportation',{}).get('features',[]):
    p=ft['properties']; c=p.get('class'); g=ft['geometry']
    if p.get('brunnel')=='tunnel' or g['type'] not in ('LineString','MultiLineString'): continue
    if c in MAJOR: add('major',g,0.8,False)
    elif c in MINOR: add('minor',g,1.2,False)
    elif c in FOOT: add('foot',g,2.5,False)
  for ft in t.get('building',{}).get('features',[]): add('building',ft['geometry'],1.6,True,700)
  for ft in t.get('water',{}).get('features',[]):
    if ft['properties'].get('brunnel')=='tunnel': continue
    add('water',ft['geometry'],1.0,True)
  for ft in t.get('park',{}).get('features',[]): add('green',ft['geometry'],2.0,True,200)
  for ft in t.get('landcover',{}).get('features',[]):
    if ft['properties'].get('class') in GREEN_LC: add('green',ft['geometry'],2.0,True,200)
  for ft in t.get('landuse',{}).get('features',[]):
    c=ft['properties'].get('class')
    if c in GREEN_LU: add('green',ft['geometry'],2.0,True,200)
    elif c in SCHOOL: add('school',ft['geometry'],1.0,True)
  def enc(lines,close):
    o=[]
    for pts in lines:
      q=[(round(x),round(y)) for x,y in pts]
      s=f'M{q[0][0]} {q[0][1]}l'+' '.join(f'{bx-ax} {by-ay}' for (ax,ay),(bx,by) in zip(q,q[1:]))
      if close: s+='z'
      o.append(s)
    return ''.join(o).replace(' -','-')
  key=f'{tx}_{ty}'
  if not any(L.values()): continue
  cells[key]={k:enc(v,k in ('water','green','school','building')) for k,v in L.items() if v}
x0=(min(int(k.split('_')[0]) for k in cells)*1024-cx)*2; y0=(min(int(k.split('_')[1]) for k in cells)*1024-cy)*2
body=',\n'.join(f'  "{k}": {json.dumps(v,ensure_ascii=False)}' for k,v in cells.items())
open(out,'w').write(f"""/**
 * 마포구 + 여의도 지도 모양 (길·건물·공원·학교·물). 앱에 내장해서 지도 서버 호출이 없다.
 * 출처: © OpenStreetMap contributors (ODbL), OpenMapTiles 스키마, OpenFreeMap z14 타일(2026-11-22판)을 단순화.
 * 칸 하나 = z14 타일 하나 ("x_y"). 좌표 단위: z16 월드 픽셀의 1/2, 원점은 DAEHEUNG_CENTER. 지하 길은 뺐다.
 * 다시 만들 때: scripts/tiles-to-shapes.py
 */
export type CellShapes = {{ water?: string; green?: string; school?: string; building?: string; major?: string; minor?: string; foot?: string }};
export const CELLS: Record<string, CellShapes> = {{
{body},
}};
""")
tot=os.path.getsize(out); print('bytes',tot)
import collections
s=collections.Counter()
for v in cells.values():
  for k,x in v.items(): s[k]+=len(x)
print(s)
# 앱의 지역 경계 (단순화)
simp=REG.simplify(0.0008)
polys=[simp] if simp.geom_type=='Polygon' else list(simp.geoms)
rings=[[[round(y,5),round(x,5)] for x,y in p.exterior.coords] for p in polys]
open(os.path.join(os.path.dirname(out),'region.ts'),'w').write('''/**
 * 앱 지역: 서울 마포구 + 영등포구 여의도동 (OSM 행정 경계를 단순화). [위도, 경도] 고리 목록.
 */
export const REGION_RINGS: [number, number][][] = '''+json.dumps(rings)+''';
''')
print('rings',[len(r) for r in rings])
