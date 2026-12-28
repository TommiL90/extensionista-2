"""Deriva orientações aproximadas da costa do OpenStreetMap.
Uso (na raiz do repo): python3 scripts/derive-shore-orientation.py osm.json saida.json
Entrada: resposta Overpass com geometria (out geom) de natural=coastline e das lagoas.
A saída precisa ser convertida para o formato de src/server/shore-orientations.json.
"""
import sys

import json,math,collections
d=json.load(open(sys.argv[1]))
pts=json.load(open('data/points.json'))
LAT0=-27.6
KX=111320*math.cos(math.radians(LAT0)); KY=110574
def xy(lat,lon): return ((lon+48.5)*KX,(lat-LAT0)*KY)

coast=[]
for e in d['elements']:
 if e['type']=='way':
  g=e.get('geometry',[])
  for a,b in zip(g,g[1:]):
   if a and b: coast.append((xy(a['lat'],a['lon']),xy(b['lat'],b['lon'])))

lagoons={}
for e in d['elements']:
 if e['type']=='relation':
  segs=[]
  ways=[]
  for m in e.get('members',[]):
   g=m.get('geometry',[])
   if g:
    ways.append([(q['lat'],q['lon']) for q in g if q])
    for a,b in zip(g,g[1:]):
     if a and b: segs.append((xy(a['lat'],a['lon']),xy(b['lat'],b['lon'])))
  lagoons[e['tags']['name']]={'segs':segs,'ways':ways}

def dist(p,a,b):
 vx,vy=b[0]-a[0],b[1]-a[1]
 l=vx*vx+vy*vy
 t=0 if l==0 else max(0,min(1,((p[0]-a[0])*vx+(p[1]-a[1])*vy)/l))
 q=(a[0]+t*vx,a[1]+t*vy)
 return math.hypot(p[0]-q[0],p[1]-q[1]),q

def inside(p,segs):
 x,y=p; c=False
 for a,b in segs:
  if (a[1]>y)!=(b[1]>y):
   xi=a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1])
   if xi>x:c=not c
 return c

def bearing(x,y): return (math.degrees(math.atan2(x,y))+360)%360
names=['N','NE','E','SE','S','SW','W','NW']
def compass(b):return names[int((b+22.5)//45)%8]

out={}
for p in pts:
 q=xy(p['latitude'],p['longitude'])
 bid=p['beach_id']
 lag='Lagoa da Conceição' if bid=='lagoa-da-conceicao' else 'Lagoa do Peri' if bid=='lagoa-do-peri' else None
 segs=lagoons[lag]['segs'] if lag else coast
 ds=[dist(q,a,b) for a,b in segs]
 i=min(range(len(segs)),key=lambda k:ds[k][0])
 near=ds[i][1]
 sx=sy=0
 for a,b in segs:
  vx,vy=b[0]-a[0],b[1]-a[1]
  L=math.hypot(vx,vy)
  if L==0:continue
  # sample along segment to weight by length near the closest point
  n=max(1,int(L//25))
  for j in range(n):
   t=(j+.5)/n
   mx,my=a[0]+t*vx,a[1]+t*vy
   dd=math.hypot(mx-near[0],my-near[1])
   if dd>1200:continue
   nx,ny=vy/L,-vx/L
   if lag:
    probe=(mx+nx*15,my+ny*15)
    if not inside(probe,segs):
     nx,ny=-nx,-ny
   w=(L/n)*math.exp(-(dd/600)**2)
   sx+=nx*w;sy+=ny*w
 b=bearing(sx,sy)
 strength=math.hypot(sx,sy)
 out[str(p['point_id'])]={'beach_id':bid,'bearing':round(b)%360,'distance_m':round(ds[i][0])}
 print(p['point_id'],bid,round(b)%360,compass(b),'dist',round(ds[i][0]))
json.dump(out,open(sys.argv[2],'w'),indent=1)
