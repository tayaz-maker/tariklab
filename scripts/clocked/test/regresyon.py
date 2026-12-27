"""Sade kipte (?sade=1) eski haftanın bire bir aynı kaldığını denetler.
6 robot x 10 tohum yeniden oynanır, test/referans.jsonl ile karşılaştırılır. Bir satır bile farklıysa eski oyun bozulmuştur."""
import json, os, pathlib, subprocess, sys, tempfile
D = pathlib.Path(__file__).resolve().parent
ref = {(r['robot'], r['tohum']): r for r in map(json.loads, open(D / 'referans.jsonl'))}
yol = tempfile.mktemp(suffix='.jsonl')
subprocess.run([sys.executable, str(D / 'denge.py'), yol, '10', *sorted({k[0] for k in ref})], check=True, env={**os.environ, 'SADE': '1'}, stdout=subprocess.DEVNULL)
yeni = {(r['robot'], r['tohum']): r for r in map(json.loads, open(yol))}
fark = 0
for k, r in ref.items():
    y = yeni.get(k, {}); f = {a: (v, y.get(a)) for a, v in r.items() if a != 'iz' and y.get(a) != v}
    if f: fark += 1; print('FARK', k, f)
print(f'{len(ref) - fark}/{len(ref)} hafta bire bir aynı'); sys.exit(1 if fark else 0)
