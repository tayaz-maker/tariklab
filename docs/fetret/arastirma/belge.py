import json, os, sys
KOK = sys.argv[1]; D = os.path.join(KOK, 'docs/fetret')
J = lambda a: json.load(open(os.path.join(D, 'data', a), encoding='utf8'))
KS = J('kaynaklar.json')['kaynaklar']; KR = J('kronoloji.json')['kayitlar']; KI = J('karakterler.json')['kisiler']
ESKI = json.load(open(os.path.join(KOK, 'public/games/fetret/veri/tarih_verisi.json'), encoding='utf8'))
AY = ['', 'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
def t1(s):
    p = s.split('-')
    if len(p) == 3: return f'{int(p[2])} {AY[int(p[1])]} {p[0]}'
    if len(p) == 2: return f'{AY[int(p[1])]} {p[0]}'
    return p[0]
def tarih(s):
    if not s: return 'bilinmiyor'
    return ' – '.join(t1(x) for x in s.split('..'))
TD = {'tam_metin': 'TTK tam metin okundu', 'ikincil_atif': 'TTK, aktarım yoluyla', 'dogrulanamadi': '**TTK kaynağı doğrulanamadı**'}
KAPSAM = {'oyun_oncesi': 'Oyun öncesi (arka plan)', 'oyun': 'Oyun dönemi (1402-1413)', 'epilog': 'Sonrası (epilog)'}
ad = {k['id']: k['adlar']['tr'] for k in KI}
esc = lambda s: (s or '').replace('|', '/').replace('\n', ' ')
def atif(a):
    s = f"`{a['kaynak']}` — {a['yer']}"
    if a.get('aktaran'): s += f" (aktaran: `{a['aktaran']}`)"
    return s

# ---------------- 01-kronoloji.md
o = []
say = lambda g: sum(1 for r in KR if r['guven'] == g)
iht = [r for r in KR if r.get('farkliAnlatimlar')]
dy = [r for r in KR if r['ttk']['durum'] == 'dogrulanamadi']
o.append(f"""# FETRET — 01 · Kronoloji (TTK esaslı)

> Bu dosya `data/kronoloji.json` dosyasından üretilen okunabilir özettir. Asıl veri JSON'dadır;
> ikisi çelişirse JSON geçerlidir. Doğrulama: `node scripts/fetret-sema-dogrula.mjs`.

## 1. Nasıl okunur

- **Esas kaynak Türk Tarih Kurumu (TTK)** yayınlarıdır. Her kayıtta TTK kaynağı (eser, cilt/sayı, sayfa) yazılıdır.
- TTK ile başka bir kaynak çelişirse **TTK anlatımı varsayılandır**; fark "Kaynaklar farklı anlatıyor" başlığı altında durur.
- Okunamayan kaynak okunmuş gibi gösterilmedi. TTK dayanağı bulunamayan kayıtlar **"TTK kaynağı doğrulanamadı"** diye işaretlidir.
- Güven etiketi: **A** = en az iki bağımsız kaynak aynı şeyi söylüyor, ihtilaf yok · **B** = sağlam ama tek kaynaklı ya da ayrıntıda ihtilaflı · **C** = zayıf / doğrulama bekliyor · **K** = kurgu (bu dosyada K yoktur; kurgu yalnızca oyun içeriğinde ve etiketli olur).

**Önemli sınır:** İ. H. Uzunçarşılı'nın *Osmanlı Tarihi* I. cildi (TTK) bu turda **okunamadı** (TTK'nın sitesinde yalnızca ön sayfalar açık; korsan tarama kullanılmadı). Bu eserden gelen sayfa numaraları yalnızca onu aktaran çalışmalardan alınmıştır ve "aktarım yoluyla" diye işaretlidir. Buna karşılık Belleten makalelerinin (Uzunçarşılı 1941, Wittek 1943, Keskin 2014 vb.) tam metni okundu.

## 2. Sayılar

| | |
|---|---|
| Toplam kayıt | {len(KR)} |
| Güven A / B / C | {say('A')} / {say('B')} / {say('C')} |
| TTK tam metinle doğrulanan | {sum(1 for r in KR if r['ttk']['durum'] == 'tam_metin')} |
| TTK'ya aktarım yoluyla dayanan | {sum(1 for r in KR if r['ttk']['durum'] == 'ikincil_atif')} |
| TTK kaynağı doğrulanamayan | {len(dy)} |
| Kaynakların farklı anlattığı kayıt | {len(iht)} |

## 3. Zaman çizelgesi (kısa)

| Tarih | Olay | Güven | TTK | İhtilaf |
|---|---|---|---|---|""")
for r in KR:
    o.append(f"| {tarih(r['tarih']['deger'])} | {r['baslik']['tr']} (`{r['id']}`) | {r['guven']} | {'✔' if r['ttk']['durum']=='tam_metin' else ('aktarım' if r['ttk']['durum']=='ikincil_atif' else '✘')} | {'var' if r.get('farkliAnlatimlar') else ''} |")
o.append("\n## 4. Kayıtlar\n")
son = None
for r in KR:
    if r['kapsam'] != son:
        son = r['kapsam']; o.append(f"\n### {KAPSAM[son]}\n")
    o.append(f"#### {tarih(r['tarih']['deger'])} — {r['baslik']['tr']}\n")
    o.append(f"`{r['id']}` · güven **{r['guven']}** · {TD[r['ttk']['durum']]} · tarih kesinliği: {r['tarih']['kesinlik']}\n")
    o.append(r['ozet']['tr'] + "\n")
    if r['ttk']['atiflar']:
        o.append("- **TTK kaynağı:** " + '; '.join(atif(a) for a in r['ttk']['atiflar']))
    else:
        o.append("- **TTK kaynağı doğrulanamadı.**")
    if r['kaynaklar']:
        o.append("- Tamamlayıcı: " + '; '.join(atif(a) for a in r['kaynaklar']))
    if r.get('farkliAnlatimlar'):
        o.append("- **Kaynaklar farklı anlatıyor:**")
        for f in r['farkliAnlatimlar']:
            o.append(f"  - {f['anlatim']} ({', '.join('`'+k+'`' for k in f['kaynaklar'])})")
        o.append(f"- **Oyundaki varsayılan:** {r['varsayilan']}")
    if r.get('kisiler'): o.append("- Kişiler: " + ', '.join(ad.get(k, k) for k in r['kisiler']))
    if r.get('not'): o.append(f"- Not: {r['not']}")
    o.append("")

ESLE = [
 ('ankara_savasi', 'kr.ankara_savasi', 'Aynı (28 Temmuz 1402). Eski verideki "20 Temmuz" alternatifi hiçbir akademik kaynakta bulunamadı; kaldırıldı.'),
 ('suleyman_rumeliye_gecer', 'kr.suleyman_rumeliye_gecer', 'Aynı (20 Ağustos 1402).'),
 ('timur_izmir', 'kr.izmirin_alinmasi', 'Aralık 1402 → kuşatma 2 Aralık 1402 – 5 Ocak 1403 (İnalcık); 16 Aralık anlatımı ayrıca kayıtlı.'),
 ('gelibolu_antlasmasi', 'kr.gelibolu_antlasmasi', 'Şubat 1403 → Ocak-Şubat 1403. Bizans adına imzalayan Manuel değil VII. İoannes. Rehin maddesi antlaşma metninde yok.'),
 ('bayezid_olumu', 'kr.bayezid_olumu', '8 Mart → **9 Mart 1403** (Belleten). 8 Mart farklı anlatım olarak duruyor.'),
 ('timur_ayrilir', 'kr.timur_ayrilir', 'Nisan 1403 → yalnızca yıl doğrulandı (1403); ay doğrulanamadı.'),
 ('ulubat', 'kr.ulubat', 'Nisan 1403 → 9 Mart – 18 Mayıs 1403 arası; kesin gün yok.'),
 ('isa_doner', 'kr.isa_donusu', '18 Mayıs 1403 (tek gün) → Mayıs-Eylül 1403 aralığı; 18 Mayıs Ulubat için üst sınırdır.'),
 ('isa_olumu', 'kr.isa_olumu', 'Eylül 1403 → Ağustos-Eylül 1403; üç ayrı tarih ve fail ihtilafı kayıtlı.'),
 ('mehmed_dulkadir_evliligi', '—', 'Tarihi doğrulanamadı; kronolojiden çıkarıldı. Evlilik `kisi.emine_hatun` kaydında C güvenle duruyor (Grok doğrulaması bekliyor).'),
 ('suleyman_bursa', 'kr.suleyman_bursayi_alir', 'Aynı (Mart 1404).'),
 ('mircea_silistre', '—', 'Bu turda araştırılmadı; kronolojiye alınmadı (Grok doğrulaması bekliyor).'),
 ('timur_olumu', 'kr.timur_olumu', 'Şubat 1405 → 18 Şubat 1405.'),
 ('cuneyd_izmir', 'kr.cuneyd_aydin', 'Temmuz 1405 → 1403-1405 aralığı; ay doğrulanamadı.'),
 ('candarli_ali_olumu', 'kr.ali_pasa_olumu', 'Aynı (18 Aralık 1406; mezar kitabesi). 28 Aralık farklı anlatım.'),
 ('kirsehir_ittifaki', 'kr.mehmed_musa_anlasmasi', 'Mart 1409 → 1406-1409 aralığı; ay ve yer doğrulanamadı.'),
 ('musa_rumeliye_gecer', 'kr.musa_eflaka_gecer', 'Temmuz 1409 → 1409 (ay belirsiz; Wittek "yılın sonları"). 1406 anlatımı kayıtlı.'),
 ('mehmed_bursayi_geri_alir', 'kr.suleyman_rumeliye_doner', 'Ekim 1409 → Süleyman\'ın 1410 başında Rumeli\'ye dönüşü kaydının içinde; ayrı tarih doğrulanamadı.'),
 ('kosmidion', 'kr.kosmidion', 'Aynı (15 Haziran 1410).'),
 ('vuk_idami', '—', '6 Temmuz 1410 idamı **doğrulanamadı**; kronolojiden çıkarıldı (`kisi.vuk` notuna bakınız).'),
 ('edirne_1410', 'kr.edirne_1410', 'Aynı (11 Temmuz 1410). Bir Belleten tanıtmasındaki 14 Temmuz kayıtlı.'),
 ('suleyman_olumu', 'kr.suleyman_olumu', 'Aynı (17 Şubat 1411). Katil ihtilafı kayıtlı.'),
 ('musa_hukumdar', 'kr.musa_culus', 'Mart 1411 → Şubat-Mart 1411.'),
 ('istanbul_kusatmasi_1411', 'kr.istanbul_kusatmasi_1411', 'Ağustos 1411 → yalnızca yıl (1411).'),
 ('silivri_antlasmasi', 'kr.silivri_antlasmasi', 'Aynı (3 Eylül 1411); yalnızca başlık düzeyinde doğrulandı, maddeleri değil.'),
 ('orhan_isyani', 'kr.orhan_meselesi', 'Nisan 1412 → 1411-1412; 1413 başı anlatımı kayıtlı.'),
 ('incegiz', 'kr.incegiz', 'Mart 1412 → **Temmuz 1412** (Wittek, Belleten). İlkbahar 1412, 1411 ve Ekim 1412 farklı anlatım.'),
 ('ibrahim_istanbulda_kalir', 'kr.ali_pasa_halefi', 'Ekim 1412 tarihi doğrulanamadı; olay İbrahim Paşa\'nın kariyeri kaydına alındı.'),
 ('camurlu', 'kr.camurlu', 'Aynı (5 Temmuz 1413).'),
]
eo = {x['id']: x for x in ESKI['olaylar']}
def et(t): return ' '.join(str(x) for x in [t.get('gun', ''), AY[t['ay']] if t.get('ay') else '', t['yil']] if x != '')
o.append("""## 5. Mevcut oyun verisi → yeni veri (olaylar)

Oyunun bugünkü `tarih_verisi.json` dosyasında 29 olay var. Her birinin yeni veride karşılığı:

| Eski kayıt | Eski tarih | Yeni kayıt | Değişiklik |
|---|---|---|---|""")
for e, y, n in ESLE:
    o.append(f"| {eo[e]['ad']} (`{e}`) | {et(eo[e]['tarih'])} | {'`'+y+'`' if y != '—' else '—'} | {n} |")
yeni = {y for _, y, _ in ESLE}
o.append(f"\nYeni veride olup eski veride **hiç bulunmayan** kayıt sayısı: {sum(1 for r in KR if r['id'] not in yeni)}.\n")

o.append("""## 6. Brief'teki ve ön araştırmadaki hatalı ya da doğrulanmayan bilgiler

| # | Brief / ön araştırma ne diyordu | Doğrulama sonucu | Kayıt |
|---|---|---|---|
| 1 | Ankara Savaşı "20 Temmuz 1402" olabilir | **Yanlış.** 28 Temmuz 1402; "20 Temmuz" hiçbir kaynakta yok. | `kr.ankara_savasi` |
| 2 | Bayezid 8 Mart 1403'te öldü | TTK (Belleten, Keskin) **9 Mart** verir; 8 Mart TDV anlatımı. Ölüm sebebi ihtilaflı (intihar / hastalık). | `kr.bayezid_olumu`, `kr.bayezid_olum_sebebi` |
| 3 | "16 Aralık 1402: İsa Karesi valisi" | **Yanlış tarihleme.** 16 Aralık, bir anlatımda İzmir'in düşüş günüdür. | `kr.izmirin_alinmasi` |
| 4 | 1403 antlaşmasını İmparator Manuel imzaladı | **Yanlış.** Manuel Batı'daydı; Bizans adına VII. İoannes imzaladı. Antlaşma Ocak-Şubat 1403. | `kr.gelibolu_antlasmasi` |
| 5 | Antlaşmada rehin maddesi var | Antlaşma metninde **yok**; rehin verilişin zamanı dört ayrı biçimde anlatılıyor. | `kr.rehineler` |
| 6 | Kasım, Süleyman'ın oğlu Orhan'ın diğer adı | **Yanlış.** Kasım Bayezid'in oğlu (Süleyman'ın kardeşi), Orhan Süleyman'ın oğlu. | `kr.orhan_meselesi` |
| 7 | Mehmed Bursa'da 1404'te tahta çıktı | Çoğunluk **1403 ilkbahar-yaz**; 1404 tek kaynakta. | `kr.mehmed_bursaya_girer` |
| 8 | "İsa Karesi'de yenilir", "hamamda boğuldu" kesin bilgi | Yer ve ayrıntı kesin değil; hamam ayrıntısı yalnızca geç bir kronikte. Tarih 1403 / 1403-04 / 1405-06; fail Mehmed ya da Süleyman. | `kr.isa_olumu` |
| 9 | Süleyman Bursa'yı "1406-1409" arasında aldı | **Yanlış.** Mart 1404. | `kr.suleyman_bursayi_alir` |
| 10 | Yenişehir'de Süleyman Mehmed'i yendi | TTK (Uzunçarşılı, Belleten): **meydan savaşı olmadı**, Mehmed çekildi. | `kr.yenisehir` |
| 11 | Ali Paşa "1402-1406 veziri"; halefi kardeşi İbrahim | Vezirliği 1402'den çok önce başlar. Ölümü 18 Aralık 1406 (kitabe). Halefinin İbrahim olduğu Uzunçarşılı'ya göre **yanlış**. | `kr.ali_pasa_olumu`, `kr.ali_pasa_halefi` |
| 12 | Musa 1409'da geçti (kesin) | TTK (Wittek) 1409 sonları; başka kaynaklar 1406. İlk zafer 13 Şubat 1410. | `kr.musa_eflaka_gecer`, `kr.yanbolu` |
| 13 | Kosmidion "14-15 Haziran" | Tek gün: **15 Haziran 1410**. | `kr.kosmidion` |
| 14 | Süleyman'ı kimin öldürdüğü belli | **İhtilaflı** (Koyun Musası / köylüler). | `kr.suleyman_olumu` |
| 15 | İnceğiz "Ekim 1412" | Yalnızca bir kaynakta. TTK (Wittek): **Temmuz 1412**. | `kr.incegiz` |
| 16 | Musa'yı kimin yakaladığı belli | **İhtilaflı** (Bayezid Paşa-Yahşi-Burak / Derzi Saruca). | `kr.camurlu` |
| 17 | Mehmed 26 Mayıs 1421'de öldü | Uzunçarşılı "Mayıs 1421"; 21 Mayıs Bizans notları; 26 Mayıs tek kaynak. | `kr.mehmed_olumu` |
| 18 | "Yalnızca Mehmed sultan unvanını kullandı" | **Doğrulanamadı.** Sikke yazıları ayrıca kayıtlı. | `kr.sikke_unvanlar` |
| 19 | Hasan Ağa Mehmed tarafında, Çamurlu'da öldürüldü | **Doğrulanamadı**; kaynaklar onu 1411'de Musa'ya geçerken gösteriyor. | `kr.hasan_aga` |
| 20 | Vuk Lazarević ve Lazar Branković'in Musa'ca idamı; Musa'nın Tocco evliliği; Emine Hatun evliliğinin tarihi | **Doğrulanamadı**; oyuna kesin bilgi olarak girmez. | `kisi.vuk`, `kisi.lazar_brankovic`, `kisi.emine_hatun` |
| 21 | Bedreddin 1416'da idam edildi (kesin) | 1416 / 1420 ihtilafı var. | `kr.bedreddin_isyani` |
| 22 | Mustafa'nın ilk hareketi 1415-16 (kesin) | 1415-16 / 1419-20 ihtilafı var. | `kr.mustafa_ilk_hareket` |

## 7. Doğrulama bekleyenler

Aşağıdaki kayıtlarda TTK dayanağı bulunamadı. Bunlar Grok araştırma istemine konuldu (`GROK-ISTEMLERI.md`):
""")
for r in dy: o.append(f"- `{r['id']}` — {r['baslik']['tr']} ({tarih(r['tarih']['deger'])})")
o.append("\nAyrıca eski oyun verisindeki şu olaylar yeni kronolojiye **alınmadı** (doğrulanamadı): Mehmed'in Dulkadır evliliği (Temmuz 1403), Mircea'nın Silistre'yi alması (Haziran 1404), Vuk Lazarević'in idamı (6 Temmuz 1410).\n")
open(os.path.join(D, '01-kronoloji.md'), 'w', encoding='utf8').write('\n'.join(o) + '\n')

# ---------------- 02-karakterler.md
GR = [('hanedan', 'Hanedan'), ('devlet_adami', 'Devlet adamları'), ('komutan', 'Komutanlar'), ('uc_beyi', 'Uç beyleri'), ('ulema_edip', 'Ulema, şeyhler, edipler'), ('anadolu_beyi', 'Anadolu beyleri'), ('yerel_rakip', 'Yerel rakipler'), ('dis_hukumdar', 'Dış hükümdarlar ve soylular'), ('elci', 'Elçiler ve tanıklar')]
kd = {k['id']: k for k in KI}
o = []
ks = lambda g: sum(1 for k in KI if k['guven'] == g)
o.append(f"""# FETRET — 02 · Kişiler ve aile

> Bu dosya `data/karakterler.json` dosyasından üretilen okunabilir özettir. Asıl veri JSON'dadır.

## 1. Durum (dürüst özet)

- Toplam **{len(KI)} kişi** (hedef en az 60). Güven A / B / C: {ks('A')} / {ks('B')} / {ks('C')}.
- **{sum(1 for k in KI if k['ttk']['durum']=='dogrulanamadi')} kişide TTK kaynağı doğrulanamadı.** Kişi ve aile araştırması (dördüncü araştırma kolu) kullanım sınırına takılıp tamamlanamadı. Bu kişiler ya mevcut oyun verisinden ya da ön araştırma dosyasından **C güvenle devralındı** ve doğrulama bekliyor.
- Diğer kişilerde kaynaklar, kişinin adının geçtiği kronoloji araştırma kayıtlarından toplandı; kişi başına ayrı sayfa eşlemesi yapılmadı. Bu yüzden kişi düzeyinde A etiketi "adı, üç ya da daha çok TTK destekli kayıtta geçiyor" demektir, biyografinin tamamı doğrulandı demek değildir.
- **Doğum tarihi hiçbir kişi için yazılmadı**: kaynakla doğrulanmış doğum tarihi elde edilemedi, uydurulmadı. Oyundaki yaş gösterimi Aşama 1'den önce Grok araştırmasıyla doldurulmalı.
- Eksikler `GROK-ISTEMLERI.md` içindeki araştırma istemine konuldu.

## 2. Aile ağacı (doğrulanan bağlar)

```
Yıldırım Bayezid (ö. 9 Mart 1403)
├─ Emir Süleyman (ö. 17 Şubat 1411)
│   └─ Orhan
├─ İsa Çelebi (ö. 1403; ihtilaflı)
├─ Çelebi Mehmed (ö. Mayıs 1421)   annesi: Devlet Hatun (C)   eşi: Emine Hatun, Dulkadırlı (C)
│   ├─ Murad (II. Murad, tahta çıkış 25 Haziran 1421)
│   └─ Selçuk Hatun
├─ Musa Çelebi (ö. 5 Temmuz 1413)
├─ Mustafa Çelebi
├─ Kasım Çelebi  (Bizans'a rehin)
└─ Fatma Hatun   (Bizans'a rehin)
```

Annelerin kim olduğu (Devletşah Hatun, Devlet Hatun, Olivera) bu turda **doğrulanamadı**; veri dosyasında yalnızca Mehmed-Devlet Hatun bağı C güvenle durur. Brief'teki "İsa ve Musa'nın annesi Devletşah Hatun" bilgisi veriyle bağlanmadı.

## 3. Kişi listesi
""")
for g, gad in GR:
    grp = [k for k in KI if k['grup'] == g]
    if not grp: continue
    o.append(f"\n### {gad} ({len(grp)})\n\n| Kişi | Ölüm | Rol | Güven | TTK | Not |\n|---|---|---|---|---|---|")
    for k in grp:
        ol = k['olum']
        os_ = (tarih(ol['tarih']) + f" · {ol.get('yer','')} ({ol.get('tip','')}, {ol.get('guven','')})") if ol.get('tarih') else '—'
        tt = {'tam_metin': '✔', 'ikincil_atif': 'aktarım', 'dogrulanamadi': '✘'}[k['ttk']['durum']]
        nt = k['not'].replace('Kaynaklar, kişinin adının geçtiği araştırma kayıtlarından toplanmıştır (kayıt eşleşmesi); kişi düzeyinde ayrı sayfa eşlemesi yapılmamıştır.', '').replace('TTK kaynağı doğrulanamadı. Bu kayıt mevcut oyun verisinden devralındı ve bu turda yeniden doğrulanmadı; doğrulama bekliyor.', 'Devralındı; doğrulama bekliyor.').strip()
        o.append(f"| **{k['adlar']['tr']}** (`{k['id']}`){' ★' if k['oynanabilir'] else ''} | {os_} | {esc(k['rol']['tr'])} | {k['guven']} | {tt} | {esc(nt)} |")
o.append("\n★ = oynanabilir şehzade. TTK sütunu: ✔ tam metinle doğrulanan kayıtlarda geçiyor · aktarım = TTK'ya ikinci elden · ✘ = TTK kaynağı doğrulanamadı.\n")
o.append("""## 4. Dört şehzadenin oyun değerleri ve gerekçesi

Sayılar **oyun soyutlamasıdır**, tarihî ölçüm değildir. Dört değer (askerlik, idare, entrika, ilim) mevcut oyundan devralındı; beşinci değer (diplomasi) yeni eklendi ve gerekçesi kronoloji kaydına bağlandı.

| Şehzade | Diplomasi | İdare | Askerlik | Entrika | İlim | Özellikler |
|---|---|---|---|---|---|---|""")
for pid in ('kisi.suleyman', 'kisi.isa', 'kisi.mehmed', 'kisi.musa'):
    k = kd[pid]; i = k['oyun']['istatistik']
    o.append(f"| {k['adlar']['tr']} | {i['diplomasi']} | {i['idare']} | {i['askerlik']} | {i['entrika']} | {i['ilim']} | {', '.join(k['oyun']['ozellikler'])} |")
o.append("")
for pid in ('kisi.suleyman', 'kisi.isa', 'kisi.mehmed', 'kisi.musa'):
    o.append(f"- **{kd[pid]['adlar']['tr']}:** {kd[pid]['oyun']['gerekce']}")
o.append("""
Kural: kişilik özelliği yalnızca kaynakta dayanağı varsa verilir. Kazanan tarafın kroniklerinden gelen yargılar ("zevke düşkün", "sert") özellik olarak değil, **iddia** etiketiyle ve kaynağı gösterilerek kullanılır.

## 5. Kurumlar ve anakronizm

Bu bölümün araştırması **tamamlanmadı**; aşağıda yalnızca bu turda kaynakla karşılaşılan noktalar kesin olarak yazıldı. Geri kalanı ihtiyatlı varsayılanla tasarlandı ve Grok araştırma istemine konuldu.

| Konu | Bu turda görülen | Güven | Oyundaki ihtiyatlı karar |
|---|---|---|---|
| Vezir, kazasker, beylerbeyi | Musa'nın 1411 atamaları: Kör Şah Melik vezir, Mihaloğlu Mehmed beylerbeyi, Şeyh Bedreddin kazasker (`kr.musa_culus`; Uzunçarşılı *Osmanlı Tarihi* I s. 339, 362'ye aktarım yoluyla). | B | Bu üç makam oyunda vardır. |
| "Vezir-i âzam" unvanı | Dönemde yerleşik kullanım olup olmadığı **doğrulanmadı**. | C | Arayüzde "vezir" / "baş vezir" denir; "sadrazam" denmez. |
| Yeniçeri | 1411'de "yeniçeri ağası Hasan" kaydı var (`kr.hasan_aga`). Sayı ve teşkilat ayrıntısı doğrulanmadı. | B | Küçük, seçkin kapıkulu birliği olarak yer alır; kitle ordusu değildir. |
| Devşirme | Dönemdeki uygulama **doğrulanmadı**. | C | Oyuncu kararı olarak yer almaz; yalnızca "kapıkulu toplama" denir. |
| Ateşli silah | Dönemde Osmanlı kullanımı **doğrulanmadı**. | C | Ateşli silah birliği **yoktur** (`03-sistem-tasarimi.md`). |
| Sikke ve unvan | Süleyman ve Musa'nın sikke yazıları ile Mehmed'in Timur adına sikkesi doğrulandı; "yalnızca Mehmed sultan unvanını kullandı" iddiası doğrulanamadı (`kr.sikke_unvanlar`). | B | Unvan seçimi meşruiyet kararıdır; hiçbir şehzadeye tekel verilmez. |
| Tımar, sancak, subaşı, kadı | Kayıtlarda geçiyor (ör. Bursa subaşısı, Gebze kadısı). | B | Kullanılır. |
| Kapudan paşa, defterdar, nişancı, şeyhülislam | Dönem için **doğrulanmadı**. | C | Doğrulanana kadar oyunda makam olarak yer almaz. |

## 6. Mevcut oyun verisi → yeni veri (kişiler)

| Eski kimlik | Yeni kimlik | Eski ölüm kaydı | Yeni ölüm kaydı | Durum |
|---|---|---|---|---|""")
yeni_e = {k.get('mevcutOyunKimligi'): k for k in KI if k.get('mevcutOyunKimligi')}
for e in ESKI['kisiler']:
    y = yeni_e.get(e['id'])
    eo_ = et(e['olum']) if e.get('olum') and e['olum'].get('yil') else '—'
    if y:
        yo = tarih(y['olum']['tarih']) if y['olum'].get('tarih') else '—'
        d = 'kronoloji kayıtlarında kaynakla geçiyor' if y['ttk']['durum'] != 'dogrulanamadi' else 'devralındı; doğrulama bekliyor'
        if eo_ != yo and eo_ != '—' and yo == '—': d += '; eski ölüm tarihi doğrulanamadığı için boş bırakıldı'
        elif eo_ != yo and yo != '—': d += '; **tarih değişti**'
        o.append(f"| `{e['id']}` | `{y['id']}` | {eo_} | {yo} | {d} |")
    else:
        o.append(f"| `{e['id']}` | — | {eo_} | — | yeni listeye alınmadı (doğrulanamadı; Grok istemine konuldu) |")
o.append(f"\nEski veride {len(ESKI['kisiler'])} kişi vardı; yeni veride {len(KI)} kişi var, bunların {sum(1 for k in KI if not k.get('mevcutOyunKimligi'))} tanesi yenidir.\n")
open(os.path.join(D, '02-karakterler.md'), 'w', encoding='utf8').write('\n'.join(o) + '\n')

# ---------------- KAYNAKLAR.md
ER = {'tam_metin': 'Tam metin okundu', 'kismi': 'Kısmen okundu', 'kunye': 'Yalnızca künye görüldü', 'ikincil': 'Okunamadı; yalnızca başka çalışmaların aktarımıyla', 'yok': 'Erişilemedi'}
o = ["""# FETRET — Kaynaklar

> Kural: tarihî bilgide **esas kaynak Türk Tarih Kurumu (TTK)** yayınlarıdır. Diğer kaynaklar tamamlayıcıdır.
> Bir kaynağın yanındaki "erişim" notu, o kaynağın **gerçekten okunup okunmadığını** söyler. Okunmayan kaynak okunmuş gibi gösterilmez.
> Makine tarafından okunan liste: `data/kaynaklar.json`.
"""]
def blok(baslik, kosul):
    ks_ = [(i, k) for i, k in KS.items() if kosul(i, k)]
    if not ks_: return
    o.append(f"\n## {baslik}\n")
    for er in ER:
        alt = [(i, k) for i, k in ks_ if k['erisim'] == er]
        if not alt: continue
        o.append(f"\n### {ER[er]} ({len(alt)})\n")
        for i, k in sorted(alt):
            o.append(f"- **`{i}`** — {k['kunye']}" + (f" <{k['url']}>" if k.get('url') else '') + f"\n  - {k['not']}" + ("\n  - Yalnızca künye doğrulaması için listede; kayıtlarda atıf yapılmadı." if k.get('kullanim') else ''))
blok('1. Türk Tarih Kurumu yayınları (esas kaynak)', lambda i, k: k['tur'].startswith('ttk_'))
blok('2. Tamamlayıcı kaynaklar', lambda i, k: not k['tur'].startswith('ttk_'))
o.append("""
## 3. Erişim hakkında dürüst not

- **İ. H. Uzunçarşılı, *Osmanlı Tarihi* I (TTK):** okunamadı. TTK'nın sitesinde yalnızca ön sayfalar açık. Korsan tarama kullanılmadı. Bu eserin sayfa numaraları yalnızca onu aktaran çalışmalardan alındı ve her yerde "aktarım yoluyla" diye işaretlendi. Basılı nüshadan doğrulama önerilir.
- **Belleten, Belgeler, Höyük:** tam metin açık; ilgili makaleler okundu.
- **Dönem kaynakları (kronikler, elçi raporları):** hiçbiri doğrudan okunmadı; yalnızca adı verilen modern çalışmaların aktarımıyla kullanıldı.
- **Kastritsis, *The Sons of Bayezid* (2007):** yalnızca kısmen / aktarım yoluyla.

## 4. Kaynakların farklı anlattığı konular
""")
for r in iht:
    o.append(f"\n### {r['baslik']['tr']} (`{r['id']}`, {tarih(r['tarih']['deger'])})\n")
    for f in r['farkliAnlatimlar']: o.append(f"- {f['anlatim']} ({', '.join('`'+k+'`' for k in f['kaynaklar'])})")
    o.append(f"- **Oyundaki varsayılan:** {r['varsayilan']}")
o.append("\n## 5. TTK kaynağı doğrulanamayan kayıtlar\n\n**Olaylar:**\n")
for r in dy: o.append(f"- `{r['id']}` — {r['baslik']['tr']}")
o.append("\n**Kişiler:**\n")
o.append(', '.join(f"{k['adlar']['tr']}" for k in KI if k['ttk']['durum'] == 'dogrulanamadi') + '.')
open(os.path.join(D, 'KAYNAKLAR.md'), 'w', encoding='utf8').write('\n'.join(o) + '\n')
print('tamam', len(iht), len(dy))
