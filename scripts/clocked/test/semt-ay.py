"""Semtlerde çalışan robotların ayı. python3 test/semt-ay.py cikti.jsonl 12 [robot ...]
ay.py'nin düzeneğini kullanır; robotlar test/semt_bot.js ile semte gidip oranın işinde çalışır.
Sonda her robotun hayatta kalışı, köprü günü ve otuzuncu gece kolundaki saat depo robotuyla yan yana yazılır."""
import asyncio, json, statistics, sys
from pathlib import Path
import ay

ay.KOD += '\n' + (Path(__file__).with_name('semt_bot.js')).read_text()
O, U = ay.ORTA, ay.USTA
SEMT = {
    'depo-orta': O, 'depo-usta': U, 'depo-ek': dict(O, ek='hep'),
    'rakkas-orta': dict(O, semt='rakkas'), 'zemberek-orta': dict(O, semt='zemberek'),
    'kumsaati-orta': dict(O, semt='kumsaati'), 'yelkovan-orta': dict(O, semt='yelkovan'),
    'rakkas-usta': dict(U, semt='rakkas', profil='usta'), 'yelkovan-sakar': dict(O, semt='yelkovan', profil='sakar'),
    # Kuşkulu birleşimler: her akşam ek iş, sabah yorgunluğu revirde bırak; sendika tabağı; oda üyeliği ve çarşı yemeği.
    'zemberek-ek-revir': dict(O, semt='zemberek', ek='hep', revir=True, ugra=[['lokal', 'uye']]),
    'kumsaati-ek': dict(O, semt='kumsaati', ek='hep'), 'yelkovan-ek-sigorta': dict(O, semt='yelkovan', ek='hep', ugra=[['hastane', 'tazmin']], sonra=[['hastane', 'sigorta']]),
# Sıra bilenler: sayı, alışverişten önce kolda olması gereken saattir.
    'rakkas-oda': dict(O, semt='rakkas', ugra=[['kumasci', 'g_oda', 42], ['kumasci', 'g_kapi']]),
    'rakkas-silte-ek': dict(O, semt='rakkas', ek='hep', ugra=[['kumasci', 'g_yatak', 48]]),
    'rakkas-ek': dict(O, semt='rakkas', ek='hep'),
    'zemberek-sendika': dict(O, semt='zemberek', ugra=[['lokal', 'uye', 42], ['lokal', 'g_kapi']]),
    'zemberek-ev': dict(O, semt='zemberek', ugra=[['tamirhane', 'g_kilit', 44], ['hurda', 'g_soba', 48]]),
    'zemberek-ev-ek': dict(O, semt='zemberek', ek='hep', ugra=[['tamirhane', 'g_kilit', 44], ['hurda', 'g_soba', 48]]),
    'zemberek-ek': dict(O, semt='zemberek', ek='hep'),
    'yelkovan-idare': dict(O, semt='yelkovan', ugra=[['idare', 'g_idare', 42], ['idare', 'g_kapi']]),
    'yelkovan-radyo': dict(O, semt='yelkovan', sonra=[['gazete', 'g_radyo', 44]]),
}
ay.ROBOT.clear(); ay.ROBOT.update(SEMT)


def ozet(yol):
    r = {}
    for k in map(json.loads, open(yol)): r.setdefault(k['robot'], []).append(k)
    orta = lambda l: statistics.median(l) if l else 0
    taban = orta([k['kaz'] for k in r.get('depo-orta', []) if not k.get('olum')])
    print(f"{'robot':20} {'ay':>3} {'sağ':>4} {'kazanç':>7} {'depoya göre':>12} {'yol':>5} {'semt günü':>9} {'evsiz':>6}")
    for ad, l in r.items():
        sag = [k for k in l if not k.get('olum')]; kaz = orta([k['kaz'] for k in sag])
        print(f"{ad:20} {len(l):3} {len(sag):4} {kaz:7.0f} {(f'%{100 * kaz / taban - 100:+.1f}' if taban and kaz else '-'):>12} {orta([k['yolH'] for k in l]):5.1f} {orta([k['semtGun'] for k in l]):9.0f} {sum(1 for k in l if k.get('tahliye')):6}")


if __name__ == '__main__':
    a = ay.argparse.Namespace(yol=sys.argv[1], n=int(sys.argv[2]), robot=sys.argv[3:], kanit=False, isci=2, devam=False, ayar=None, tohumlar=None, tur=None, s_tur=None, ayrinti=False)
    try:
        asyncio.run(ay.kos(a))
    finally:
        ozet(a.yol)
