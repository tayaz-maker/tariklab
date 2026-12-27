"""Denge sınırları: python3 denge_sinir.py <denge.py çıktısı.jsonl>
Yeni bir özellik bu sınırlardan birini bozarsa test kırmızı yanar. Sınırı gevşetmeden önce TASARIM.md 14. bölüme bak."""
import json, sys, collections, statistics
R = collections.defaultdict(list)
for l in open(sys.argv[1]):
    r = json.loads(l); R[r['robot']].append(r)
med = lambda ad, k='net': statistics.median([r[k] for r in R[ad] if r.get('sag')])
sag = lambda ad: sum(bool(r.get('sag')) for r in R[ad]) / len(R[ad])
harf = lambda ad, h: sum(r.get('harf') == h for r in R[ad]) / len(R[ad])
S = [
    ('hiçbir koşu takılmaz ya da çökmez', lambda: sum(bool(r.get('hata')) for rs in R.values() for r in rs) == 0),
    ('dikkatli-orta haftayı çıkarır (≥ %95)', lambda: sag('dikkatli-orta') >= .95),
    ('dikkatli-usta haftayı çıkarır (≥ %95)', lambda: sag('dikkatli-usta') >= .95),
    ('tembel (oku izleyip E\'ye basan) haftayı çıkarır (≥ %90)', lambda: sag('tembel') >= .90),
    ('usta dürüst oyuncu temiz kapatır (A ≥ %90)', lambda: harf('dikkatli-usta', 'A') >= .90),
    ('ortalama dürüst oyuncu temiz kapatamaz (A ≤ %10): 1. hafta ikilemi', lambda: harf('dikkatli-orta', 'A') <= .10),
    ('ödemeden kaçan asla A almaz', lambda: harf('kacak', 'A') == 0),
    ('ödemeden kaçmak net olarak ödemekten kötüdür', lambda: med('kacak') < med('dikkatli-orta')),
    ('kumar net olarak dürüst çalışmaktan kötüdür', lambda: med('kumarbaz') < med('dikkatli-orta')),
    ('bilek kapışması usta oyuncuda dürüst netin 3 katını aşmaz', lambda: med('bilekci-12-usta') <= 3 * med('dikkatli-usta')),
    ('yankesicilik ortalama oyuncuda dürüst netin 3 katını aşmaz', lambda: med('yankesici-orta') <= 3 * med('dikkatli-orta')),
    ('vurgun ortalama oyuncu için gerçek risktir (sağ kalan ≤ %70)', lambda: sag('vurguncu-orta') <= .70),
    ('vurgun usta oyuncuda dürüst netin 5,5 katını aşmaz', lambda: med('vurguncu-usta') <= 5.5 * med('dikkatli-usta')),
]
kotu = 0
for ad, f in S:
    try: ok = f()
    except Exception as e: ok = False; ad += f' (ölçülemedi: {e!r})'
    kotu += not ok; print('GEÇTİ ' if ok else 'KALDI ', ad)
sys.exit(1 if kotu else 0)
