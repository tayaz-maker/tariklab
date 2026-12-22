"""7. adım: yeni çokgenler ve sınır parçaları veri/harita-v2.json'a yazılır (alanların geri kalanı değişmez).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import pickle
H=json.load(open(KOK+'harita-v2.json')); B,_,_=pickle.load(open("bolge.pkl","rb"))
sira={k:i for i,k in enumerate(list(H['iller'])+list(H['ulkeler']))}
eski={}
for s in H['sinirlar']: eski.setdefault(tuple(sorted((s['a'],s['b']))),[]).append(s)
for g in('iller','ulkeler'):
    for k,v in H[g].items():
        hs=sorted(B[k],key=lambda h:-abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(h,h[1:]+h[:1]))))
        v['yol']="".join(yaz(h) for h in hs)
ken,kom,Z=zincirler(B)
out=[]
for a,b,c in Z:
    if sira[a]>sira[b]: a,b=b,a; c=c[::-1]
    u=sum(((p[0]-q[0])**2+(p[1]-q[1])**2)**.5 for p,q in zip(c,c[1:]))/10
    if u<2: print("kısa",a,b,u); continue
    e=eski.get(tuple(sorted((a,b))))
    if e is None: print("yeni çift",a,b,round(u,1))
    k={'a':a,'b':b,'boy':round(u,1),'yol':yaz(c,False)}
    if e and any(x.get('yaklasik') for x in e): k['yaklasik']=True
    for x in (e or [])[:1]:
        for kk in x:
            if kk not in('a','b','boy','yol','yaklasik'): k[kk]=x[kk]
    out.append(k)
out.sort(key=lambda s:(sira[s['a']],sira[s['b']],-s['boy']))
yok=set(eski)-{tuple(sorted((s['a'],s['b']))) for s in out}; print("kalkan çift",yok, len(H['sinirlar']),len(out), set(k for s in H['sinirlar'] for k in s))
H['sinirlar']=out
# boğaz çizgilerinin uçları: kıyısı oynayan bölgeden kopan uç, bölgenin en yakın kıyı noktasına alınır
from shapely.geometry import Point
from shapely.ops import nearest_points
P2={k:pol(v['yol']) for g in('iller','ulkeler') for k,v in H[g].items()}
for x in H['bogazlar']:
    a,b=x['uclar']; c=x['cizgi']
    if max(P2[a].distance(Point(c[0])),P2[b].distance(Point(c[-1])))>max(P2[b].distance(Point(c[0])),P2[a].distance(Point(c[-1]))): a,b=b,a
    for i,k in ((0,a),(-1,b)):
        p=Point(c[i])
        if P2[k].distance(p)>2.5: q=nearest_points(P2[k],p)[0]; print('boğaz ucu',x['ad'],k,c[i],'→',(round(q.x,1),round(q.y,1))); c[i]=[round(q.x,1),round(q.y,1)]
json.dump(H,open(KOK+"harita-v2.json","w"),ensure_ascii=False,separators=(",",":"))
