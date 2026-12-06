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

**Temel TTK kaynağı:** İ. H. Uzunçarşılı, *Osmanlı Tarihi* I (TTK). Proje sahibinin sağladığı dijital nüshadan ilgili bölümler (I 309-375) baştan sona okundu. Bu nüsha yeniden dizildiği için **sayfa numaraları bölüm aralığı olarak** verilir (ör. "s. 330-333"); tek tek sayfa verilmez. Belleten makalelerinin (Uzunçarşılı 1941, Wittek 1943, Keskin 2014 vb.) tam metni de okundu.

**TTK yayınları kendi içinde ayrıştığında** (Uzunçarşılı'nın kitabı ile Belleten'deki Wittek makalesi üç tarihte ayrışıyor: Süleyman'ın ölümü, İnceğiz, Çamurlu) olayların iç tutarlılığına uyan tarih esas alındı, öteki "farklı anlatım" olarak yazıldı; gerekçe kaydın "Oyundaki varsayılan" satırındadır.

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
    if r.get('ttkAnlatimi'): o.append(f"- **Uzunçarşılı'nın anlatımı (Osmanlı Tarihi I):** {r['ttkAnlatimi']['tr']}")
    if r.get('kisiler'): o.append("- Kişiler: " + ', '.join(ad.get(k, k) for k in r['kisiler']))
    if r.get('not'): o.append(f"- Not: {r['not']}")
    o.append("")

ESLE = [
 ('ankara_savasi', 'kr.ankara_savasi', 'Aynı (28 Temmuz 1402). "20 Temmuz" Yezdî\'nin tarihidir; Uzunçarşılı ikisini de anar, 28 Temmuz\'u daha yakın bulur. Farklı anlatım olarak duruyor.'),
 ('suleyman_rumeliye_gecer', 'kr.suleyman_rumeliye_gecer', 'Aynı (20 Ağustos 1402).'),
 ('timur_izmir', 'kr.izmirin_alinmasi', 'Aralık 1402 → Uzunçarşılı: şehir 2 Aralık 1402\'de alındı; İnalcık: kuşatma 2 Aralık 1402 – 5 Ocak 1403.'),
 ('gelibolu_antlasmasi', 'kr.gelibolu_antlasmasi', 'Şubat 1403 → 1403 (ay ihtilaflı). İmzacı ihtilaflı: Uzunçarşılı Manuel, antlaşma metnini inceleyenler VII. İoannes der.'),
 ('bayezid_olumu', 'kr.bayezid_olumu', '8 Mart → **9 Mart 1403** (Uzunçarşılı ve Belleten). 8 Mart farklı anlatım olarak duruyor; Uzunçarşılı\'nın yazdığı gün adı (Perşembe) 8 Mart\'a düşer.'),
 ('timur_ayrilir', 'kr.timur_ayrilir', 'Nisan 1403 → yalnızca yıl (1403); Uzunçarşılı "sekiz ay kaldı" der, ay vermez.'),
 ('ulubat', 'kr.ulubat', 'Nisan 1403 → 9 Mart – 18 Mayıs 1403 arası; kesin gün yok.'),
 ('isa_doner', 'kr.isa_donusu', '18 Mayıs 1403 (tek gün) → Mayıs-Eylül 1403 aralığı; 18 Mayıs Ulubat için üst sınırdır.'),
 ('isa_olumu', 'kr.isa_olumu', 'Eylül 1403 → **1405-1406 dolayları** (TTK, Uzunçarşılı). 1403 anlatımı (Clavijo) farklı anlatım olarak duruyor.'),
 ('mehmed_dulkadir_evliligi', 'kr.mehmed_dulkadir_nisani', 'Temmuz 1403 → nişan, 1403-1406 arası (Uzunçarşılı yıl vermez).'),
 ('suleyman_bursa', 'kr.suleyman_bursayi_alir', 'Aynı (Mart 1404).'),
 ('mircea_silistre', '—', 'Bu turda araştırılmadı; kronolojiye alınmadı (Grok doğrulaması bekliyor).'),
 ('timur_olumu', 'kr.timur_olumu', 'Şubat 1405 → 18 Şubat 1405.'),
 ('cuneyd_izmir', 'kr.cuneyd_aydin', 'Temmuz 1405 → 1403-1405 aralığı; ay doğrulanamadı.'),
 ('candarli_ali_olumu', 'kr.ali_pasa_olumu', 'Aynı (18 Aralık 1406; mezar kitabesi). 28 Aralık farklı anlatım.'),
 ('kirsehir_ittifaki', 'kr.mehmed_musa_anlasmasi', 'Mart 1409 → 1406-1409 aralığı; ay ve yer doğrulanamadı.'),
 ('musa_rumeliye_gecer', 'kr.musa_eflaka_gecer', 'Temmuz 1409 → 1409 (ay belirsiz; Wittek "yılın sonları"). 1406 anlatımı kayıtlı.'),
 ('mehmed_bursayi_geri_alir', 'kr.suleyman_rumeliye_doner', 'Ekim 1409 → Süleyman\'ın 1410 başında Rumeli\'ye dönüşü kaydının içinde; ayrı tarih doğrulanamadı.'),
 ('kosmidion', 'kr.kosmidion', 'Aynı (15 Haziran 1410).'),
 ('vuk_idami', 'kr.musa_culus', 'Ayrı olay değil; Musa\'nın hükümdarlığı kaydında. Uzunçarşılı öldürüldüğünü doğrular; günü güvenilmez.'),
 ('edirne_1410', 'kr.edirne_1410', 'Aynı (11 Temmuz 1410). Bir Belleten tanıtmasındaki 14 Temmuz kayıtlı.'),
 ('suleyman_olumu', 'kr.suleyman_olumu', 'Aynı (17 Şubat 1411, Belleten). Uzunçarşılı\'nın kitabındaki 18 Mayıs 1410 ve katil ihtilafı kayıtlı.'),
 ('musa_hukumdar', 'kr.musa_culus', 'Mart 1411 → Şubat-Mart 1411.'),
 ('istanbul_kusatmasi_1411', 'kr.istanbul_kusatmasi_1411', 'Ağustos 1411 → yalnızca yıl (1411).'),
 ('silivri_antlasmasi', 'kr.silivri_antlasmasi', 'Aynı (3 Eylül 1411); yalnızca başlık düzeyinde doğrulandı, maddeleri değil.'),
 ('orhan_isyani', 'kr.orhan_meselesi', 'Nisan 1412 → 1411-1412; 1413 başı anlatımı kayıtlı.'),
 ('incegiz', 'kr.incegiz', 'Mart 1412 → **Temmuz 1412** (Wittek, Belleten). İlkbahar 1412, 1411 ve Ekim 1412 farklı anlatım.'),
 ('ibrahim_istanbulda_kalir', 'kr.ali_pasa_halefi', 'Ekim 1412 tarihi doğrulanamadı; olay İbrahim Paşa\'nın kariyeri kaydına alındı.'),
 ('camurlu', 'kr.camurlu', 'Aynı (5 Temmuz 1413). Uzunçarşılı\'nın kitabındaki 10 Temmuz kayıtlı.'),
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
| 1 | Ankara Savaşı "20 Temmuz 1402" olabilir | **Kısmen doğru.** Uzunçarşılı iki tarihi de anar: 20 Temmuz (Yezdî) ve 28 Temmuz (İbn Arabşah); 28 Temmuz'u daha yakın bulur. Oyun 28 Temmuz'u esas alır. (Önceki raporumdaki "20 Temmuz hiçbir kaynakta yok" cümlesi yanlıştı.) | `kr.ankara_savasi` |
| 2 | Bayezid 8 Mart 1403'te öldü | TTK (Uzunçarşılı ve Belleten) **9 Mart 1403** verir; Uzunçarşılı'nın yazdığı \"Perşembe\" ise takvim hesabıyla 8 Mart'a düşer, yani 8 Mart da güçlü bir anlatımdır. Uzunçarşılı zehir içerek intihar ettiğini yazar; birçok kaynak hastalık der. | `kr.bayezid_olumu`, `kr.bayezid_olum_sebebi` |
| 3 | "16 Aralık 1402: İsa Karesi valisi" | **Yanlış tarihleme.** Uzunçarşılı'ya göre İzmir 2 Aralık 1402'de alındı; İsa bu sırada Balıkesir taraflarında gizleniyordu, sonra Bursa'yı işgal etti. | `kr.izmirin_alinmasi` |
| 4 | 1403 antlaşmasını İmparator Manuel imzaladı | **İhtilaflı.** Uzunçarşılı (TTK) Manuel der; antlaşma metnini inceleyen çalışmalar Manuel dönmeden, Ocak-Şubat 1403'te VII. İoannes ile yapıldığını söyler. | `kr.gelibolu_antlasmasi` |
| 5 | Antlaşmada rehin maddesi var | Uzunçarşılı Kasım ile Fatma'nın bu antlaşmayla rehin bırakıldığını yazar; antlaşma metninde böyle bir madde bulunmadığı da aktarılır. İhtilaf kayıtlı. | `kr.rehineler` |
| 6 | Kasım, Süleyman'ın oğlu Orhan'ın diğer adı | **Yanlış.** Uzunçarşılı açıkça ayırır: Dukas'ın "Orhan" dediği rehine aslında Kasım'dır (Bayezid'in küçük oğlu); Orhan Süleyman'ın oğludur. | `kr.orhan_meselesi` |
| 7 | Mehmed Bursa'da 1404'te tahta çıktı | Çoğunluk **1403 ilkbahar-yaz**; 1404 tek kaynakta. | `kr.mehmed_bursaya_girer` |
| 8 | İsa 1403'te Karesi'de yenildi ve öldü | TTK (Uzunçarşılı): İsa 1403'ten sonra da birkaç kez denedi; **1405-1406 dolaylarında Eskişehir'de hamamda** Mehmed'in adamlarınca boğuldu. 1403 anlatımı çağdaş tanık Clavijo'ya dayanır; farklı anlatım olarak duruyor. | `kr.isa_olumu` |
| 9 | Süleyman Bursa'yı "1406-1409" arasında aldı | **Yanlış.** Mart 1404. | `kr.suleyman_bursayi_alir` |
| 10 | Yenişehir'de Süleyman Mehmed'i yendi | TTK (Uzunçarşılı, Belleten): **meydan savaşı olmadı**, Mehmed çekildi. | `kr.yenisehir` |
| 11 | Ali Paşa "1402-1406 veziri"; halefi kardeşi İbrahim | Vezirliği 1402'den çok önce başlar. Ölümü 18 Aralık 1406 (kitabe). Halefinin İbrahim olduğu Uzunçarşılı'ya göre **yanlış**. | `kr.ali_pasa_olumu`, `kr.ali_pasa_halefi` |
| 12 | Musa 1409'da geçti (kesin) | TTK (Wittek) 1409 sonları; başka kaynaklar 1406. İlk zafer 13 Şubat 1410. | `kr.musa_eflaka_gecer`, `kr.yanbolu` |
| 13 | Kosmidion "14-15 Haziran" | Tek gün: **15 Haziran 1410**. | `kr.kosmidion` |
| 14 | Süleyman'ı kimin öldürdüğü belli; tarih 17 Şubat 1411 | Katil **ihtilaflı** (Koyun Musası / köylüler). Tarihte TTK yayınları ayrışır: Belleten 17 Şubat 1411, Uzunçarşılı'nın kitabı 18 Mayıs 1410. | `kr.suleyman_olumu` |
| 15 | İnceğiz "Ekim 1412" | Yalnızca bir kaynakta. TTK yayınları da ayrışır: Belleten (Wittek) Temmuz 1412, Uzunçarşılı'nın kitabı 1411. | `kr.incegiz` |
| 16 | Musa'yı kimin yakaladığı belli; tarih 5 Temmuz | TTK (Uzunçarşılı): yakalayanlar Bayezid Paşa, Mihaloğlu Yahşi, Barak; boğan Baltaoğlu. Derzi Saruca anlatımı da var. Uzunçarşılı günü 10 Temmuz verir. | `kr.camurlu` |
| 17 | Mehmed 26 Mayıs 1421'de öldü | Uzunçarşılı: "824 Cemaziyelevvel / Mayıs 1421"; kitabede gün yazmaz. 21 ve 26 Mayıs başka kaynaklardan. | `kr.mehmed_olumu` |
| 18 | "Yalnızca Mehmed sultan unvanını kullandı" | **Doğrulanamadı.** Sikke yazıları ayrıca kayıtlı. | `kr.sikke_unvanlar` |
| 19 | Hasan Ağa Mehmed tarafında, Çamurlu'da öldürüldü | **Yanlış görünüyor.** Uzunçarşılı: Hasan Ağa Süleyman'ın yeniçeri ağasıydı, hakarete uğrayınca yeniçerilerle Musa'ya geçti. | `kr.hasan_aga` |
| 20 | Vuk Lazarević'in Musa'ca idamı; Musa'nın evlilikleri; Emine Hatun | Uzunçarşılı Vuk'un öldürüldüğünü doğrular (günü güvenilmez). Musa'nın Mircea'nın kızıyla evlendiği Âlî'den aktarılır; Tocco evliliği **doğrulanamadı**. Mehmed'in Dulkadır nişanı doğrulandı, yılı belli değil. | `kisi.vuk`, `kisi.musa`, `kr.mehmed_dulkadir_nisani` |
| 21 | Bedreddin 1416'da idam edildi (kesin) | İhtilaflı: Uzunçarşılı 1420, İnalcık 1416 güzü. | `kr.bedreddin_isyani` |
| 22 | Mustafa'nın ilk hareketi 1415-16 (kesin) | İhtilaflı: Uzunçarşılı "kesin olmayarak" 1419 der; İnalcık 1416. | `kr.mustafa_ilk_hareket` |

## 7. Doğrulama bekleyenler

Aşağıdaki kayıtlarda TTK dayanağı bulunamadı. İstenirse `GROK-ISTEMLERI.md` içindeki araştırma istemiyle tamamlanabilir:
""")
for r in dy: o.append(f"- `{r['id']}` — {r['baslik']['tr']} ({tarih(r['tarih']['deger'])})")
o.append("\nAyrıca eski oyun verisindeki “Mircea'nın Silistre'yi alması (Haziran 1404)” olayı yeni kronolojiye **alınmadı** (okunan kaynaklarda geçmiyor).\n")
open(os.path.join(D, '01-kronoloji.md'), 'w', encoding='utf8').write('\n'.join(o).rstrip('\n') + '\n')

# ---------------- 02-karakterler.md
GR = [('hanedan', 'Hanedan'), ('devlet_adami', 'Devlet adamları'), ('komutan', 'Komutanlar'), ('uc_beyi', 'Uç beyleri'), ('ulema_edip', 'Ulema, şeyhler, edipler'), ('anadolu_beyi', 'Anadolu beyleri'), ('yerel_rakip', 'Yerel rakipler'), ('dis_hukumdar', 'Dış hükümdarlar ve soylular'), ('elci', 'Elçiler ve tanıklar')]
kd = {k['id']: k for k in KI}
o = []
ks = lambda g: sum(1 for k in KI if k['guven'] == g)
o.append(f"""# FETRET — 02 · Kişiler ve aile

> Bu dosya `data/karakterler.json` dosyasından üretilen okunabilir özettir. Asıl veri JSON'dadır.

## 1. Durum (dürüst özet)

- Toplam **{len(KI)} kişi** (hedef en az 60). Güven A / B / C: {ks('A')} / {ks('B')} / {ks('C')}.
- **{sum(1 for k in KI if k['ttk']['durum']=='dogrulanamadi')} kişide TTK kaynağı doğrulanamadı**; bunlar mevcut oyun verisinden ya da ön araştırma dosyasından **C güvenle devralındı**.
- Kaynaklar, kişinin adının geçtiği araştırma kayıtlarından toplandı; kişi başına ayrı sayfa eşlemesi yapılmadı. Kişi düzeyinde A etiketi "adı, üç ya da daha çok TTK destekli kayıtta geçiyor" demektir; biyografinin tamamı doğrulandı demek değildir.
- **Doğum tarihleri:** Uzunçarşılı yalnızca Bayezid için yıl verir (1362, çoğunluk görüşü) ve Murad'ın yaşını söyler. Şehzadelerin doğum yılı verilmez; yalnızca **yaş sırası** verilir: Süleyman, İsa, Mehmed, Musa, Mustafa, Kasım. Oyun yaşı bu sıradan türetir ve "yaklaşık" diye gösterir; yıl uydurulmadı.

## 2. Aile ağacı (doğrulanan bağlar)

```
Yıldırım Bayezid (d. 1362?, ö. 9 Mart 1403)
│  (yaş sırasıyla; Uzunçarşılı)
├─ Emir Süleyman (ö. 17 Şubat 1411)
│   └─ Orhan (1413'ten sonra kör edildi, Bursa)
├─ İsa Çelebi (ö. 1405-1406 dolayları)      annesi: Germiyanlı hatun (Devletşah)
├─ Çelebi Mehmed (ö. Mayıs 1421)             annesi: cariye (adı "Devlet Hatun" olarak anılır, C)
│   │  nişanlısı/eşi: Dulkadıroğlu Nâsırüddin Mehmed Bey'in kızı ("Emine")
│   ├─ Murad (II. Murad; d. 1403-1404?, tahta çıkış 1421)
│   └─ Selçuk Hatun
├─ Musa Çelebi (ö. 5 Temmuz 1413)            annesi: Germiyanlı hatun (Devletşah)
├─ Mustafa Çelebi (Ankara'da kayboldu; Timur götürdü)
├─ Kasım Çelebi  (çok küçük; Bizans'a rehin; ö. 1417 İstanbul, C)
└─ Fatma Hatun   (Bizans'a rehin)
```

Uzunçarşılı'ya göre İsa ile Musa, Germiyanoğlu Yakub Bey'in yeğenidir (anneleri Germiyan hanedanındandır); Mehmed'in annesi cariyedir. Olivera'nın (Sırp despotunun kız kardeşi) Ankara'dan sonra iki kızıyla Yenişehir'de yakalanıp Timur'a götürüldüğü yazılır. Annelerin **adları** Uzunçarşılı'nın bu bölümünde geçmez; adlar ön araştırma dosyasındandır.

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

Dayanak: Uzunçarşılı, *Osmanlı Tarihi* I, s. 309-345 (`kr.kurumlar`) ve İnalcık, *Klasik Çağ*, s. 24-26.

| Konu | Kaynakta görülen | Güven | Oyundaki karar |
|---|---|---|---|
| Vezir, kazasker, beylerbeyi | Uzunçarşılı: Çandarlı Ali Paşa "vezir-i âzam"; Şeyh Ramazan ve Şeyh Bedreddin kazasker; Firuz Paşa, Sarı Timurtaş Paşa, Mihaloğlu Mehmed Bey beylerbeyi; Musa'nın veziri Kör Melikşah. | A | Üç makam da oyunda vardır. |
| "Vezir-i âzam" adı | Uzunçarşılı'nın kullandığı addır; dönem belgesindeki unvanı göstermez. | B | Arayüzde "baş vezir" denir, ipucunda "vezir-i âzam" yazılır. "Sadrazam" denmez. |
| Yeniçeri | Yeniçeri ağası Hasan Ağa adıyla anılır. Ankara'da on bin, İnceğiz'de Musa'nın yanında yedi bin yeniçeri rivayet edilir; İnalcık dönem için altı-yedi bin der. Yeniçerilerin taraf değiştirmesi 1411'de sonucu belirledi. | B | Birkaç bin kişilik seçkin kapıkulu birliği; kime bağlı olduğu ayrı izlenir ve taraf değiştirebilir. |
| Devşirme | Okunan bölümlerde geçmiyor. | C | Oyuncu kararı olarak yer almaz. |
| Ateşli silah | Uzunçarşılı Bayezid'in İstanbul kuşatması için "o tarihte surları dövüp yıkacak kudretli toplar yoktu" der; Neşrî'den "o zamanda şimdiki gibi top çok değildi" aktarılır. Yani top biliniyordu ama azdı ve zayıftı. | B | Ayrı bir ateşli silah birliği **yoktur**; kuşatmada top, sur yıkan bir etken olarak yer almaz. Tüfek yoktur. |
| Sikke ve unvan | Mehmed'in Timur adına 806 tarihli Bursa darplı sikkeleri; Musa'nın 813 tarihli akçesi doğrulandı. "Yalnızca Mehmed sultan unvanını kullandı" iddiası doğrulanamadı. | A | Unvan seçimi meşruiyet kararıdır; hiçbir şehzadeye tekel verilmez. |
| Sancak beyi, subaşı, kadı, lala | Hepsi geçiyor (Balıkesir subaşısı, Üsküp sancak beyi, Gebze kadısı, şehzade lalası). | A | Kullanılır. |
| Donanma | 1415'te Gelibolu'da otuz kadırga hazırlandı. 1402-1413'te Boğaz geçişlerini Venedik, Ceneviz ve Bizans gemileri sağladı. | A | Şehzadelerin kendi donanması yoktur; geçiş için anlaşma gerekir. |
| Kapudan paşa, defterdar, nişancı, şeyhülislam | Okunan bölümlerde bu dönem için geçmiyor. | C | Oyunda makam olarak yer almaz. |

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
open(os.path.join(D, '02-karakterler.md'), 'w', encoding='utf8').write('\n'.join(o).rstrip('\n') + '\n')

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
            o.append(f"- **`{i}`** — {k['kunye']}" + (f" <{k['url']}>" if k.get('url') else '') + (f"\n  - Okunan nüsha: {k['nusha']}" if k.get('nusha') else '') + f"\n  - {k['not']}" + ("\n  - Yalnızca künye doğrulaması için listede; kayıtlarda atıf yapılmadı." if k.get('kullanim') else ''))
blok('1. Türk Tarih Kurumu yayınları (esas kaynak)', lambda i, k: k['tur'].startswith('ttk_'))
blok('2. Tamamlayıcı kaynaklar', lambda i, k: not k['tur'].startswith('ttk_'))
o.append("""
## 3. Erişim hakkında dürüst not

- **İ. H. Uzunçarşılı, *Osmanlı Tarihi* I (TTK):** ilgili bölümler (I 309-375) proje sahibinin sağladığı dijital nüshadan okundu. Nüsha yeniden dizildiği için sayfa numaraları **bölüm aralığı** olarak verildi; basılı nüsha görülmedi. Önceki turda başka çalışmalardan aktarılan tekil sayfa numaraları (ör. I 339, 362) ayrıca doğrulanmadı.
- **Belleten, Belgeler, Höyük:** tam metin açık; ilgili makaleler okundu.
- **Dönem kaynakları (kronikler, elçi raporları):** hiçbiri doğrudan okunmadı; yalnızca adı verilen modern çalışmaların aktarımıyla kullanıldı.
- **Kastritsis, *The Sons of Bayezid* (2007):** yalnızca kısmen / aktarım yoluyla.
- **Halil İnalcık, *Klasik Çağ*:** yalnızca "Fetret Dönemi ve Toparlanış" bölümü okundu.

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
open(os.path.join(D, 'KAYNAKLAR.md'), 'w', encoding='utf8').write('\n'.join(o).rstrip('\n') + '\n')
print('tamam', len(iht), len(dy))
