"""denge.py çıktısını tabloya döker: python3 denge_rapor.py <çıktı.jsonl>"""
import json, sys, collections, statistics
R = collections.defaultdict(list)
for l in open(sys.argv[1]):
    r = json.loads(l); R[r['robot']].append(r)
def q(a, k):
    a = sorted(a); return a[min(len(a) - 1, int(k * len(a)))] if a else float('nan')
print(f"{'robot':20s}{'koşu':>5s}{'sağ%':>6s}{'net medyan':>11s}{'p10..p90':>14s}{'kol':>7s}{'zirve':>7s}{'taksit%':>8s}{'kira%':>7s}{'itb':>4s}{'A/B/C%':>10s}  ölüm günleri / hatalar")
for ad, rs in R.items():
    ok = [r for r in rs if 'sag' in r]; sag = [r for r in ok if r['sag']]
    net = [r['net'] for r in sag]; olum = collections.Counter(r['gun'] for r in ok if not r['sag']); hata = collections.Counter((r.get('hata') or '')[:50] for r in rs if r.get('hata'))
    print(f"{ad:20s}{len(rs):5d}{100*len(sag)/max(1,len(rs)):6.0f}{(statistics.median(net) if net else float('nan')):11.1f}{q(net,.1):7.1f}..{q(net,.9):<6.1f}{(statistics.median([r['t'] for r in sag]) if sag else float('nan')):7.1f}{(statistics.median([r['zirve'] for r in ok]) if ok else float('nan')):7.1f}"
          f"{100*sum(r['taksit'] for r in sag)/max(1,len(sag)):8.0f}{100*sum(r['kira']==0 for r in sag)/max(1,len(sag)):7.0f}{(statistics.median([r['itb'] for r in ok]) if ok else 0):4.0f}{'/'.join(str(round(100*sum(r.get('harf')==h for r in rs)/max(1,len(rs)))) for h in 'ABC'):>10s}  {dict(sorted(olum.items()))} {dict(hata) if hata else ''}")
