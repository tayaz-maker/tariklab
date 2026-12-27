"""İlk haftadaki aynı 50 tohum. Paket H öncesi sayaçları ayırmadan karşılaştır."""
import json
from statistics import mean
import sys

def paketler(yol):
    with open(yol) as f:
        veri = [r for r in map(json.loads, f) if r['robot']=='dikkatli-orta']
    assert len(veri)==50 and not any(r['hata'] for r in veri), '50 geçerli hafta gerekli'
    return {r['tohum']:r['paket'] for r in veri}

once=paketler(sys.argv[1]) if len(sys.argv)>2 else {
    i+1:n for i,n in enumerate(json.loads('[43, 39, 41, 39, 38, 41, 42, 38, 39, 45, 42, 42, 44, 40, 40, 40, 47, 41, 42, 39, 40, 40, 39, 38, 37, 38, 33, 37, 41, 42, 39, 41, 36, 40, 40, 36, 38, 37, 42, 42, 39, 40, 34, 40, 39, 45, 43, 45, 42, 39]'))
}
sonra=paketler(sys.argv[-1])
assert set(once)==set(sonra)==set(range(1,51))
a,b=mean(once.values()),mean(sonra.values())
print(f'dikkatli-orta · 50 hafta · {a:.2f} → {b:.2f} paket · %{100*(b/a-1):+.2f} · {sum(once[i]==sonra[i] for i in once)} eşit')
assert b>=a*.98, 'Paket kaybı %2’yi geçti'
