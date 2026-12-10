import xml.etree.ElementTree as ET, math, json, sys
src, out = sys.argv[1], sys.argv[2]
t=ET.parse(src).getroot()
nodes={n.get('id'):(float(n.get('lat')),float(n.get('lon'))) for n in t.iter('node')}
Z=16; T=256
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
L={k:[] for k in ['major','minor','foot','building','green','school']}
MAJOR={'motorway','trunk','primary','secondary','tertiary','motorway_link','trunk_link','primary_link','secondary_link','tertiary_link'}
MINOR={'residential','service','living_street','unclassified','pedestrian','road'}
FOOT={'footway','path','steps','cycleway','track'}
for w in t.iter('way'):
  tags={x.get('k'):x.get('v') for x in w.iter('tag')}
  refs=[nd.get('ref') for nd in w.iter('nd')]
  pts=[proj(*nodes[r]) for r in refs if r in nodes]
  if len(pts)<2: continue
  pts=[(x-cx,y-cy) for x,y in pts]
  closed=refs[0]==refs[-1]
  under=tags.get('tunnel')=='yes' or tags.get('layer','0').startswith('-') or tags.get('location')=='underground'
  h=tags.get('highway')
  if h and under: continue
  if h in MAJOR: L['major'].append(dp(pts,0.4))
  elif h in MINOR: L['minor'].append(dp(pts,0.4))
  elif h in FOOT and tags.get('area')!='yes': L['foot'].append(dp(pts,0.5))
  elif 'building' in tags and closed and not under: L['building'].append(dp(pts,0.6))
  elif closed and (tags.get('leisure') in ('park','garden','playground','pitch') or tags.get('landuse') in ('grass','forest','recreation_ground','village_green') or tags.get('natural') in ('wood','scrub')): L['green'].append(dp(pts,0.6))
  elif closed and tags.get('amenity') in ('school','university','college'): L['school'].append(dp(pts,0.6))
def enc(lines,close):
  o=[]
  for pts in lines:
    q=[(round(x*2),round(y*2)) for x,y in pts]
    s=f'M{q[0][0]} {q[0][1]}l'+' '.join(f'{bx-ax} {by-ay}' for (ax,ay),(bx,by) in zip(q,q[1:]))
    if close: s+='z'
    o.append(s)
  return ''.join(o).replace(' -','-')
res={k:enc(v,k in ('building','green','school')) for k,v in L.items()}
body=',\n'.join(f'  {k}: {json.dumps(v)}' for k,v in res.items())
open(out,'w').write(f"""/**
 * 대흥역 주변(약 1.3km × 1.3km) 길·건물·공원·학교 모양. 앱에 내장해서 지도 서버 호출이 없다.
 * 출처: © OpenStreetMap contributors (ODbL). 2026-12-10 openstreetmap.org에서 받은 데이터를 단순화.
 * 좌표 단위: 확대 16단계 월드 픽셀의 1/2, 원점은 DAEHEUNG_CENTER. 지하(터널) 길은 뺐다.
 * 다시 만들 때: 같은 범위를 api.openstreetmap.org/api/0.6/map?bbox=126.9350,37.5420,126.9495,37.5535 로 받아
 * scripts/osm-to-shapes.py로 변환한다.
 */
export const SHAPE_UNIT = 0.5; // 1 단위 = 0.5 월드 픽셀(z16)

export const SHAPES = {{
{body},
}};
""")
print({k:len(v) for k,v in res.items()})
