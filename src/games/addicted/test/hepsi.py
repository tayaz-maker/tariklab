"""ADDICTED'in bütün kontrolleri tek komutta: python3 src/games/addicted/test/hepsi.py [--hizli]
Derler, yayındaki dosyayla karşılaştırır, motor ve tarayıcı testlerini koşturur. --hizli tarayıcıyı atlar."""
import os, pathlib, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
KOK = pathlib.Path(__file__).resolve().parents[1]
os.chdir(KOK)
YAYIN = KOK.parents[2] / 'public' / 'games' / 'addicted' / 'index.html'


def kos(ad, komut, iyi, sure=300, **ortam):
    t = time.time()
    try:
        r = subprocess.run(komut, capture_output=True, text=True, timeout=sure, env={**os.environ, **ortam})
        cikti = (r.stdout + r.stderr).strip()
        son = cikti.splitlines()[-1] if cikti else ''
        ok = r.returncode == 0 and iyi in cikti
    except subprocess.TimeoutExpired:
        ok, son = False, f'{sure} saniyede bitmedi'
    print(f"{'GEÇTİ' if ok else 'KALDI'}  {ad:<26} {time.time() - t:5.1f} sn" + ('' if ok else f'   {son[:200]}'), flush=True)
    return ok


node = lambda *a: ['node', *a]
py = lambda *a: [sys.executable, *a]
sonuc = [kos('derleme (site)', py('build.py'), '', SESSIZ='1')]
ayni = YAYIN.exists() and YAYIN.read_bytes() == (KOK / 'dist' / 'index.html').read_bytes()
print('BİLGİ  yayındaki dosyayla ' + ('bayt bayt aynı' if ayni else 'FARKLI (kaynak değiştiyse beklenir)'))
sonuc += [
    kos('derleme (çevrimdışı)', py('build.py'), '', SESSIZ=''),
    kos('içerik denetimi', node('araclar/denetim.js'), 'sorun 0'),
    kos('gerçekçilik', node('araclar/gercek.js'), 'sorun 0'),
    kos('tutarlılık', node('araclar/tutarlilik.js', '40'), 'sorun 0'),
    kos('440 rastgele oyun', node('test/fuzz.js'), 'hata 0'),
    kos('eski kayıt', node('araclar/eskikayit.js'), 'hata 0'),
    kos('örnek kayıtlar', node('araclar/kayit.js'), 'cuma'),
    kos('Amhane', node('test/amhane.js'), 'sorun 0'),
    kos('edebiyat komşuları', node('test/komsu.js'), 'sorun 0'),
    kos('düello dengesi', node('araclar/duello.js', '24'), 'sorun 0'),
]
if '--hizli' not in sys.argv:
    L = [('gezi', []), ('mood', []), ('vn', []), ('v7', []), ('v7b', []), ('v7c', []), ('v7d', []), ('v8', []), ('v8c', []), ('v8m', []), ('v9', []), ('v9m', []),
         ('v10', []), ('v10b', []), ('v10m', []), ('v11', []), ('v12', []), ('v12', ['390', '844']), ('v15', []), ('v15b', []), ('v15c', []), ('v15d', []), ('v15e', []), ('v15f', []), ('v16', []), ('v16', ['webkit']), ('v17', []), ('v17', ['320', '568']), ('v17', ['1440', '900']), ('amhane', []), ('play', ['mix', 'alkol']), ('play', ['diren', 'kokain']), ('play', ['maske', 'bahis'])]
    A = [('hizli', []), ('mobil', ['390', '844', 'm']), ('mobil', ['1440', '900', 'd']), ('durum', ['1440', '900']), ('durum', ['390', '844']), ('cuma', []), ('rota', []), ('tasma', [])]
    isler = [(f"test/{a} {' '.join(k)}".strip(), py(f'test/{a}.py', *k), 'none') for a, k in L]
    isler += [(f"araclar/{a} {' '.join(k)}".strip(), py(f'araclar/{a}.py', *k), 'sorunlu: 0' if a == 'tasma' else 'none') for a, k in A]
    with ThreadPoolExecutor(int(os.environ.get('ISCI', '2'))) as H:
        sonuc += list(H.map(lambda x: kos(*x, sure=600), isler))
    sonuc.append(kos('akıcılık', py('test/perf.py'), 'hicbiri'))
print(f"\n{sum(sonuc)}/{len(sonuc)} geçti")
sys.exit(0 if all(sonuc) else 1)
