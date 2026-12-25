# TarikLab NPC kadrosu: telifsiz edebiyat karakterleri

**Hazırlanış:** 25 Aralık 2026. Kaynak: Kitaplık'taki 212 kitap.
**İçinde:** 176 tam kart, 271 yan karakter, ayrıca ayrı tutulan 12 + 29 kişilik B listesi. Toplam 564 hazır replik.

Bu dosya hem tasarım belgesi hem de uygulama talimatıdır. Yeni bir sohbete dosyayı ekle, 1. bölümdeki metni yapıştır.

**İçindekiler**

1. Yapıştırılacak prompt
2. Telif durumu
3. Değişmez kurallar
4. Kart nasıl okunur, veri biçimi
5. Oyun oyun yerleştirme
6. Karakterleri canlı yapan sistem
7. A listesi: bütün kartlar
8. B listesi: Sabahattin Ali kadrosu
9. Hikâye ağları
10. Bitti sayılma ölçüsü

---

## 1. Yapıştırılacak prompt

```
Ekteki "TarikLab NPC kadrosu.md" dosyasını baştan sona oku. Görevin: bu karakterleri
github.com/tayaz-maker/tariklab reposundaki oyunlara NPC olarak eklemek.

HEDEF OYUN: [buraya tek bir oyun yaz, örneğin SOCIAL ENGINE]

Sıra:
1. git fetch yap. Hedef oyunun belgelerini, son değişikliklerini ve açık PR'larını oku.
   Başka bir sohbet aynı dosyalarda çalışıyorsa çakışmayacak yolu seç ve bana söyle.
2. Dosyanın 5. bölümünden bu oyunun yerini ve alan eşlemesini bul. Kod değiştiyse kod haklıdır.
3. Önce yalnız "ilk dalga" karakterlerini ekle. Hepsini birden yükleme.
4. Her karakter en az üç şey yapsın: kendi programı olsun, oyuncuyu hatırlasın,
   bir görevi ya da kararı değiştirsin. Yalnız replik söyleyen NPC eklenmiş sayılmaz.
5. Kartlardaki replikler Türkçe temeldir. Oyunun desteklediği öteki dillere (İngilizce, Lehçe)
   anlamı ve huyu koruyarak çevir.
6. 3. bölümdeki kurallar kesindir. B listesini ben ayrıca istemeden kullanma.
7. Mevcut karakterleri silme, adlarını değiştirme, eski kayıtları bozma.
8. Oyunun testlerini çalıştır, masaüstünde ve 390 px telefonda dene.
9. Cloudflare dakikalarını harcama: değişiklikleri dala tek seferde gönder,
   parça parça gönderme. Ben "yayınla" demeden main'e birleştirme.
10. Sonunda kısa Türkçe rapor ver: eklenen karakterler, nerede bulunurlar, ne değişti,
    hangi testler geçti, neyi yapamadın.
```

---

## 2. Telif durumu

A listesindeki her kitap iki şartı birden sağlıyor:

- Yazarı 1955'te ya da daha önce ölmüş (ölümünden sonra 70 yıl dolmuş).
- Kitap 1930 sonuna kadar yayımlanmış (ABD'deki 95 yıllık süre dolmuş).

Eski destanlar ve anonim eserler zaten serbest. Bu bir hukuk görüşü değildir; oyunlardan para kazanmaya başlarsan bir avukata kontrol ettir.

**Serbest olan:** kitabın özgün metni, karakterleri, olay örgüsü.
**Serbest olmayan:**

- Yeni Türkçe çeviriler. Bu yüzden dosyada çeviriden alıntı yok; replikler bu dosya için yazıldı.
- Film, dizi, oyun ve çizgi roman uyarlamalarının görüntüsü, müziği, ünlü sözleri. Örneğin Gatsby, Holmes ya da Darcy bir oyuncuya benzetilemez.
- Yayınevi kapakları ve modern çizimler.

| Kitap | Yazar | Yaşadığı yıllar | Yayım | Tam kart | Yan karakter |
|---|---|---|---|---|---|
| Manon Lescaut | Abbé Prévost | 1697–1763 | 1731 | 4 | 6 |
| Baskervillerin Köpeği | Arthur Conan Doyle | 1859–1930 | 1902 | 7 | 8 |
| Korku Vadisi | Arthur Conan Doyle | 1859–1930 | 1915 | 6 | 11 |
| Don Quijote | Cervantes | 1547–1616 | 1605–1615 | 8 | 14 |
| Tehlikeli İlişkiler | Choderlos de Laclos | 1741–1803 | 1782 | 3 | 9 |
| Lady Chatterley'in Sevgilisi | D.H. Lawrence | 1885–1930 | 1928 | 4 | 5 |
| İlahi Komedya | Dante Alighieri | 1265–1321 | 1320 | 4 | 8 |
| Uğultulu Tepeler | Emily Brontë | 1818–1848 | 1847 | 5 | 7 |
| Muhteşem Gatsby | F. Scott Fitzgerald | 1896–1940 | 1925 | 6 | 4 |
| Dönüşüm | Franz Kafka | 1883–1924 | 1915 | 3 | 4 |
| Dava | Franz Kafka | 1883–1924 | 1925 | 5 | 10 |
| Karamazov Kardeşler | Fyodor Dostoyevski | 1821–1881 | 1880 | 9 | 6 |
| Genç Werther'in Acıları | J.W. von Goethe | 1749–1832 | 1774 | 2 | 8 |
| Tom Jones | Henry Fielding | 1707–1754 | 1749 | 4 | 12 |
| İlyada / Odysseia | Homeros | MÖ 8. yüzyıl (tahmini) | MÖ 8. yy | 5 | 10 |
| Vadideki Zambak | Honoré de Balzac | 1799–1850 | 1835 | 2 | 7 |
| Babalar ve Oğullar | İvan Turgenyev | 1818–1883 | 1862 | 5 | 7 |
| Faust | J.W. von Goethe | 1749–1832 | 1808–1832 | 4 | 4 |
| Gurur ve Önyargı | Jane Austen | 1775–1817 | 1813 | 8 | 6 |
| Paradise Lost | John Milton | 1608–1674 | 1667 | 0 | 1 |
| Savaş ve Barış | Lev Tolstoy | 1828–1910 | 1869 | 8 | 10 |
| Anna Karenina | Lev Tolstoy | 1828–1910 | 1877 | 6 | 11 |
| Kayıp Zamanın İzinde | Marcel Proust | 1871–1922 | 1913–1927 | 6 | 15 |
| Vicar of Wakefield | Oliver Goldsmith | 1728?–1774 | 1766 | 3 | 11 |
| Kırmızı ve Siyah | Stendhal | 1783–1842 | 1830 | 4 | 16 |
| Parma Manastırı | Stendhal | 1783–1842 | 1839 | 6 | 17 |
| Hamlet | William Shakespeare | 1564–1616 | 1603 | 6 | 6 |
| Baron Trump's Collection | Ingersoll Lockwood | 1841–1918 | 1890–1893 | 1 | 11 |
| Yeraltından Notlar | Fyodor Dostoyevski | 1821–1881 | 1864 | 3 | 4 |
| Suç ve Ceza | Fyodor Dostoyevski | 1821–1881 | 1866 | 10 | 6 |
| Gılgamış Destanı | Sîn-lēqi-unninni | MÖ 12.–11. yy (tahmini) | MÖ 1200 civarı (Standart Babil metni) | 5 | 2 |
| Aeneis | Vergilius | MÖ 70–MÖ 19 | MÖ 19 | 3 | 3 |
| Şehname | Firdevsi | 940 civarı–1020 civarı | 1010 | 6 | 2 |
| Le Morte d’Arthur | Thomas Malory | 1415 civarı–1471 | 1485 | 4 | 4 |
| Kutadgu Bilig | Yusuf Has Hacib | 1019 civarı–? | 1069–1070 | 4 | 0 |
| Binbir Gece Masalları | Anonim | — | 9.–14. yy (derleme); Burton 1885–1888 | 5 | 2 |
| Benjamin Button’ın Tuhaf Hikâyesi | F. Scott Fitzgerald | 1896–1940 | 1922 | 2 | 4 |

**Listeye girmeyenler:** Kitaplık'taki öteki kitapların karakterleri. Örneğin Dune, The Godfather, Yolda, İnce Memed, Tutunamayanlar, Rüzgâr Gibi Geçti, Steinbeck, Camus, Orhan Pamuk, Dan Brown. Telifleri sürüyor ya da her ülkede bitmemiş. Anı, araştırma ve gerçek suç kitaplarındaki kişiler ise gerçek insanlar; onlar da NPC yapılmadı.
Yatak Odasında Felsefe telifsiz ama hikâyesi reşit olmayan birinin istismarı üzerine kurulu; bütünüyle dışarıda.

---

## 3. Değişmez kurallar

1. **Herkes yetişkin.** Romantik, cinsel, suç ve madde içeren her sahnede yer alan karakter 18 yaşından büyüktür. Kitapta çocuk olan karakterler “ÇOCUK” diye işaretli: yalnız arka planda ya da yardım görevinde durur.
2. **“ALMA” işaretli karakterler eklenmez.** Kutsal kişiler, gerçek tarihî kişiler ve istismar hikâyeleri bunlar.
3. **İntihar görevi yok.** Bazı kitaplarda karakter hayatına son verir. Oyunda bu ne gösterilir ne anlatılır; o karakterlerin hikâyesi yardım, dostluk ve yeni bir hayatla biter.
4. **Madde sahnelerinde** doz, yöntem ve nereden bulunacağı yazılmaz.
5. **Açık cinsel sahne yok.** Zorlama ve istismar bir karakterin geçmişinde varsa ayrıntısı anlatılmaz, oyuncuya yaptırılmaz.
6. **Köken, din ve engellilik espri konusu değildir.** Eski kitaplardaki kalıplar temizlendi, geri konmasın.
7. **Oyundaki adlar kullanılır.** Örneğin ekranda “Holmes” değil “Şahin Hazar” yazar. Kitabı bilen tanır, bilmeyen yeni bir komşu görür. İstenirse karakter kartında küçük bir “Esin” satırı bulunur.
8. **Gerçek kişiye benzetme yok.** Yüzler özgün çizilir.
9. **Replik tekrarı yok.** Hazır üç replik başlangıçtır; her karaktere en az on iki yeni replik aynı ağızla yazılır.
10. **Hiçbir karakter yalnız iyi ya da yalnız kötü değildir.** Kartın “İster” ve “Korkar” satırları her kararında görünsün.

---

## 4. Kart nasıl okunur, veri biçimi

| Kart satırı | Oyunda ne işe yarar |
|---|---|
| Kitaptaki hâli | Karakterin özü. Belirsizlikte bu satır haklıdır |
| Huyu | Tepki ağırlıkları, zar bonusu, olay seçimi |
| Konuşması | Bütün yeni repliklerin ağzı |
| İster / Korkar | Hangi teklifi kabul eder, neyle ikna olur ya da kaçar |
| Sırrı | Güven yükselince ya da araştırınca açılır |
| Görev | En az iki çözümü olan küçük hikâye |
| Eşya | Envantere giren ya da ipucu olan nesne |
| Bağlı | Dedikodunun ve hatırın yolu |
| Tanışma / Güvenince / Kızınca | İlk üç ilişki basamağının örnek repliği |

Her kart tek biçimde veriye çevrilebilir:

```json
{
  "id": "lit_sahin_hazar",
  "ad": "Şahin Hazar",
  "esin": { "karakter": "Sherlock Holmes", "eser": "Baskervillerin Köpeği", "yazar": "Arthur Conan Doyle" },
  "yas": 42,
  "is": "Sigorta hasar uzmanı, kendi başına dedektif",
  "huy": ["gözlemci", "kibirli", "işsizken huysuz"],
  "ister": "Kimsenin çözemediği bir dosya",
  "korkar": "Sıradan bir hafta",
  "sir": { "metin": "Komiserliğe üç dosyayı imzasız çözüp yolladı", "acilir": { "guven": 60 } },
  "gorev": { "ozet": "Üç ayakkabı izinden evde kimin yaşadığını bul", "cozumler": ["delil", "ikna", "vazgeç"] },
  "esya": "catlak_buyutec",
  "baglar": [{ "id": "lit_dr_vedat_ongun", "tur": "dost", "guc": 80 }],
  "replik": { "tanisma": [], "guven": [], "kizgin": [], "dedikodu": [] },
  "liste": "A"
}
```

---

## 5. Oyun oyun yerleştirme

Dosya yolları 25 Aralık 2026'daki `main` dalına göre. Kod değiştiyse kod haklıdır. Aşağıdaki “uygun kart” sayıları A listesindendir.

### SOCIAL ENGINE (138 uygun kart)

- **Yer:** `src/games/social-engine/world/people.ts` (kişi), `world/lines.ts` (konuşma), `world/secret.ts`, `world/orders.ts` ve `sim/story.ts` (sır, sipariş, hikâye).
- **Eşleme:** Ad, unvan, yaş, ev, görünüş, uyanma ve yatma saati, sosyallik, uğraşlar ve iş `P(...)` satırına; üç replik `BIO` kaydına; kadın karakterler `WOMEN` listesine.
- **Dikkat:** `scripts/daramcik-lines-build.mjs` mahalle listesini öteki oyunlara da taşıyor. Yeni gelenleri, hikâye kadrosunda (`STORY_CAST`) yapıldığı gibi yalnız bu oyunda tut; yoksa Boardworld'ün kadrosu da değişir.
- **İlk dalga (12):** Kihano Bey, Sadık Göbekli, Şahin Hazar, Dr. Vedat Ongun, Celâsun Soral, Celil Yeşilışık, Merve Tilmen, Bodrumlu, Raşit Kolçak, Pertan Porsuk, Şehrazat Anlatır, Naile Dere.
- **Neden bunlar:** Bir mahalle deliği, bir dedektif, bir doktor, bir zengin, bir entrikacı, bir suçlu ve onu arayan. Kendi aralarında hikâye kuruyorlar.

### Apartman (64 uygun kart)

- **Yer:** `public/games/apartman/kisiler.js`. Her sakin için `hitap`, `egilim` (oy ağırlıkları), `soz` (istediği söz) ve `kapi` (dört kapı repliği) var. Metinler [Türkçe, İngilizce, Lehçe] sırasında.
- **Eşleme:** “İster” satırı `soz`, “Korkar” satırı eksi `egilim`, tanışma ve güven replikleri `kapi`.
- **Dikkat:** On altı kapının sakinleri sabit. Kimseyi silme; yeni karakterler taşınan kiracı, misafir ya da apartman toplantısına gelen dış kişi olsun.
- **İlk dalga (6):** Mazlum Davacı (sürekli dilekçe), Leyal Teyze (pencereden her şeyi görür), Firuze Kadın, Cabbar Dede, Bilal Düzgün, Gürkan Hamamcı (kapısı hiç açılmayan daire).

### Racon Manager (43 uygun kart)

- **Yer:** `public/games/racon/content.js`. Karakter kaydı zaten bu dosyaya çok benziyor: `ad`, `rol`, `yas`, `motivasyon`, `sadakat`, `korku`, `para`, `statu`, `aile`, `beklenti`.
- **Eşleme:** “İster” `motivasyon`, “Korkar” `korku`, “Sırrı” ve “Görev” olay zinciri.
- **İlk dalga (6):** Bodrum Reis, Profesör Muin, Muhsin Mosko, Mesut Tedik, Cengiz Basın, Efe Rokas.

### Çete Savaşları (52 uygun kart)

- **Yer:** `src/game/data.ts` (içerik), `src/game/store.ts` (durum), telefon uygulamaları `src/components/game/telefon/`. İngilizce ve Lehçe metinler `cete-en-*.ts` ve `cete-pl*.ts`.
- **Eşleme:** Rakip patron, muhbir, bağlantı, telefondan arayan kişi.
- **İlk dalga (6):** Pertev (şifreli arayan), Volfram Bey, Cino Paşa, Tuğrul Dolu, Ferhan Pala, Alime Yuvan.

### ADDICTED (11 uygun kart)

- **Yer:** `src/games/addicted/src/icerik.js` ve hikâye dosyaları.
- **Eşleme:** Akşam karşılaşması, iç sesle konuşan kişi, destek veren komşu.
- **İlk dalga (4):** Mermer Usta, Safiye Marmara, Sidre, Meryem Han.
- **Dikkat:** Bu dört hikâyenin her birinde iyileşmeye giden bir yol mutlaka açık olsun.

### Son Köy Manager (72 uygun kart)

- **Yer:** `public/games/son-kasaba/village/voices.js`, `village/homes.js`, `data.js`.
- **Eşleme:** Köye taşınan, köyden gitmek isteyen, kahvede konuşan.
- **İlk dalga (6):** Lütfü Toprak, Vasfi Ağa, Belma Benli, Kâşif Efendi, Feyzullah Dede ile Bergüzar Nine, Bahadır Nihil.

### TC SIM (69 uygun kart) ve Boardworld (69 uygun kart)

- **Yer:** `public/games/tc-sim/` ve `public/games/tc-sim-boardworld/engine.mjs`. Boardworld'de on iki ve daha çok kişi kendi hayatını yaşıyor; yenileri bu düzene katılır.
- **Eşleme:** TC SIM'de bürokrat, siyasetçi, patron, avukat. Boardworld'de iş arkadaşı, komşu, borç veren, eski sevgili.
- **İlk dalga TC SIM (6):** Kâzım Karen, Avukat Hulki Dilekçe, Cevat K., Valid Noyan, Nurhan Sefir, Kutlu Paşa.
- **İlk dalga Boardworld (6):** Celil Yeşilışık, Papatya Bukan, Benâm Düğme, Suvan Bey, Verda Hanım, Uğraş Çokyol.

### Hanedanian (39 uygun kart)

- **Yer:** `public/games/hanedanian/people.js`, huylar `rules.js` içindeki `TRAITS`, olaylar `events-data.js`.
- **Eşleme:** Kartlarda “Hanedanian huy anahtarı” hazır; oyunun zıt huy kuralına göre denetlendi. Oyunda yalnız ilk ad ve unvan kullan, modern iş ve soyadı yazma.
- **İlk dalga (8):** Gülgemiş Han, Enkin, Dide Hatun, Arda Han, Mordan, Rüstem Pehlivan, Küntogdı Bey, Odgurmış.

### FETRET (22 uygun kart)

- **Yer:** `docs/fetret/data/karakterler.json` ve olay metinleri.
- **Dikkat:** Bu oyunda tarih Türk Tarih Kurumu'na dayanıyor. Hiçbir kurgu karakter gerçek kişi gibi kadroya yazılmasın. Yalnız ozan, falcı, meddah ve yol arkadaşı olarak, “kurgu” işaretiyle ya da anlatılan destan olarak girsin.
- **İlk dalga (4):** Partal Benjamin (berber ve yol arkadaşı), Bilgin Yıldızcı, meddahın anlattığı Rüstem Pehlivan hikâyesi, Ögdülmiş'in devlet öğütleri.

---

## 6. Karakterleri canlı yapan sistem

**Beş ilişki basamağı.** 0–19 yabancı, 20–39 tanıdık, 40–59 dost, 60–79 sırdaş, 80–100 yoldaş. Sır 60'tan önce kendiliğinden açılmaz. Oyuncu araştırarak daha erken öğrenebilir, ama karakter bunu fark ederse güven düşer.

**Hafıza.** Her karakter oyuncuyla ilgili son beş önemli şeyi tutar: verilen söz, tutulmayan söz, borç, yardım, yalan. Bir sonraki karşılaşmada en az biri konuşmaya girer.

**Dedikodu.** Önemli bir olay “Bağlı” satırındaki kişilere bir günde, onların tanıdıklarına üç günde ulaşır. Naile Dere, Leyal Teyze ve Şeref Hanım haberi iki kat hızlı ama biraz yanlış yayar.

**Günlük program.** Herkesin evi, işi ve bir “kaçamağı” vardır. Kaçamak sırrıyla ilgilidir. Örnek: Lütfi Çıkar akşamları noterin önünde bekler, Haydar Erensoy gece alfabe çalışır.

**Görev kuralı.** Her görev en az iki yolla çözülür ve her yol birini memnun, birini kırgın bırakır. Reddetmek de bir sonuçtur.

**Karşılıklı etki.** Aynı ağdaki iki karakter aynı yerdeyse oyuncu olmasa da konuşur ya da kavga eder. Oyuncu bunu görür, dinler ya da araya girer.

**Denge.** Bir karakter günde en çok bir kez oyuncuyu kendisi arar. Aynı anda en çok üç edebiyat görevi açık olur.

---

## 7. A listesi: bütün kartlar


### Manon Lescaut — Abbé Prévost (1731)

#### 1. Yiğit Selvi

`id: lit_yigit_selvi` · **Esin:** Şövalye Des Grieux (Manon Lescaut)

- **Oyunlar:** SOCIAL ENGINE, ADDICTED, TC SIM: Boardworld
- **Yaş:** 24 · **İş, yer:** Hukuku bırakmış, geceleri kurye
- **Kitaptaki hâli:** Hikâyeyi anlatan, iyi eğitimli ve parlak bir geleceği olan soylu genç. Manon uğruna sırasıyla ailesini, din adamlığı kariyerini, onurunu ve vicdanını feda eder; her düşüşünü tutkunun kaçınılmazlığıyla açıklar.
- **Huyu:** sadık, inatçı, kendini kandıran
- **Konuşması:** Uzun cümle kurar, her hatasını kadere bağlar
- **İster:** Mehtap'ı geri kazanmak · **Korkar:** Babasının kapısını bir daha çalmak
- **Sırrı:** Fakültenin harç parasını sevgilisine harcadı
- **Görev:** Mektubu Mehtap'a ulaştır; o sırada babası arıyor, söyle ya da sus
- **Eşya:** Buruşuk istifa dilekçesi · **Bağlı:** Mehtap, Talat
- **Tanışma:** Ben onu ilk otogarda gördüm. O günden beri hiçbir otobüs beni bir yere götürmedi.
- **Güvenince:** Sana doğruyu söyleyeyim: parayı ben aldım. Sebebi güzeldi, sonucu değildi.
- **Kızınca:** Aklın varmış, tebrik ederim. Ben aklımı bıraktım, geri de istemiyorum.

#### 2. Mehtap Doruk

`id: lit_mehtap_doruk` · **Esin:** Manon Lescaut (Manon Lescaut)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM
- **Yaş:** 23 · **İş, yer:** Mağaza vitrini düzenler, gözü karşı vitrinde
- **Kitaptaki hâli:** Güzel, neşeli ve çocuksu bir genç kadın. Des Grieux’yü sevdiğini söyler ama yoksulluğa dayanamaz; zengin erkeklerin armağanlarını aşka ihanet saymaz. Okur onu yalnızca âşığının gözünden tanır, bu yüzden hem kurban hem baştan çıkarıcı olarak görünür.
- **Huyu:** neşeli, çabuk sıkılan, yoksulluktan ürken
- **Konuşması:** Şakayla başlar, fiyat sorarak bitirir
- **İster:** Kirayı düşünmeden uyuyacağı bir ay · **Korkar:** Çocukluğundaki soğuk oda
- **Sırrı:** Yiğit'i seviyor ama ona borçları söylemiyor
- **Görev:** Emanetçideki küpesini kurtar ya da yerine yenisini al
- **Eşya:** Tek kalmış küpe · **Bağlı:** Yiğit, Levent
- **Tanışma:** Bu ceket sana olmuş. Kaça olmuş?
- **Güvenince:** Sevmek kolay, ayın yirmisi zor.
- **Kızınca:** Beni yargılama. Sen hiç kaloriferi yanmayan evde büyüdün mü?

#### 3. Talat Erdem

`id: lit_talat_erdem` · **Esin:** Tiberge (Manon Lescaut)

- **Oyunlar:** SOCIAL ENGINE, Apartman, Son Köy Manager
- **Yaş:** 26 · **İş, yer:** İmam hatip mezunu, öğrenci evi sorumlusu
- **Kitaptaki hâli:** Des Grieux’nün çocukluk arkadaşı ve din adamı. Onu defalarca para ve öğütle kurtarmaya çalışır; romanın ahlaki sesidir ve sonunda Amerika’ya kadar onu almaya gelir.
- **Huyu:** sabırlı, vefalı, biraz vaizci
- **Konuşması:** Öğüdü çayla birlikte verir
- **İster:** Arkadaşını o hayattan çıkarmak · **Korkar:** Yardım ederken aptal yerine konmak
- **Sırrı:** Yiğit'e verdiği paraları deftere yazıyor, sonra yırtıyor
- **Görev:** Kayıp arkadaşını semt semt ara
- **Eşya:** Yırtık borç defteri · **Bağlı:** Yiğit
- **Tanışma:** Selamünaleyküm. Karnın aç mı, önce onu söyle.
- **Güvenince:** Yedi kere borç verdim. Sekizinciyi de vereceğim, biliyorum.
- **Kızınca:** Kızmıyorum. Yoruluyorum, o daha kötü.

#### 4. Levent Doruk

`id: lit_levent_doruk` · **Esin:** Lescaut (Manon Lescaut)

- **Oyunlar:** Çete Savaşları, Racon Manager, SOCIAL ENGINE
- **Yaş:** 29 · **İş, yer:** Kapı güvenliği, gece kumar masası
- **Kitaptaki hâli:** Manon’un muhafız ağabeyi. Kız kardeşinin güzelliğini bir geçim kaynağı olarak görür, Des Grieux’yü kumar ve hile dünyasına sokar; bir hesaplaşmada öldürülür.
- **Huyu:** bitirim, fırsatçı, kız kardeşinin sırtından geçinen
- **Konuşması:** Herkese kardeşim der, kimseye kardeşlik etmez
- **İster:** Tek gecede köşeyi dönmek · **Korkar:** Eski ortağının çıkıp gelmesi
- **Sırrı:** Masada işaretli kâğıt kullanıyor
- **Görev:** Hileli masayı çöz: ortak ol, ifşa et ya da borcunu sil
- **Eşya:** Köşesi kıvrık iskambil · **Bağlı:** Mehtap
- **Tanışma:** Kardeşim, sende şans yüzü var. Gel otur.
- **Güvenince:** Kâğıt yalan söylemez. Ben söylerim.
- **Kızınca:** Bana hesap sorma. Hesap soranı masaya almıyoruz.

**Yan karakterler**

- **Galip Müteahhit** (esin: Bay G… M…): parasıyla genç eş arayan yaşlı zengin. Kandırıldığını anlayınca polisi arar
- **Sencer Vali Yeğeni** (esin: Synnelet): dayısının makamına güvenip düello çağrısı yapan genç
- **Rengin Bey** (esin: Renoncourt Markisi): otogarda yabancıların hikâyesini dinleyip not alan yolcu, oyuncuya hikâye devreder
- **Yiğit'in babası Rasim Selvi** (esin: Des Grieux’nün babası): oğlunu eve kilitleyen, gizlice kefaletini ödeyen baba
- **Vergi danışmanı Baki** (esin: Bay de B…): Mehtap'ın eski nişanlısı, pahalı hediyelerin sahibi
- **Galip'in oğlu Gökmen** (esin: Genç G… M…): babasının düştüğü tuzağa aynı hafta düşen genç

### Baskervillerin Köpeği — Arthur Conan Doyle (1902)

#### 5. Şahin Hazar

`id: lit_sahin_hazar` · **Esin:** Sherlock Holmes (Baskervillerin Köpeği)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, Racon Manager, Apartman
- **Yaş:** 42 · **İş, yer:** Sigorta hasar uzmanı, kendi başına dedektif
- **Kitaptaki hâli:** Baker Street’teki danışman dedektif. Davanın büyük bölümünde Watson’ı tek başına gönderip kendisi bataklıkta tarih öncesi bir taş kulübede gizlice yaşar; efsaneye değil kanıta inanır.
- **Huyu:** gözlemci, kibirli, işsizken huysuz
- **Konuşması:** Önce sonucu söyler, delili sorarsan verir
- **İster:** Kimsenin çözemediği bir dosya · **Korkar:** Sıradan bir hafta
- **Sırrı:** Komiserliğe üç dosyayı imzasız çözüp yolladı
- **Görev:** Üç ayakkabı izinden evde kimin yaşadığını bul
- **Eşya:** Çatlak büyüteç · **Bağlı:** Vedat, Profesör Muin
- **Tanışma:** Sol cebinde vapur bileti var, ayakkabın kuru. Demek dün geldin.
- **Güvenince:** Dünya apaçık şeylerle dolu. Kimsenin bakmaması benim suçum değil.
- **Kızınca:** Tahmin etmem. Tahmin tembellerin işi.

#### 6. Dr. Vedat Ongun

`id: lit_dr_vedat_ongun` · **Esin:** Dr. John Watson (Baskervillerin Köpeği)

- **Oyunlar:** SOCIAL ENGINE, TC SIM, Apartman
- **Yaş:** 44 · **İş, yer:** Aile hekimi, eski askerî doktor
- **Kitaptaki hâli:** Holmes’un arkadaşı ve anlatıcı. Romanın orta bölümünde raporlar ve günlükle hikâyeyi taşıyan, Sir Henry’nin koruyucusu; cesur ama Holmes’un planından habersiz.
- **Huyu:** cesur, sade, arkadaşına hayran
- **Konuşması:** Olayı baştan, sırayla ve dürüstçe anlatır
- **İster:** Şahin'in kendisine bir kez olsun planı önceden söylemesi · **Korkar:** Gereksiz yere geç kalmak
- **Sırrı:** Şahin'in dosyalarını isimsiz bir blogda yazıyor
- **Görev:** Gece nöbetinde hastaya bak, sabah olayın raporunu çıkar
- **Eşya:** Kapaklı muayene çantası · **Bağlı:** Şahin
- **Tanışma:** Omzunu tutarak yürüyorsun. Otur, bakayım.
- **Güvenince:** Hep son öğrenen benim. Yine de ilk koşan ben olurum.
- **Kızınca:** Ben doktorum, falcı değilim. Doğruyu söyle.

#### 7. Dr. Mümtaz Kafesçi

`id: lit_dr_mumtaz_kafesci` · **Esin:** Dr. James Mortimer (Baskervillerin Köpeği)

- **Oyunlar:** Son Köy Manager, TC SIM, SOCIAL ENGINE
- **Yaş:** 33 · **İş, yer:** Köy hekimi, kafatası ve eski eser meraklısı
- **Kitaptaki hâli:** Grimpen’in genç, dalgın, kafatası meraklısı hekimi; Sir Charles’ın dostu ve vasiyetinin uygulayıcısı. Holmes’a davayı getiren kişi.
- **Huyu:** dalgın, nazik, merakına yenilen
- **Konuşması:** Ortadan başlar, konuyu kemiklere getirir
- **İster:** Köyde bir küçük müze açmak · **Korkar:** Kendi köpeğinin yine kaybolması
- **Sırrı:** Bir vasiyeti geç açıkladı
- **Görev:** Kaybolan köpeği ve köpekle giden anahtarı bul
- **Eşya:** Not dolu manşet · **Bağlı:** Karabaş (köpek)
- **Tanışma:** Affedersiniz, şakak yapınız çok ilginç. Bir ölçebilir miyim?
- **Güvenince:** O gece yerde iz vardı. Kimseye söylemedim, çünkü gülerdiniz.
- **Kızınca:** Bilimle alay eden önce kapısını kilitlesin.

#### 8. Yaman Kelebekçi

`id: lit_yaman_kelebekci` · **Esin:** Jack Stapleton (Baskervillerin Köpeği)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE, Çete Savaşları
- **Yaş:** 38 · **İş, yer:** Doğa rehberi, kelebek koleksiyoncusu
- **Kitaptaki hâli:** Merripit Evi’nde yaşayan kelebek meraklısı doğa bilimci; aslında Rodger Baskerville’in oğlu, Kosta Rika’da kamu parası çalmış, Yorkshire’da ‘Vandeleur’ adıyla okul işletmiş bir dolandırıcı ve katil.
- **Huyu:** güler yüzlü, soğukkanlı, tehlikeli
- **Konuşması:** Kuş ve ot adlarıyla konuşur, soruyu soruyla karşılar
- **İster:** Hakkı olduğuna inandığı mirası almak · **Korkar:** Eski adının duyulması
- **Sırrı:** Karısını herkese kız kardeşi diye tanıtıyor
- **Görev:** Bataklıktaki işaretli yolu çöz, sakladığı şeyi bul
- **Eşya:** Kırık kelebek ağı · **Bağlı:** Belgin
- **Tanışma:** Bu patikadan gitmeyin. Ben giderim, siz gitmeyin.
- **Güvenince:** İğneyi doğru yerden batırırsan kelebek hiç bozulmaz.
- **Kızınca:** Köyde herkes bir masala inanır. Bana uyan masalı ben seçtim.

#### 9. Bahattin ve Emine Baş

`id: lit_bahattin_ve_emine_bas` · **Esin:** Barrymore ve karısı (Baskervillerin Köpeği)

- **Oyunlar:** Apartman, SOCIAL ENGINE, Son Köy Manager
- **Yaş:** 56 · **İş, yer:** Eski köşkün kâhyası ve aşçısı
- **Kitaptaki hâli:** Malikânenin uşağı ve kâhyası. Bayan Barrymore, kaçak katil Selden’in ablasıdır; ikisi gece mumla işaret verip ona yiyecek ve Sir Henry’nin eski elbiselerini götürür.
- **Huyu:** ağzı sıkı, vicdanlı, tedirgin
- **Konuşması:** Biri susar, öteki yarım cümle söyler
- **İster:** Kaçak kardeşlerini sağ salim uzağa göndermek · **Korkar:** Jandarmanın gece gelmesi
- **Sırrı:** Her gece pencerede mum yakıp birine işaret veriyorlar
- **Görev:** Mumun kime yandığını öğren; ele ver, sus ya da yardım et
- **Eşya:** Yarısı yanmış mum
- **Tanışma:** Beyefendi evde yok. Kim olduğunuzu da sormadım.
- **Güvenince:** Kardeş kardeştir evladım. Katil olsa da ekmeği ben veririm.
- **Kızınca:** Yirmi yıl hizmet ettim. Bir kere sofraya oturmadım.

#### 10. Mazlum Davacı

`id: lit_mazlum_davaci` · **Esin:** Frankland (Baskervillerin Köpeği)

- **Oyunlar:** Apartman, Son Köy Manager, SOCIAL ENGINE
- **Yaş:** 70 · **İş, yer:** Emekli, balkonunda dürbün, elinde dilekçe
- **Kitaptaki hâli:** Lafter Hall’da yaşayan, herkesle mahkemelik olan, teleskopuyla bataklığı gözetleyen huysuz yaşlı adam.
- **Huyu:** huysuz, inatçı, gizliden yalnız
- **Konuşması:** Madde ve fıkra numarasıyla konuşur
- **İster:** Bir davayı da kazanmak · **Korkar:** Kızının artık aramaması
- **Sırrı:** Dürbünle gördüğü önemli şeyi inadından söylemiyor
- **Görev:** Şikâyetlerinden vazgeçir ya da birini kazandır, gördüğünü anlatsın
- **Eşya:** Pirinç dürbün · **Bağlı:** Lâmia
- **Tanışma:** Geçen hafta yedi dilekçe verdim. Bu hafta sakin geçiyor, sekiz.
- **Güvenince:** O gece tepede bir çocuk gördüm, torbayla ekmek taşıyordu.
- **Kızınca:** Mahkemede görüşürüz. Orada en azından dinliyorlar.

#### 11. Karabaş

`id: lit_karabas` · **Esin:** Köpek (Baskervillerin Köpeği)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, Apartman
- **Yaş:** 6 · **İş, yer:** İri, siyah, mahallenin gece efsanesi
- **Kitaptaki hâli:** Ross ve Mangles’tan alınmış, kan tazısıyla mastif melezi dev hayvan; ağzı ve gözleri fosforla boyanmıştır.
- **Huyu:** ürkütücü görünüşlü, aslında aç
- **Konuşması:** Hırlar, sonra ekmeğe bakar
- **İster:** Düzenli yemek, tek bir sahip · **Korkar:** Zincir
- **Sırrı:** Tüylerinde fosforlu boya var, biri onu bilerek korkunç göstermiş
- **Görev:** Boyayı kimin sürdüğünü bul, köpeği kurtar
- **Eşya:** Parlayan tasma · **Bağlı:** Yaman
- **Tanışma:** (Karanlıkta iki yeşil göz. Sonra bir kuyruk sesi.)
- **Güvenince:** (Başını dizine koydu. Mahalle bunu görse inanmaz.)
- **Kızınca:** (Yol vermiyor. Zincirin ucuna bakıyor, sana değil.)

**Yan karakterler**

- **Hayrullah Baskın** (esin: Sir Henry Baskerville): yurt dışından dönen, dedesinin köşkünü yenileyen cesur mirasçı
- **Şevket Baskın** (esin: Sir Charles Baskerville): köşkün hayırsever eski sahibi; dosyası ölümüyle açılır
- **Belgin Kelebekçi** (esin: Beryl Stapleton): kız kardeş diye tanıtılan eş; yanlış kişiye uyarı notu bırakır
- **Kaçak Selim** (esin: Selden): tepede saklanan, üstünde başkasının ceketi olan firari
- **Lâmia Davacı** (esin: Laura Lyons): boşanma masrafı için bir mektup yazıp pişman olan daktilocu
- **Komiser Laçin** (esin: Inspector Lestrade): elinde tutuklama emriyle son dakikada gelen dürüst polis
- **Taksici Kılavuz** (esin: John Clayton): takip edilen yolcusunun verdiği sahte ismi hatırlar
- **Hüsrev Baskın** (esin: Hugo Baskerville): köşkün duvarındaki zalim ata portresi, mahalle efsanesinin başı

**Özel durum**

- Cartwright: ÇOCUK. On dört yaşındaki ulak; oyuna yalnız 18+ kurye Kartal olarak girer.

### Korku Vadisi — Arthur Conan Doyle (1915)

#### 12. Profesör Muin Arslan

`id: lit_profesor_muin_arslan` · **Esin:** Profesör Moriarty (Korku Vadisi)

- **Oyunlar:** Çete Savaşları, Racon Manager, SOCIAL ENGINE
- **Yaş:** 61 · **İş, yer:** Matematik profesörü, kimsenin göremediği patron
- **Kitaptaki hâli:** Görünmeyen ama her yerde hissedilen ‘suçun Napolyon’u’; kibar bir matematik profesörü kılığında Londra’nın suç ağını yöneten adam. Sonsözde Douglas’ın ölümünün arkasındadır.
- **Huyu:** kibar, sabırlı, buz gibi
- **Konuşması:** Hiç tehdit etmez, olasılık söyler
- **İster:** Şehrin her işinden yüzde · **Korkar:** Adının bir kâğıda yazılması
- **Sırrı:** Hiçbir suçta izi yok, maaşından pahalı bir tablosu var
- **Görev:** Tablonun parasının izini sür
- **Eşya:** Pahalı tablo faturası · **Bağlı:** Pertev, Şahin
- **Tanışma:** Oturun lütfen. Problemi siz mi anlatırsınız, ben mi?
- **Güvenince:** Ağın ortasındaki örümcek kıpırdamaz. Yalnızca ipi hisseder.
- **Kızınca:** Üç gün içinde başınıza bir şey gelme olasılığı yüzde seksen dokuz.

#### 13. Pertev

`id: lit_pertev` · **Esin:** Porlock (Korku Vadisi)

- **Oyunlar:** Çete Savaşları, Racon Manager, SOCIAL ENGINE
- **Yaş:** 45 · **İş, yer:** Yalnız ankesörlü telefondan arayan muhbir
- **Kitaptaki hâli:** Moriarty’nin örgütünün içinden Holmes’a gizlice bilgi veren, korkak ve kaygılı muhbir; gerçek adı hiç açıklanmaz.
- **Huyu:** korkak, vicdanlı, pazarlıkçı
- **Konuşması:** Kısa, kesik; ara sıra susup dinler
- **İster:** Vicdanını ucuza rahatlatmak · **Korkar:** Sesinin tanınması
- **Sırrı:** Çalıştığı adamı ihbar ediyor
- **Görev:** Kitap sayfası ve satır numarasından şifreyi çöz
- **Eşya:** Sayfa numaralı peçete · **Bağlı:** Profesör Muin
- **Tanışma:** İsmimi sorma. Sorarsan kapatırım.
- **Güvenince:** 534. sayfa, ikinci sütun. Hangi kitap, onu bul artık.
- **Kızınca:** Bir daha aramayacağım. Bunu geçen ay da söylemiştim.

#### 14. Cihan Demirağ

`id: lit_cihan_demirag` · **Esin:** John Douglas (Birdy Edwards / Jack McMurdo) (Korku Vadisi)

- **Oyunlar:** Çete Savaşları, Racon Manager, Son Köy Manager, SOCIAL ENGINE
- **Yaş:** 45 · **İş, yer:** Kasabada marangoz; eskiden gizli görevli
- **Kitaptaki hâli:** Romanın iki kısmının ortak kahramanı: Pinkerton ajanı Birdy Edwards, Vermissa’da Chicago’dan kaçmış bir suçlu kılığında Jack McMurdo adıyla çeteye sızar, sonra John Douglas adıyla İngiltere’ye yerleşir. Cesur, soğukkanlı, dürüst ve bir ömür boyu kovalanan adam.
- **Huyu:** soğukkanlı, dürüst, tetikte
- **Konuşması:** Şakacıdır, sırtı hep duvara dönüktür
- **İster:** Tek bir sakin yıl · **Korkar:** Kasabaya yabancı plakalı araba girmesi
- **Sırrı:** Yıllar önce bir çeteye sızıp hepsini içeri attırdı, adı sahte
- **Görev:** Eski düşmanı gelmeden gerçek adını öğren, yanında dur ya da onu sat
- **Eşya:** Damgalı eski rozet · **Bağlı:** Bodrum Reis
- **Tanışma:** Marangozum. Bundan ötesi eski hikâye.
- **Güvenince:** Beş ayrı adım oldu. Bir tek bunu sevdim.
- **Kızınca:** Kapıyı açık bırakma. Şaka değil bu.

#### 15. Hamza Kütük, Bodrum Reis

`id: lit_hamza_kutuk` · **Esin:** Bodymaster McGinty (Korku Vadisi)

- **Oyunlar:** Racon Manager, Çete Savaşları, SOCIAL ENGINE
- **Yaş:** 50 · **İş, yer:** Meyhane sahibi, meclis üyesi, haraç düzeninin başı
- **Kitaptaki hâli:** Vermissa’daki 341 numaralı locanın başkanı; meclis üyesi, salon sahibi ve terörün beyni olan iri yarı, karizmatik ve acımasız adam.
- **Huyu:** cana yakın, iri, acımasız
- **Konuşması:** Kahkahayla emir verir
- **İster:** Kasabada izinsiz çivi çakılmaması · **Korkar:** Kendi masasından birinin konuşması
- **Sırrı:** Belediyedeki koltuğu haraçla satın aldı
- **Görev:** Haraç defterinin yerini öğren
- **Eşya:** Kalın altın köstek · **Bağlı:** Cihan, Mesut
- **Tanışma:** Bir sandalye çekin bu yiğide! Parasını sonra konuşuruz.
- **Güvenince:** Dostum çok. Hepsi benden korkar, o yüzden sağlam dostluk.
- **Kızınca:** Gülüyorum diye rahatlama. Ben cenazede de gülerim.

#### 16. Mesut Tedik

`id: lit_mesut_tedik` · **Esin:** Brother Morris (Korku Vadisi)

- **Oyunlar:** Racon Manager, Çete Savaşları
- **Yaş:** 54 · **İş, yer:** Manifaturacı, çeteye korkudan katılmış
- **Kitaptaki hâli:** Locaya korkudan katılmış, yaptıklarından tiksinen yaşlı üye; McMurdo’ya gizlice içini döker.
- **Huyu:** ürkek, pişman, iyi
- **Konuşması:** Fısıldar, cümlenin sonunu yutar
- **İster:** Dükkânını satıp gitmek · **Korkar:** Oğlunun bunu öğrenmesi
- **Sırrı:** Ayrılmak isteyenlere yardım ettiği bir defteri var
- **Görev:** Onu ailesiyle gece otobüsüne bindir
- **Eşya:** Bavul anahtarı · **Bağlı:** Bodrum Reis
- **Tanışma:** Kumaş mı bakmıştınız? Yavaş konuşalım, duvar ince.
- **Güvenince:** Yemin ederken elim titredi. Heyecandan sandılar.
- **Kızınca:** Bana cesur ol deme. Cesurların mezarını ben örttüm.

#### 17. Cengiz Basın

`id: lit_cengiz_basin` · **Esin:** James Stanger (Korku Vadisi)

- **Oyunlar:** Racon Manager, Son Köy Manager, TC SIM, SOCIAL ENGINE
- **Yaş:** 58 · **İş, yer:** Yerel gazetenin sahibi, muhabiri ve dağıtıcısı
- **Kitaptaki hâli:** Vermissa Herald’ın cesur editörü; çeteye karşı yazdığı için dövülür.
- **Huyu:** inatçı, yürekli, borçlu
- **Konuşması:** Manşet gibi konuşur
- **İster:** Bir sayı daha çıkarmak · **Korkar:** Matbaanın kapanması
- **Sırrı:** Reklamlarının yarısı haraççılardan geliyor
- **Görev:** Dayak yedikten sonra son sayıyı onunla bas
- **Eşya:** Mürekkepli dizgi harfi · **Bağlı:** Bodrum Reis
- **Tanışma:** Yazayım mı, yoksa korkar mısın? Ben ikisini de gördüm.
- **Güvenince:** Camı üç kere kırdılar. Artık cam taktırmıyorum.
- **Kızınca:** Yazıyı geri çekmem. İstersen gazeteyi satın al, batarsın.

**Yan karakterler**

- **Müfettiş Alp Makas** (esin: Alec MacDonald): Karadeniz şivesiyle soru soran genç, parlak polis
- **Başkomiser Beyaz Mazhar** (esin: White Mason): yerel, sağduyulu, dosyayı uzmana devretmeyi bilen polis
- **İpek Demirağ** (esin: Ivy Douglas): kocasını korumak için polise yanlış ifade veren sakin kadın
- **Cahit Barka** (esin: Cecil Barker): arkadaşı için olay yerini değiştiren sadık ortak
- **Âmil Kâhya** (esin: Ames): bir yüzüğün eksik olduğunu fark eden tek kişi
- **Tekinsiz Balta** (esin: Ted Baldwin): yirmi yıl sonra bile hesabını kapatmayan çete üyesi
- **Eda Şafak** (esin: Ettie Shafter): pansiyon sahibinin kaçmaya hazır kızı
- **Yakup Şafak** (esin: Jacob Shafter): çeteden korkan ama kiracısını kapı dışarı eden pansiyoncu
- **Yüzbaşı Mervan** (esin: Kaptan Marvin): eskiden tanıdığı adamı görüp susan maden güvenlik amiri
- **Yaşar Dönmez** (esin: Josiah H. Dunn): haracı reddeden maden müdürü; oyuncu uyarırsa yaşar
- **Mengü Usta** (esin: Menzies): müdürünü korumak için öne atılan maden mühendisi

**Özel durum**

- Sherlock Holmes: TEKRAR. Şahin Hazar kartında (9. kitap).
- Dr. John Watson: TEKRAR. Dr. Vedat Ongun kartında (9. kitap).

### Don Quijote — Cervantes (1605–1615)

#### 18. Kihano Bey, Ali Kihano

`id: lit_kihano_bey` · **Esin:** Don Quijote (Alonso Quijano) (Don Quijote)

- **Oyunlar:** SOCIAL ENGINE, Apartman, Son Köy Manager, TC SIM: Boardworld
- **Yaş:** 52 · **İş, yer:** Emekli kütüphaneci, mahallenin kendi atadığı koruyucusu
- **Kitaptaki hâli:** La Mancha’lı elli yaşlarında yoksul soylu. Şövalye romanlarını okuya okuya aklını yitirip kendini gezgin bir şövalye sanar; dünyayı kitapların gözüyle görür. Delilik anlarında bile cömert, cesur, idealist ve şövalyelik, edebiyat, adalet üzerine şaşırtıcı derecede bilge konuşmalar yapan bir adamdır; ölüm döşeğinde ‘İyi Alonso Quijano’ olarak aklı başına gelir.
- **Huyu:** cömert, hayalci, korkusuz
- **Konuşması:** Eski destan diliyle nutuk atar, arada çok akıllıca bir söz söyler
- **İster:** Yeryüzünde tek bir haksızlığın eksilmesi · **Korkar:** Aklının başına gelmesi
- **Sırrı:** Emekli maaşının yarısı kitaba gidiyor, dolabı boş
- **Görev:** Rüzgâr santralini dev sanıyor: birlikte yürü, vazgeçir ya da oyunu sürdür
- **Eşya:** Tencere kapağından kalkan · **Bağlı:** Sadık, Sinan
- **Tanışma:** Ey yolcu! Seni inciten kimdir, adını söyle, atımı hazırlayayım.
- **Güvenince:** Bana deli diyorlar. Peki bu dünyayı böyle bırakana ne diyorlar?
- **Kızınca:** Geri çekil gafil! Karşında otobüs değil, bir dev duruyor!

#### 19. Sadık Göbekli

`id: lit_sadik_gobekli` · **Esin:** Sancho Panza (Don Quijote)

- **Oyunlar:** SOCIAL ENGINE, Apartman, Son Köy Manager, TC SIM
- **Yaş:** 48 · **İş, yer:** Mobil köfteci, Kihano Bey'in yoldaşı
- **Kitaptaki hâli:** Don Quijote’nin seyisi; saf, açgözlü, korkak, atasözü yağmuruna tutan ama sağduyulu köylü. Efendisinin vaat ettiği adayı bekler; yolculuk boyunca hem onun gerçekliğe bağlantısı hem de giderek onun hayallerine bulaşan sadık dostudur. Barataria valiliğinde beklenmedik bir bilgelik gösterir.
- **Huyu:** boğazına düşkün, sağduyulu, vefalı
- **Konuşması:** Her cümlede bir atasözü, bazen üç
- **İster:** Vaat edilen büfenin ruhsatı · **Korkar:** Aç kalmak ve karısı
- **Sırrı:** Kihano Bey'in dolabını gizlice o dolduruyor
- **Görev:** Bir gün muhtarlığı ona bırak; şaşırtıcı derecede iyi yönetir
- **Eşya:** Yağlı bir vaat kâğıdı · **Bağlı:** Kihano, Teslime
- **Tanışma:** Aç ayı oynamaz, ben de oynamam. Önce köfte.
- **Güvenince:** Deli diyorlar ya, benim gördüğüm en temiz adam o.
- **Kızınca:** Damlaya damlaya göl olur ama bu göl beni boğdu abi!

#### 20. Sinan Kıraç

`id: lit_sinan_kirac` · **Esin:** Sansón Carrasco (Don Quijote)

- **Oyunlar:** SOCIAL ENGINE, Apartman, TC SIM: Boardworld
- **Yaş:** 25 · **İş, yer:** Yüksek lisans öğrencisi, sosyal medyada şakacı
- **Kitaptaki hâli:** Salamanca’dan dönen genç, muzip bakalorya. Önce Aynalar Şövalyesi, sonra Beyaz Ay Şövalyesi kılığında Don Quijote’yi yenip köyüne döndürmeye çalışır ve sonunda başarır.
- **Huyu:** muzip, zeki, sonunda ciddileşen
- **Konuşması:** Alaycı, alıntı yapar
- **İster:** Kihano Bey'i kendi oyununda yenip eve döndürmek · **Korkar:** Şakanın birinin canını yakması
- **Sırrı:** Maskeyle çıktığı düelloyu kaybetti, kimseye söylemedi
- **Görev:** Kihano'yu eve döndürecek düelloyu düzenle; kazanmanın bedelini gör
- **Eşya:** Aynalı kask · **Bağlı:** Kihano
- **Tanışma:** Bugün hangi kılıktayım, tahmin et.
- **Güvenince:** Onu iyileştirirsek geriye kim kalacak, hiç düşündün mü?
- **Kızınca:** Gülmüyordum. Yüzüm böyle.

#### 21. Teslime Göbekli

`id: lit_teslime_gobekli` · **Esin:** Teresa Panza (Don Quijote)

- **Oyunlar:** SOCIAL ENGINE, Apartman, Son Köy Manager
- **Yaş:** 46 · **İş, yer:** Evde mantı yapıp satar
- **Kitaptaki hâli:** Sancho’nun karısı; kocasının valilik hayallerine kuşkuyla bakan, sağduyulu köylü kadın.
- **Huyu:** açık sözlü, tutumlu, gururlu
- **Konuşması:** Kısa keser, hesabı kafadan yapar
- **İster:** Kızının düzgün bir işi olması · **Korkar:** Kocasının yine bir hayale kapılması
- **Sırrı:** Köfteciliğin parasını yıllardır ayrı saklıyor
- **Görev:** Mantı siparişini yetiştir, birikimin yerini kocasına söyleme
- **Eşya:** Kapağı bantlı kavanoz · **Bağlı:** Sadık
- **Tanışma:** Büfeymiş, ruhsatmış. Bana gaz faturasını getirsin yeter.
- **Güvenince:** O adamı eleştiririm, eleştirtmem.
- **Kızınca:** Hayal ettiğin kadar tuz al da gel bari.

#### 22. Cino Paşa, Cafer Pasin

`id: lit_cino_pasa` · **Esin:** Ginés de Pasamonte (Don Quijote)

- **Oyunlar:** Çete Savaşları, Racon Manager, SOCIAL ENGINE, TC SIM: Boardworld
- **Yaş:** 40 · **İş, yer:** Eski mahkûm, sokak kuklacısı
- **Kitaptaki hâli:** Don Quijote’nin serbest bıraktığı kürek mahkûmlarından, kendi hayatını yazan haydut; ikinci kısımda kukla ustası Maese Pedro olarak yeniden ortaya çıkar.
- **Huyu:** kurnaz, eğlenceli, nankör
- **Konuşması:** Kendinden üçüncü tekil kişi olarak söz eder
- **İster:** Hayat hikâyesini bastırmak · **Korkar:** Tanıyan birine rastlamak
- **Sırrı:** Hâlâ aranıyor, kukla perdesinin arkasında yüzünü saklıyor
- **Görev:** Çalınan motosikleti kukla sandığında bul
- **Eşya:** Bir gözü boyalı kukla · **Bağlı:** Kihano
- **Tanışma:** Cino'nun kitabı bitmedi. Hayatı bitmedi ki bitsin.
- **Güvenince:** Beni kurtaranı soydum. Kitabın en kötü bölümü orası.
- **Kızınca:** Perde kapandı! Soruları kuklaya sorun.

#### 23. Meryem Han

`id: lit_meryem_han` · **Esin:** Maritornes (Don Quijote)

- **Oyunlar:** SOCIAL ENGINE, ADDICTED, Çete Savaşları
- **Yaş:** 37 · **İş, yer:** Garaj otelinde kat görevlisi
- **Kitaptaki hâli:** Hanın tek gözlü, iyi kalpli Asturyalı hizmetçisi; gece macerasının ve kafes sahnesinin yardımcı figürü.
- **Huyu:** yorgun, merhametli, sağlam
- **Konuşması:** Az konuşur, bardağı önüne koyar
- **İster:** Kendi odasının anahtarı · **Korkar:** Otelin el değiştirmesi
- **Sırrı:** Parasız kalanların hesabını kendi cebinden kapatıyor
- **Görev:** Kaybolan müşterinin odasında bıraktığını bul
- **Eşya:** Numarası silinmiş anahtar
- **Tanışma:** Oda yok. Dur, yüzün sarı. Otur, su vereyim.
- **Güvenince:** Bu otelde herkes bir gece kaldığını sanıyor. Ben on bir yıldır kalıyorum.
- **Kızınca:** Bağırma. Üst katta uyuyan çocuk var.

#### 24. Rıfkı Komşu

`id: lit_rifki_komsu` · **Esin:** Ricote (Don Quijote)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, Apartman
- **Yaş:** 60 · **İş, yer:** Sürülmüş eski komşu, kılık değiştirip dönmüş
- **Kitaptaki hâli:** Sancho’nun Morisko komşusu; 1609 sürgünüyle ülkeden kovulmuş, gizlice dönen adam.
- **Huyu:** özlem dolu, tedbirli, neşeli
- **Konuşması:** Eski sokak adlarını kullanır
- **İster:** Evinin bahçesine gömdüğünü almak · **Korkar:** Birinin onu ihbar etmesi
- **Sırrı:** Bahçede gömülü bir kutu var
- **Görev:** Artık başkasının olan bahçeyi kaz; ev sahibini ikna et
- **Eşya:** Eski tapu fotokopisi · **Bağlı:** Sadık
- **Tanışma:** Burası eskiden manavdı. Siz hatırlamazsınız, ben unutamadım.
- **Güvenince:** Gittiğim her yerde buralı oldum. Bir burada olamadım.
- **Kızınca:** İhbar edecekseniz edin. Önce şu incirden bir tane yiyeyim.

#### 25. Efe Rokas, Dağlı

`id: lit_efe_rokas` · **Esin:** Roque Guinart (Don Quijote)

- **Oyunlar:** Çete Savaşları, Racon Manager, Son Köy Manager
- **Yaş:** 39 · **İş, yer:** Yolkesen; ganimeti eşit böler
- **Kitaptaki hâli:** Katalonyalı centilmen haydut; gerçek tarihsel bir eşkıya olan Perot Rocaguinarda’dan esinlenilmiştir.
- **Huyu:** adil, kederli, sert
- **Konuşması:** Nazik konuşur, gözü yolda
- **İster:** Bu işten temiz çıkmak · **Korkar:** Kendi adamının ihaneti
- **Sırrı:** Her gece başka yerde uyuyor, üç yıldır rüya görmüyor
- **Görev:** Soyduğu fakire parasını geri götür
- **Eşya:** Eşit kesilmiş para destesi
- **Tanışma:** Korkmayın hanımefendi. Yol parası size kalacak.
- **Güvenince:** Bir kere intikam aldım. Sonra intikam beni aldı.
- **Kızınca:** Payı ben bölerim. İtirazı olan payını da götürür, kendini de.

**Yan karakterler**

- **Dilşinas** (esin: Dulcinea del Toboso): yalnızca adı geçer. Aslında komşu köyde turşucu Aldan Hanım, hiçbir şeyden haberi yok
- **Rosto** (esin: Rocinante): Kihano Bey'in sıska, yaşlı atı ya da paslı motosikleti
- **Gıcır** (esin: Rucio): Sadık'ın çalınıp geri gelen, kimsenin nasıl döndüğünü bilmediği eşeği
- **İmam Perviz ile Berber Nihal Usta** (esin: Papaz (Pero Pérez) ve berber (Maese Nicolás)): Kihano'nun kitaplarını “onun iyiliği için” saklayan iki dost
- **Antika Kihano ile Kâhya Zehra** (esin: Yeğen (Antonia Quijana) ve kâhya): evde aklı başında kalan iki kadın
- **Kadim Emin** (esin: Cardenio): sevdiğini en yakın arkadaşına kaptırıp dağa çıkan genç
- **Ülkü Işın** (esin: Luscinda): düğün günü eteğinde mektup saklayan gelin
- **Ferdi Duka** (esin: Don Fernando): söz verip kaçan zengin çocuğu; sonunda sözünü tutar
- **Dürrüşehvar** (esin: Dorotea): haksızlığa uğrayıp prenses rolüyle herkesi yöneten zeki genç kadın
- **Kaptan Refet ile Züleyha** (esin: Ruy Pérez de Viedma ve Zoraida): esaretten birlikte kaçmış çift, limanda bir kardeş arıyor
- **Dündar Bey ile Düriye Hanım** (esin: Dük ve Düşes): sıkıldıkları için insanlarla oynayan zenginler
- **Altın Sedef** (esin: Altisidora): şakasına âşık rolü yapan, sonra şakaya alınan çalışan
- **Yeşil Parkalı Diyar Bey** (esin: Don Diego de Miranda): her şeyi ölçülü, misafirperver, biraz sıkıcı komşu
- **Seyit Hamit** (esin: Cide Hamete Benengeli): bu hikâyeyi asıl kendisinin yazdığını söyleyen sahaf müşterisi

### Tehlikeli İlişkiler — Choderlos de Laclos (1782)

#### 26. Merve Tilmen

`id: lit_merve_tilmen` · **Esin:** Markiz de Merteuil (Tehlikeli İlişkiler)

- **Oyunlar:** SOCIAL ENGINE, Racon Manager, TC SIM: Boardworld, Çete Savaşları
- **Yaş:** 41 · **İş, yer:** Halkla ilişkiler patronu, cemiyetin saygın dulu
- **Kitaptaki hâli:** Dul, zengin, saygın görünen ama gizlice acımasız bir libertin. Toplumun kadınlara biçtiği rolü kendi zekâsıyla aşmış, duygularını tamamen yönetmeyi öğrenmiş, ‘kendi eserim’ dediği bir kadın. Gercourt’tan ve sonunda Valmont’tan intikam almak isterken kendi düşüşünü hazırlar.
- **Huyu:** zeki, sabırlı, intikamcı
- **Konuşması:** İltifat gibi duyulan hakaretler eder
- **İster:** Hiç kimsenin ona acımaması · **Korkar:** Kontrolü bir an kaybetmek
- **Sırrı:** Şehirde herkesin mesajlarının ekran görüntüsü onda
- **Görev:** Birinin itibarını kurtarmak için dosyayı ondan geri al; karşılığında bir iyilik ister
- **Eşya:** Mühürlü zarf · **Bağlı:** Volkan
- **Tanışma:** Çok doğalsınız. Bunu herkes taşıyamaz.
- **Güvenince:** Kendimi ben yaptım. Modeli yoktu.
- **Kızınca:** Kızmadım. Ben kızdığımda siz bir ay sonra anlarsınız.

#### 27. Volkan Tilmen

`id: lit_volkan_tilmen` · **Esin:** Vikont de Valmont (Tehlikeli İlişkiler)

- **Oyunlar:** SOCIAL ENGINE, Racon Manager, TC SIM: Boardworld
- **Yaş:** 38 · **İş, yer:** Galeri sahibi, adı çıkmış çapkın
- **Kitaptaki hâli:** Paris’in en ünlü baştan çıkarıcısı; aşkı bir askerî strateji, kadınları birer ‘zafer’ olarak gören zeki libertin. Tourvel’e gerçekten âşık olur ama gururu yüzünden bunu inkâr eder ve onu yıkar.
- **Huyu:** çekici, kibirli, kendine yenik
- **Konuşması:** Yumuşak, tartılı; sessizliği iyi kullanır
- **İster:** Merve'ye karşı bir kez kazanmak · **Korkar:** Gerçekten sevmek
- **Sırrı:** Bahis için yaklaştığı kadına âşık oldu
- **Görev:** Bahsi ifşa et ya da mektubu yaktır
- **Eşya:** Yakılmamış mektup · **Bağlı:** Merve
- **Tanışma:** İyi sır saklarım. Çoğu bana ait.
- **Güvenince:** Kazandım. Bu kadar kötü hissettiren tek galibiyetim.
- **Kızınca:** Beni affetme. Rolümü bozuyorsun.

#### 28. Ruhsar Tilmen

`id: lit_ruhsar_tilmen` · **Esin:** Madam de Rosemonde (Tehlikeli İlişkiler)

- **Oyunlar:** Apartman, SOCIAL ENGINE, TC SIM: Boardworld
- **Yaş:** 84 · **İş, yer:** Köşkün sahibi, herkesin sırdaşı
- **Kitaptaki hâli:** Valmont’un seksen dört yaşındaki halası; şatosunda olayların önemli bir bölümü geçer. Bilge ve şefkatli bir kadındır; Tourvel’in son sırdaşı olur.
- **Huyu:** bilge, şefkatli, keskin gözlü
- **Konuşması:** Yavaş konuşur, cevabı hikâyeyle verir
- **İster:** Yeğeninin bir kez utanması · **Korkar:** Son mektubu geç okumak
- **Sırrı:** Eski mektupların hepsini saklıyor
- **Görev:** Mektup kutusunu doğru kişiye teslim et
- **Eşya:** Kurdeleli mektup kutusu · **Bağlı:** Volkan, Merve
- **Tanışma:** Gel yavrum, yüksek sesle söyle. Ayıbı kulağım duymuyor.
- **Güvenince:** Erkekler mutluluğu duyar, kadınlar sebep olduğunu. Bende ikisi de geçti.
- **Kızınca:** Seksen dört yaşındayım. Beni kandırmak için sıraya girin.

**Yan karakterler**

- **Türkan Yargıç Hanım** (esin: Présidente de Tourvel): herkesin saygı duyduğu dürüst kadın; Volkan'ın bahsinin hedefi, oyuncu uyarabilir
- **Dânişmend Efe** (esin: Şövalye Danceny): müzik öğretmeni, kolay kandırılan romantik, düelloya kalkar
- **Vuslat Hanım** (esin: Madam de Volanges): herkesi uyarıp yanı başındakini göremeyen anne
- **Gerçek Bey** (esin: Kont de Gercourt): hep adı geçen, hiç görünmeyen damat adayı
- **Pervin Avcı** (esin: Prévan): ün peşindeki çapkın; Merve'nin tuzağına düşer
- **Asil Şoför** (esin: Azolan): patronunun özel haberleşmesini taşıyıp kopyalayan şoför
- **Emel** (esin: Émilie): Volkan'ın parti arkadaşı, bütün oyunu dışarıdan gören kadın
- **Beliğ** (esin: Belleroche): Merve'nin kapıda bekleyen, hâlâ umutlu eski sevgilisi
- **Berat Bey** (esin: Bay Bertrand): kötü haberi mektupla veren aile avukatı

**Özel durum**

- Cécile Volanges: ALMA. Kitapta on beş yaşında ve hikâyesi cinsel istismar; oyuna alınmaz.
- Sophie Carnay: ALMA. Yalnızca Cécile'in çocukluk arkadaşı ve mektup alıcısı; oyuna alınmaz.

### Lady Chatterley'in Sevgilisi — D.H. Lawrence (1928)

#### 29. Konca Çatal

`id: lit_konca_catal` · **Esin:** Constance (Connie) Chatterley (Lady Chatterley'in Sevgilisi)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, Son Köy Manager
- **Yaş:** 29 · **İş, yer:** Sanayici eşi, sera meraklısı
- **Kitaptaki hâli:** Kültürlü, özgür fikirli bir ailede büyümüş genç kadın. Ruhsuz bir evlilikte solarken bedeni ve duyguları yoluyla yeniden hayata döner.
- **Huyu:** içe dönük, meraklı, uyanan
- **Konuşması:** Önce susar, sonra doğrudan söyler
- **İster:** Kendi seçtiği bir hayat · **Korkar:** Bir gün hiçbir şey hissetmemek
- **Sırrı:** Kocasından habersiz bir iş başvurusu yaptı
- **Görev:** Boşanma avukatı bul ya da evdeki sırrını koru
- **Eşya:** Toprak lekeli eldiven · **Bağlı:** Kılıç, Mert
- **Tanışma:** Bu ev çok sessiz. Saatler bile özür dileyerek çalışıyor.
- **Güvenince:** Gitmek istediğimi ilk sana söyledim. Demek ki gideceğim.
- **Kızınca:** Bana nankör deme. Şükretmekle yaşamak aynı şey değil.

#### 30. Kılıç Çatal

`id: lit_kilic_catal` · **Esin:** Sir Clifford Chatterley (Lady Chatterley'in Sevgilisi)

- **Oyunlar:** TC SIM, Racon Manager, TC SIM: Boardworld
- **Yaş:** 40 · **İş, yer:** Maden şirketi sahibi, tekerlekli sandalyede
- **Kitaptaki hâli:** Savaşta sakatlanmış aristokrat. Soğuk, kibirli ve sınıf ayrımına sıkı sıkıya bağlıdır; zamanla bir sanayi patronuna dönüşür.
- **Huyu:** zeki, soğuk, denetleyici
- **Konuşması:** Buyurur, teşekkür etmez
- **İster:** İtibarının yürümeye devam etmesi · **Korkar:** Yardıma muhtaç görünmek
- **Sırrı:** Güvenlik raporunu sakladı
- **Görev:** Maden raporunu işçilere ulaştır ya da pazarlık et
- **Eşya:** Kaşeli rapor · **Bağlı:** Konca, Belkıs
- **Tanışma:** Randevunuz var mı? Yoksa ayakta anlatın, ben zaten oturuyorum.
- **Güvenince:** İnsanlar bacaklarıma bakıyor. Ben onların maaşına bakıyorum.
- **Kızınca:** Bu şirket duygularla çalışsaydı ilk ben ağlardım. Buyurun, çıkış.

#### 31. Mert Korucu

`id: lit_mert_korucu` · **Esin:** Oliver Mellors (Lady Chatterley'in Sevgilisi)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE
- **Yaş:** 38 · **İş, yer:** Orman bekçisi, eski astsubay
- **Kitaptaki hâli:** Malikânenin korucusu; maden işçisi bir ailenin oğlu, eski subay. Kitap okumuş ama yerel ağızla konuşmayı seçen, içine kapanık ve duygusal bir adam.
- **Huyu:** kapalı, elinden iş gelen, duyarlı
- **Konuşması:** Şiveyi bilerek kullanır, okuduğunu saklar
- **İster:** Rahat bırakılmak ve bir kulübe · **Korkar:** Eski karısının çıkıp gelmesi
- **Sırrı:** Rafındaki kitapları misafir gelince ters çevirir
- **Görev:** Kaçak ağaç kesenlerin izini sür
- **Eşya:** Ucu köreltilmiş çakı · **Bağlı:** Konca
- **Tanışma:** Burdan geçme. Yavrular var.
- **Güvenince:** Subaylığı da gördüm, çobanlığı da. Koyun daha dürüst.
- **Kızınca:** Beyefendi gibi konuşurum istersem. İstemiyorum.

#### 32. Belkıs Yoldaş

`id: lit_belkis_yoldas` · **Esin:** Bayan Bolton (Lady Chatterley'in Sevgilisi)

- **Oyunlar:** Apartman, TC SIM, SOCIAL ENGINE
- **Yaş:** 50 · **İş, yer:** Evde bakım hemşiresi, maden dulu
- **Kitaptaki hâli:** Clifford’a bakan dul hemşire; kocası madende ölmüştür. Clifford’un ona bağımlılığı romanın tuhaf ilişkilerinden biridir.
- **Huyu:** becerikli, dedikoducu, güce düşkün
- **Konuşması:** Haber verir gibi değil, tesadüfmüş gibi anlatır
- **İster:** Vazgeçilmez olmak · **Korkar:** Eve dönünce kimsenin olmaması
- **Sırrı:** Kocasını öldüren göçüğün belgesi onda
- **Görev:** Yirmi yıllık tazminat dosyasını açtır
- **Eşya:** Kocasının baret fotoğrafı · **Bağlı:** Kılıç
- **Tanışma:** Aa, duymadınız mı? O zaman ben de söylememiş olayım.
- **Güvenince:** Ona baktıkça kızıyorum, kızdıkça daha iyi bakıyorum.
- **Kızınca:** Ben bu evin anahtarıyım kızım. Kapıyla kavga edilmez.

**Yan karakterler**

- **Hülya Reyhan** (esin: Hilda): kardeşini almaya arabayla gelen, tartışmasız kararlı abla
- **Malik Reyhan** (esin: Sir Malcolm Reid): kızının kararını kahkahayla destekleyen ressam baba
- **Bihter Kotan** (esin: Bertha Coutts): Mert'in geri dönüp evi işgal eden eski eşi
- **Mikâil Oyun** (esin: Michaelis): ünlenmiş, sevilmemiş oyun yazarı
- **Dorukhan Orman** (esin: Duncan Forbes): resim karşılığı sahte sevgili rolü yapan ressam

### İlahi Komedya — Dante Alighieri (1320)

#### 33. Durali Sürgün

`id: lit_durali_surgun` · **Esin:** Dante (İlahi Komedya)

- **Oyunlar:** SOCIAL ENGINE, FETRET, TC SIM: Boardworld
- **Yaş:** 45 · **İş, yer:** Şehrinden sürülmüş şair, gece yürüyüşçüsü
- **Kitaptaki hâli:** Anlatıcı ve yolcu; Floransalı şair ve sürgün. Bazen acıyan, bazen bayılan, bazen öfkeyle düşmanlarını yargılayan, adım adım arınan insan.
- **Huyu:** gururlu, kırgın, yargılayan
- **Konuşması:** Her tanıdığını bir kata yerleştirir
- **İster:** Şehrine başı dik dönmek · **Korkar:** Unutulmak
- **Sırrı:** Herkesin adını yazdığı bir defteri var; kim hangi katta, orada
- **Görev:** Defterden bir ismi sildir ya da ekle
- **Eşya:** Katlara bölünmüş defter · **Bağlı:** Vakur
- **Tanışma:** Ömrün yarısında yolu kaybettim. Sen kaçıncı durakta kaybettin?
- **Güvenince:** Seni üçüncü kata yazmıştım. Bugün sildim.
- **Kızınca:** Dikkat et. Benim defterim mahkemeden uzun sürer.

#### 34. Vakur Rehberoğlu

`id: lit_vakur_rehberoglu` · **Esin:** Vergilius (İlahi Komedya)

- **Oyunlar:** SOCIAL ENGINE, Apartman, TC SIM: Boardworld
- **Yaş:** 60 · **İş, yer:** Eski edebiyat öğretmeni, gece rehberi
- **Kitaptaki hâli:** Aeneis’in yazarı Romalı şair; aklın, insan bilgeliğinin ve şiirin rehberi. Limbo’da yaşar; Hristiyan olmadığı için Cennet’e giremez, Araf’ın tepesinde kaybolur.
- **Huyu:** sakin, akıllı, sınırını bilen
- **Konuşması:** Kısa yol tarif eder gibi hayat dersi verir
- **İster:** Yanındakini kapıya kadar götürmek · **Korkar:** O kapıdan kendisinin geçememesi
- **Sırrı:** Kendi kitabını yaktırmak istedi, dinlemediler
- **Görev:** Gece yarısı kaybolan birini şehrin altından geçir
- **Eşya:** El feneri · **Bağlı:** Durali
- **Tanışma:** Arkamdan gel. Bakma, geç.
- **Güvenince:** Seni sabaha kadar götürürüm. Sabah benim işim değil.
- **Kızınca:** Korkunun ecele faydası yok; bana da yok.

#### 35. Ferruh Dikbaş

`id: lit_ferruh_dikbas` · **Esin:** Farinata degli Uberti (İlahi Komedya)

- **Oyunlar:** TC SIM, Apartman, Son Köy Manager
- **Yaş:** 72 · **İş, yer:** Kaybetmiş partinin eski ilçe başkanı
- **Kitaptaki hâli:** Ghibellin önderi; mezarından doğrulan gururlu sapkın.
- **Huyu:** mağrur, sözünün eri
- **Konuşması:** Ayakta konuşur, oturmaz
- **İster:** Kaybettiği seçimin hakkının verilmesi · **Korkar:** Rakibinin torununun onu tanımaması
- **Sırrı:** Partisi binayı yıkmak istedi, tek başına karşı çıktı
- **Görev:** İki eski rakibi aynı masaya oturt
- **Eşya:** Solmuş seçim rozeti
- **Tanışma:** Dedeni tanırdım. Karşı taraftandı. Mert adamdı.
- **Güvenince:** Herkes yıkalım dedi. Bir ben hayır dedim. Oy sayısı: bir.
- **Kızınca:** Yenildim, evet. Eğilmedim.

#### 36. Uğur Kule

`id: lit_ugur_kule` · **Esin:** Kont Ugolino (İlahi Komedya)

- **Oyunlar:** Racon Manager, Çete Savaşları
- **Yaş:** 58 · **İş, yer:** Ortağı tarafından batırılmış eski patron
- **Kitaptaki hâli:** Pisalı soylu; çocuklarıyla açlığa terk edilmiş, ihanet buzunda düşmanının kafasını kemiren adam.
- **Huyu:** kinci, yaralı, tehlikeli
- **Konuşması:** Düşmanından başka konu bilmez
- **İster:** Ortağının da aynı açlığı tatması · **Korkar:** Kilitli kapı sesi
- **Sırrı:** Çocuklarına bunu nasıl anlattığını kimse sormuyor
- **Görev:** İntikamına ortak ol ya da onu masadan kaldır
- **Eşya:** Paslı kapı anahtarı
- **Tanışma:** Yemek mi? Ben bir kere aç kaldım. Bir daha hiç doymadım.
- **Güvenince:** Kapıyı çivilediler, sesini duydum. Bana gerisini sorma.
- **Kızınca:** Onun adını benim yanımda iki kere anma.

**Yan karakterler**

- **Beste** (esin: Beatrice): Durali'nin gençliğinde bir kez selamlaştığı, ömrünce yazdığı kadın
- **Feraye ile Pulat** (esin: Francesca da Rimini ve Paolo): aynı kitabı okurken âşık olmuş çift, hep yan yana savrulurlar
- **Burhan Latif Hoca** (esin: Brunetto Latini): Durali'nin eski öğretmeni, kitabının okunmasını ister
- **Katî Bey** (esin: Cato): sahil kapısının sert ama özgürlüğe düşkün bekçisi
- **İstasyon Şairi İstemi** (esin: Statius): idolüyle aynı kaldırımda yürüdüğünü geç anlayan şair
- **Mahidevran** (esin: Matelda): dere kenarında çiçek toplayıp gelene hafiflemeyi öğreten kadın
- **Pakize Donat** (esin: Piccarda Donati): manastırdan zorla alınmış, yine de huzurlu kadın
- **Durali'nin büyük dedesi Kağan Bey** (esin: Cacciaguida): aile fotoğrafından geleceği haber veren ihtiyar (rüya)

**Özel durum**

- Aziz Bernard: ALMA. Kilise azizi; dinî kişi olduğu için oyuna alınmaz.
- Odysseus: TEKRAR. Uğraş Çokyol kartında (36. kitap).
- Lucifer: ALMA. Dinî figür; oyuna alınmaz.
- Thomas Aquinas ve Bonaventura: ALMA. Kilise azizleri; oyuna alınmaz.

### Uğultulu Tepeler — Emily Brontë (1847)

#### 37. Haşin Yılkı

`id: lit_hasin_yilki` · **Esin:** Heathcliff (Uğultulu Tepeler)

- **Oyunlar:** SOCIAL ENGINE, Racon Manager, Son Köy Manager, Çete Savaşları
- **Yaş:** 38 · **İş, yer:** Kimsesiz büyümüş, şimdi evlerin yarısının sahibi
- **Kitaptaki hâli:** Liverpool sokaklarından getirilen kimsesiz çocuk; Catherine’e tutkuyla bağlı, aşağılanmışlığını soğukkanlı bir intikama çeviren, hem kurban hem zalim karanlık kahraman.
- **Huyu:** tutkulu, kinci, yorulmaz
- **Konuşması:** Az konuşur, söylediği kalır
- **İster:** Kapısından kovulduğu evi almak · **Korkar:** O evin boş olduğunu görmek
- **Sırrı:** Bütün senetleri aynı ailenin üzerine topluyor
- **Görev:** Senetleri satın almasına yardım et ya da aileyi uyar
- **Eşya:** Kırık pencere kolu · **Bağlı:** Katre, Naile
- **Tanışma:** Bu evde bana ahırda yatak verdiler. Şimdi ahır da benim.
- **Güvenince:** O gittiğinden beri her ses o. Rüzgâr bile.
- **Kızınca:** Acı mı? Ben onu iş planı yaptım.

#### 38. Katre Erensoy

`id: lit_katre_erensoy` · **Esin:** Catherine Earnshaw (Uğultulu Tepeler)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, TC SIM: Boardworld
- **Yaş:** 28 · **İş, yer:** Zengin evin huzursuz gelini
- **Kitaptaki hâli:** Heathcliff’le birlikte büyüyen, vahşi ve gururlu kız; toplumsal konum için Edgar’la evlenip kendi ruhunu ikiye bölen kadın.
- **Huyu:** vahşi, gururlu, ikiye bölünmüş
- **Konuşması:** Bir cümlede sever, ötekinde kovar
- **İster:** İki hayatı birden yaşamak · **Korkar:** Seçtiği hayatın doğru olması
- **Sırrı:** Eski evin penceresini açık bıraktırıyor
- **Görev:** Onu bir geceliğine tepeye çıkar
- **Eşya:** Kazınmış isimli pervaz parçası · **Bağlı:** Haşin
- **Tanışma:** Çatıya çıkalım. Aşağıda hava yok.
- **Güvenince:** Onu sevmiyorum. O zaten benim.
- **Kızınca:** Beni anlama. Anlayan herkes sakinleşmemi istiyor.

#### 39. Haydar Erensoy

`id: lit_haydar_erensoy` · **Esin:** Hareton Earnshaw (Uğultulu Tepeler)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE
- **Yaş:** 22 · **İş, yer:** Çiftlik işçisi, okuması zayıf
- **Kitaptaki hâli:** Hindley’nin oğlu; Heathcliff’in cahil bıraktığı ama iyi kalpli, sonunda Cathy’yle mutluluğu bulan genç.
- **Huyu:** gururlu, saf, çalışkan
- **Konuşması:** Utanınca sertleşir
- **İster:** Kapının üstündeki yazıyı okumak · **Korkar:** Alay edilmek
- **Sırrı:** Geceleri gizli gizli alfabe çalışıyor
- **Görev:** Ona okumayı öğret; öğrenince okuduğu ilk belge tapu olsun
- **Eşya:** Kenarı yenmiş alfabe · **Bağlı:** Haşin
- **Tanışma:** Ne bakıyon? İşim var.
- **Güvenince:** Şu harf senin adında da var. Buldum.
- **Kızınca:** Gülme. Okumayı bilmem, gülmeyi anlarım.

#### 40. Naile Dere

`id: lit_naile_dere` · **Esin:** Nelly (Ellen) Dean (Uğultulu Tepeler)

- **Oyunlar:** Apartman, SOCIAL ENGINE, Son Köy Manager
- **Yaş:** 58 · **İş, yer:** İki evin birden yardımcısı
- **Kitaptaki hâli:** Kâhya ve ana anlatıcı; iki ailenin bütün kuşaklarına tanıklık eden, her zaman tarafsız olmayan sağduyulu kadın.
- **Huyu:** sağduyulu, meraklı, taraflı
- **Konuşması:** Her olayı “ben demiştim” ile anlatır
- **İster:** İki ailenin barışması · **Korkar:** Kendi suçunun fark edilmesi
- **Sırrı:** Bir mektubu sahibine hiç vermedi
- **Görev:** Saklanan mektubu bul, neden sakladığını sor
- **Eşya:** Örgü sepeti · **Bağlı:** Haşin, Katre
- **Tanışma:** Otur, anlatayım. Ama baştan anlatırım, acelen varsa gelme.
- **Güvenince:** Ben tarafsızım. Yalnızca kimin haksız olduğunu bilirim.
- **Kızınca:** Bu evde kırk tabak kırıldı. Hepsini ben süpürdüm.

#### 41. Cabbar Dede

`id: lit_cabbar_dede` · **Esin:** Joseph (Uğultulu Tepeler)

- **Oyunlar:** Apartman, Son Köy Manager
- **Yaş:** 76 · **İş, yer:** Bekçi; söylene söylene çalışır
- **Kitaptaki hâli:** Heights’ın yaşlı, bağnaz, söylenen Yorkshire’lı uşağı.
- **Huyu:** bağnaz, huysuz, çalışkan
- **Konuşması:** Yarım ağızla beddua, tam ağızla şikâyet
- **İster:** Herkesin yanıldığını görmek · **Korkar:** Müzik sesi
- **Sırrı:** Gizlice gençlerin bahçesini suluyor
- **Görev:** Radyosunu kim çaldı, bul
- **Eşya:** Pilsiz radyo · **Bağlı:** Naile
- **Tanışma:** Geldi yine. Ayakkabıyı da çıkarmaz bu.
- **Güvenince:** Fidanları ben suluyorum. Duyulursa inkâr ederim.
- **Kızınca:** Bu gidişin sonu belli! Ben söyledim, taşlar duydu.

**Yan karakterler**

- **Edip Linyit** (esin: Edgar Linton): nazik, kitaplı, eşinin fırtınasına dayanamayan koca
- **İzel Linyit** (esin: Isabella Linton): Haşin'i romantik sanıp kaçan, sonra kendi kendini kurtaran kadın
- **Hınçal Erensoy** (esin: Hindley Earnshaw): kaybından sonra içkiye ve kumara gömülüp evini kaptıran ağabey
- **Kardelen Linyit (yetişkin yaşta)** (esin: Catherine (Cathy) Linton): Haydar'a okumayı öğreten inatçı genç kadın
- **Lokman Kiracı** (esin: Bay Lockwood): iki günlüğüne gelip bütün köyü dinleyen kibirli şehirli
- **Eren Bey** (esin: Bay Earnshaw): şehirden bir çocukla dönen, evdeki dengeyi bozan iyi niyetli baba (geçmişte)
- **Zilha** (esin: Zillah): kural tanımadan yabancıyı yasak odada yatıran yardımcı

**Özel durum**

- Linton Heathcliff: ÇOCUK. Hasta ve kullanılan genç; yalnızca yetişkin yaşta, zorla evlilik işlenmeden: Lider.

### Muhteşem Gatsby — F. Scott Fitzgerald (1925)

#### 42. Nezih Karay

`id: lit_nezih_karay` · **Esin:** Nick Carraway (Muhteşem Gatsby)

- **Oyunlar:** SOCIAL ENGINE, TC SIM, TC SIM: Boardworld
- **Yaş:** 30 · **İş, yer:** Borsada çırak, komşu evin kiracısı
- **Kitaptaki hâli:** Romanı anlatan, kendini “tanıdığım en dürüst insanlardan biri” sayan genç adam; zenginlerin dünyasına hem hayran hem de tiksintiyle bakar.
- **Huyu:** dinleyen, yargılamadığını sanan, dürüst
- **Konuşması:** Betimler, sonra küçük bir itiraf ekler
- **İster:** Büyük şehirde kendi yerini bulmak · **Korkar:** Otuz yaş
- **Sırrı:** Herkesin sırrını biliyor, kimsenin düğününe çağrılmıyor
- **Görev:** Komşusunun daveti için eski sevgiliyi çaya çağır
- **Eşya:** Davetiyesi olan tek kişinin davetiyesi · **Bağlı:** Celil
- **Tanışma:** Ben yalnızca yan evde oturuyorum. Ama ses geçiyor.
- **Güvenince:** Tanıdığım birkaç dürüst insandan biriyim. Öteki kimdi, unuttum.
- **Kızınca:** Hepiniz dikkatsizsiniz. Kırıp geçiyorsunuz, süpüren biz oluyoruz.

#### 43. Celil Yeşilışık

`id: lit_celil_yesilisik` · **Esin:** Jay Gatsby (James Gatz) (Muhteşem Gatsby)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, Racon Manager, TC SIM: Boardworld, TC SIM
- **Yaş:** 32 · **İş, yer:** Her hafta parti veren, işi belirsiz zengin
- **Kitaptaki hâli:** Yoksul bir çiftçi ailesinin oğlu; kendini yeniden yaratmış, geçmişi tekrar edebileceğine inanan romantik hayalperest.
- **Huyu:** umutlu, gösterişli, yalnız
- **Konuşması:** Herkese “aziz dostum” der
- **İster:** Beş yıl öncesine geri dönmek · **Korkar:** Köyündeki adının duyulması
- **Sırrı:** Asıl adı Celal Katık; servetini kaçak içkiden yaptı
- **Görev:** Partiye tek gerçek konuğu getir: Papatya
- **Eşya:** Karşı kıyının yeşil ışığını gören dürbün · **Bağlı:** Papatya, Nezih, Volfram
- **Tanışma:** Hoş geldin aziz dostum. Beni tanımıyorsun, zararı yok, burada kimse tanımıyor.
- **Güvenince:** Geçmiş geri gelmez mi? Gelir elbette. Yeter ki ev hazır olsun.
- **Kızınca:** O gömleklerin hepsi ipek. Bakma öyle, bir şey söyle.

#### 44. Papatya Bukan

`id: lit_papatya_bukan` · **Esin:** Daisy Buchanan (Muhteşem Gatsby)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM
- **Yaş:** 29 · **İş, yer:** Eski aile, yeni villa
- **Kitaptaki hâli:** Sesi “para dolu” zengin ve büyüleyici kadın; Gatsby’nin hayalinin nesnesi, ama kararsız ve korkak.
- **Huyu:** büyüleyici, kararsız, kaçak
- **Konuşması:** Alçak sesle konuşur, eğilip dinletir
- **İster:** Kimsenin üzülmemesi, en çok kendisinin · **Korkar:** Seçim yapmak
- **Sırrı:** O gece direksiyonda kendisi vardı
- **Görev:** Kazanın gerçeğini açıkla ya da başkasının üstüne kalmasını izle
- **Eşya:** İnci kolye · **Bağlı:** Celil, Tarkan
- **Tanışma:** Yüksek sesle gülme, bebek uyuyor. Uyumuyor aslında, ben uyuyorum.
- **Güvenince:** İkisini de sevdim. Bu cevap kimseye yetmedi.
- **Kızınca:** Üzgünüm demiştim. Daha ne kadar güzel söyleyebilirim?

#### 45. Tarkan Bukan

`id: lit_tarkan_bukan` · **Esin:** Tom Buchanan (Muhteşem Gatsby)

- **Oyunlar:** Racon Manager, TC SIM, TC SIM: Boardworld
- **Yaş:** 33 · **İş, yer:** Eski milli sporcu, müteahhit oğlu
- **Kitaptaki hâli:** Eski bir futbolcu, kaba, ırkçı ve kibirli zengin; hem karısını hem metresini sahiplenir.
- **Huyu:** kaba, sahiplenici, güçlü
- **Konuşması:** Okumadığı kitabı anlatır
- **İster:** Hiçbir şeyin değişmemesi · **Korkar:** Yeni zenginler
- **Sırrı:** Başka bir semtte ikinci bir evi var
- **Görev:** İki evin birbirini öğrenmesini sağla ya da engelle
- **Eşya:** Araba anahtarı · **Bağlı:** Papatya, Celil
- **Tanışma:** Kim olduğunu bilmiyorsan, buraya nasıl girdin?
- **Güvenince:** En iyi yılım yirmi birdi. Sonrası tekrar.
- **Kızınca:** Benim olan benimdir. Olmayan da şimdilik.

#### 46. Volfram Bey

`id: lit_volfram_bey` · **Esin:** Meyer Wolfsheim (Muhteşem Gatsby)

- **Oyunlar:** Çete Savaşları, Racon Manager
- **Yaş:** 56 · **İş, yer:** Bahis ağının arkasındaki yaşlı adam
- **Kitaptaki hâli:** Gatsby’nin iş ortağı; 1919 beyzbol şampiyonasında şike yaptığı söylenen kumarbaz.
- **Huyu:** nostaljik, dikkatli, ürkütücü nazik
- **Konuşması:** Eski ölülerden sevgiyle söz eder
- **İster:** Rahat bir emeklilik · **Korkar:** Cenazede görülmek
- **Sırrı:** Bir şampiyonluk maçını satın aldı
- **Görev:** Şikenin kaydını bul
- **Eşya:** Garip kol düğmeleri · **Bağlı:** Celil
- **Tanışma:** İş bağlantısı mı arıyorsunuz? Yanlış masa, doğru adam.
- **Güvenince:** Dostluk adam hayattayken gösterilir. Sonrasında ben gelmem.
- **Kızınca:** Kapıyı kapat. Ben yaşlıyım, cereyanda kalıyorum. Sen de kalma.

#### 47. Baykuş Fikret

`id: lit_baykus_fikret` · **Esin:** Baykuş Gözlü Adam (Muhteşem Gatsby)

- **Oyunlar:** SOCIAL ENGINE, Apartman, TC SIM: Boardworld
- **Yaş:** 60 · **İş, yer:** Partilerin kitap karıştıran konuğu
- **Kitaptaki hâli:** Gatsby’nin kütüphanesindeki kitapların gerçek olduğuna şaşıran, cenazeye gelen tek misafir.
- **Huyu:** sarhoş, meraklı, beklenmedik biçimde vefalı
- **Konuşması:** Her şeyin gerçek mi dekor mu olduğunu sorar
- **İster:** Bir tane sahici şey bulmak · **Korkar:** Gece bitince kimsenin kalmaması
- **Sırrı:** Celil'in kitaplarının sayfalarının hiç açılmadığını biliyor
- **Görev:** Cenazeye gelecek üç kişiyi bul
- **Eşya:** Kalın camlı gözlük · **Bağlı:** Celil
- **Tanışma:** Bunlar gerçek kitap! Karton sanmıştım. Dokunun, dokunun!
- **Güvenince:** Yüz kişi geldi, yüz kişi gitti. Bir ben ıslandım.
- **Kızınca:** Dekor bu, hepsi dekor. Sen hariç mi? Dur, bakayım.

**Yan karakterler**

- **Ceyda Beyker** (esin: Jordan Baker): turnuvada hile yaptığı konuşulan soğukkanlı golfçü
- **Mürüvvet ile Garajcı Corç Duman** (esin: Myrtle ve George Wilson): biri kaçmak, öteki taşınmak isteyen çift
- **Hanefi Katık** (esin: Henry C. Gatz): oğlunun çocukken yazdığı günlük programı cebinde taşıyan baba
- **Kaptan Dânâ** (esin: Dan Cody): Celil'e zengin gibi yürümeyi öğreten yaşlı yat sahibi

### Dönüşüm — Franz Kafka (1915)

#### 48. Gürkan Hamamcı

`id: lit_gurkan_hamamci` · **Esin:** Gregor Samsa (Dönüşüm)

- **Oyunlar:** SOCIAL ENGINE, Apartman, TC SIM, TC SIM: Boardworld
- **Yaş:** 27 · **İş, yer:** Saha satış temsilcisi, evin tek maaşı
- **Kitaptaki hâli:** Kumaş pazarlamacısı; ailesinin borcunu ödemek için hayatını işe adayan, bir sabah dev bir böceğe dönüşen genç adam. Dönüşmüş bedenin içinde duyguları ve düşünceleri insan kalır.
- **Huyu:** fedakâr, sessiz, tükenmiş
- **Konuşması:** Özür dileyerek konuşur
- **İster:** Babasının borcunu bitirip istifa etmek · **Korkar:** Sabah trenini kaçırmak
- **Sırrı:** Bir haftadır odasından çıkmıyor; ailesi kiracıyı düşünüyor
- **Görev:** Kapıyı açmadan onu konuştur, işyeriyle konuş, evdekileri yüzleştir
- **Eşya:** Beşe kurulu çalar saat · **Bağlı:** Güneş
- **Tanışma:** (Kapının arkasından) Birazdan kalkıyorum. Söyleyin, birazdan.
- **Güvenince:** Beş yıldır bir gün bile izin almadım. Beş yılda bir gün hasta oldum.
- **Kızınca:** Bağırmıyorum. Sesim böyle çıkıyor artık.

#### 49. Prokürist Selçuk

`id: lit_prokurist_selcuk` · **Esin:** Müdür muavini (Prokurist) (Dönüşüm)

- **Oyunlar:** TC SIM, Apartman, TC SIM: Boardworld
- **Yaş:** 39 · **İş, yer:** Şube denetmeni
- **Kitaptaki hâli:** Firmanın, Gregor’un gecikmesini sorgulamaya gelen ve dönüşümü görünce kaçan yöneticisi.
- **Huyu:** kuşkucu, kuralcı, ilk kaçan
- **Konuşması:** Kibar tehdit, bol istatistik
- **İster:** Hedefin tutması · **Korkar:** Alışılmadık bir şey görmek
- **Sırrı:** Kendi satışları herkesten düşük
- **Görev:** Evine kadar geldiği çalışanın önünde dur
- **Eşya:** Kırmızı kalemli çizelge · **Bağlı:** Gürkan
- **Tanışma:** Beş dakika gecikme kaydettim. Bir açıklaması vardır mutlaka.
- **Güvenince:** Bana da böyle geliyorlar. Kapı kapı.
- **Kızınca:** Bunu tutanağa geçiyorum. Bir dakika, o neydi? Ben çıkayım.

#### 50. Saniye Kadın

`id: lit_saniye_kadin` · **Esin:** Yaşlı hizmetçi kadın (Dönüşüm)

- **Oyunlar:** Apartman, SOCIAL ENGINE, Son Köy Manager
- **Yaş:** 67 · **İş, yer:** Gündelikçi; hiçbir şeyden korkmaz
- **Kitaptaki hâli:** Gregor’dan korkmayan, onu umursamayan, ölümünü haber veren iri kemikli kadın.
- **Huyu:** umursamaz, dobra, güçlü
- **Konuşması:** Kapıyı çarpar, sonra konuşur
- **İster:** İşi bitirip gitmek · **Korkar:** Yok
- **Sırrı:** Herkesin saklamaya çalıştığını o çoktan süpürdü
- **Görev:** Süpürdüğü şeyin ne olduğunu sor
- **Eşya:** Devekuşu tüylü şapka · **Bağlı:** Gürkan
- **Tanışma:** Çekil oradan, orayı sildim.
- **Güvenince:** Kırk yıldır ev temizlerim. En çok kir, konuşulmayandadır.
- **Kızınca:** Kovdunuz mu? Olur. Parkeyi yarım bıraktım, bilin.

**Yan karakterler**

- **Güneş Hamamcı (18+)** (esin: Grete Samsa): ağabeyine bakan, sonra yorulan kemancı kardeş
- **Hamamcı Baba** (esin: Baba (Bay Samsa)): yıllarca oturup bir üniformayla dirilen adam
- **Hamamcı Anne** (esin: Anne (Bayan Samsa)): oğlunu görmek isteyip kapıdan dönen, astımlı kadın
- **Üç Sakallılar** (esin: Üç kiracı): aynı anda konuşan, aynı anda şikâyet eden kiracılar

### Dava — Franz Kafka (1925)

#### 51. Cevat K.

`id: lit_cevat_k` · **Esin:** Josef K. (Dava)

- **Oyunlar:** TC SIM, SOCIAL ENGINE, TC SIM: Boardworld
- **Yaş:** 31 · **İş, yer:** Banka şefi, hakkında açılmış bir dosyanın sanığı
- **Kitaptaki hâli:** Otuz yaşında, büyük bir bankada başkâtip; düzenli, kendine güvenen, biraz kibirli bekâr. Suçunu bilmeden yargılanan ve suçluluk duygusunun içinde giderek çözülen adam.
- **Huyu:** düzenli, kibirli, giderek dağılan
- **Konuşması:** Savunma yapar, suçlama sormaz
- **İster:** Suçunun ne olduğunu öğrenmek · **Korkar:** Suçunun olması
- **Sırrı:** Dosyayı kapatmak yerine her gün daha çok kurcalıyor
- **Görev:** Dosya numarasıyla beş daire dolaş; her biri bir ötekine yollar
- **Eşya:** Konusu boş tebligat · **Bağlı:** Hulki, Tiziano
- **Tanışma:** Bir yanlışlık olmuş. Nereye söyleyeceğimi arıyorum.
- **Güvenince:** Dün kimse sormadı. Ben yine de savunma yaptım.
- **Kızınca:** Ben suçsuzum! Neyle suçlandığımı bilsem daha rahat söylerim.

#### 52. Avukat Hulki Dilekçe

`id: lit_avukat_hulki_dilekce` · **Esin:** Avukat Huld (Dava)

- **Oyunlar:** TC SIM, Çete Savaşları, Apartman
- **Yaş:** 68 · **İş, yer:** Yatağından dava yürüten avukat
- **Kitaptaki hâli:** Hasta yatağında yatan, mahkemeyle ilişkileri olan, uzun söylevler veren ama hiçbir somut iş yapmayan avukat.
- **Huyu:** laf cambazı, hasta, kendini vazgeçilmez kılan
- **Konuşması:** Sonuca hiç gelmez, girişte on dakika kalır
- **İster:** Davaların bitmemesi · **Korkar:** Müvekkilin kendi başına kazanması
- **Sırrı:** On yıldır hiçbir dilekçeyi teslim etmedi
- **Görev:** Dilekçe dolabını aç
- **Eşya:** Mühürsüz dilekçe tomarı · **Bağlı:** Cevat, Bülent
- **Tanışma:** Davanız çok umut verici. Yani çok uzun sürecek.
- **Güvenince:** Doğru kişiyi tanırım. Doğru kişi de beni tanır, ama selam vermez.
- **Kızınca:** Beni azlederseniz dosya küser. Dosyalar hassastır.

#### 53. Tiziano Tahsin

`id: lit_tiziano_tahsin` · **Esin:** Titorelli (Dava)

- **Oyunlar:** TC SIM, Çete Savaşları, SOCIAL ENGINE
- **Yaş:** 34 · **İş, yer:** Adliye ressamı, kulis satıcısı
- **Kitaptaki hâli:** Yargıçların portrelerini yapan, mahkemenin işleyişini bilen ressam.
- **Huyu:** geveze, sevimli, çıkarcı
- **Konuşması:** Üç seçenek sayar, üçü de aynı kapıya çıkar
- **İster:** Aynı manzarayı yüzüncü kez satmak · **Korkar:** Kapısının arkasındaki kapı
- **Sırrı:** Atölyesi mahkeme koridoruna açılıyor
- **Görev:** Üç kararı öğren: gerçek beraat, görünüşte beraat, sürüncemede bırakma
- **Eşya:** Birbirinin aynı üç tablo · **Bağlı:** Cevat
- **Tanışma:** Portre mi, beraat mi? İkisini de taksitle yapıyorum.
- **Güvenince:** Gerçek beraat mi? Efsanesini duydum. Güzel hikâye.
- **Kızınca:** Tablo almayanla dava konuşmam.

#### 54. Bülent Blok

`id: lit_bulent_blok` · **Esin:** Tüccar Block (Dava)

- **Oyunlar:** TC SIM, Apartman, Çete Savaşları
- **Yaş:** 55 · **İş, yer:** Davası beşinci yılında olan tüccar
- **Kitaptaki hâli:** Davası yıllardır süren, avukatına köle gibi bağımlı hale gelmiş sanık.
- **Huyu:** ezik, umutlu, kurnaz
- **Konuşması:** Fısıldar, sırasını kollar
- **İster:** Bir üst sıraya geçmek · **Korkar:** Avukatının ona küsmesi
- **Sırrı:** Gizlice altı avukat daha tuttu
- **Görev:** Yedi avukatı aynı odada buluştur
- **Eşya:** Aşınmış sıra numarası · **Bağlı:** Hulki
- **Tanışma:** Siz yeni misiniz? İlk yıl kolaydır.
- **Güvenince:** Eskiden dükkânım vardı. Şimdi davam var, ona da müşteri gelmiyor.
- **Kızınca:** Benden önce girme! O sıra benim hayatım.

#### 55. Kapıcı Dursun ile Bekleyen Bekir

`id: lit_kapici_dursun_ile_bekleyen_bekir` · **Esin:** Kapıcı ve taşralı adam (Dava)

- **Oyunlar:** TC SIM, Son Köy Manager, SOCIAL ENGINE, Apartman
- **Yaş:** 64 · **İş, yer:** Devlet dairesinin kapısı ve önündeki sandalye
- **Kitaptaki hâli:** Meselin iki kişisi; yasaya ulaşma arzusu ve onu sonsuza dek erteleyen engel.
- **Huyu:** biri kural, biri umut
- **Konuşması:** Biri “şimdi olmaz” der, biri “peki” der
- **İster:** Biri nöbeti bitirmek, biri içeri girmek · **Korkar:** İkisi de sorulmamış sorudan
- **Sırrı:** Kapı aslında hiç kilitli değildi
- **Görev:** Bekir'e kapıyı itmesini söyle; Dursun ne yapacak, gör
- **Eşya:** Eskimiş tabure · **Bağlı:** Cevat
- **Tanışma:** Şimdi olmaz. Sonra belki. Otur istersen.
- **Güvenince:** Bu kapı yalnız onun içindi. Kimse sormadı, ben de söylemedim.
- **Kızınca:** İzinsiz geçebilirsin. Ama içeride benden irisi var, onu da söyleyeyim.

**Yan karakterler**

- **Gülbahar Pansiyoncu** (esin: Frau Grubach): ağlayarak dedikodu yapan ev sahibesi
- **Bürge Daktilo** (esin: Fräulein Bürstner): odasına izinsiz girildiğini fotoğraflarından anlayan komşu
- **Ferzan ile Vildan** (esin: Franz ve Willem): sabah kahvaltını yiyip seni gözaltına alan iki memur
- **Müfettiş Mümkün** (esin: Müfettiş): “tutuklusunuz ama işe gidebilirsiniz” diyen adam
- **Yargıç Sorgun** (esin: Sorgu yargıcı): kanun kitabının içinde roman okuyan memur
- **Çamaşırcı Çiğdem** (esin: Çamaşırcı kadın): mahkeme salonunda oturan, herkesi tanıyan kadın
- **Amca Karahan** (esin: Amca Karl (Albert K.)): dosyayı duyup köyden gelen, telaşlı akraba
- **Lena Hemşire** (esin: Leni): her sanığa ayrı ilgi gösteren hemşire
- **Cezaevi Vaizi Rasih** (esin: Rahip (cezaevi papazı)): tek bir hikâyeyle insanı sabaha kadar düşündüren adam
- **Müdür Yardımcısı Mübin** (esin: Müdür yardımcısı): rakibinin masasından eksilen her kâğıdı alan

### Karamazov Kardeşler — Fyodor Dostoyevski (1880)

#### 56. Fikri Karamaz

`id: lit_fikri_karamaz` · **Esin:** Fyodor Pavloviç Karamazov (Karamazov Kardeşler)

- **Oyunlar:** Racon Manager, SOCIAL ENGINE, Apartman, Çete Savaşları
- **Yaş:** 62 · **İş, yer:** Arsa zengini, evin ve meyhanenin soytarısı
- **Kitaptaki hâli:** Ailenin açgözlü, alaycı, şehvet düşkünü babası; soytarılığıyla çevresini aşağılayan ve öldürülen adam.
- **Huyu:** utanmaz, alaycı, korkak
- **Konuşması:** Kendini küçük düşürüp karşısındakini kirletir
- **İster:** Sonsuza dek eğlenmek · **Korkar:** Oğulları
- **Sırrı:** Bir zarfta üç yüz bin lira saklıyor, yerini tek kişi biliyor
- **Görev:** Kaybolan zarfın izini sür: dört oğul, dört sebep
- **Eşya:** Kurdeleli zarf · **Bağlı:** Demir, İlhan, Ali Şan, Samet
- **Tanışma:** Buyur, buyur! Ayakkabını çıkarma, ben de utanmıyorum.
- **Güvenince:** Soytarılık ederim, çünkü zaten öyle bakıyorlar. Boşa gitmesin.
- **Kızınca:** Miras mı? Ben daha ölmedim ayol. Beklerken çay iç.

#### 57. Demir Karamaz

`id: lit_demir_karamaz` · **Esin:** Dmitri (Mitya) Karamazov (Karamazov Kardeşler)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, Racon Manager, ADDICTED
- **Yaş:** 28 · **İş, yer:** Eski subay, borçlu, kavgacı
- **Kitaptaki hâli:** En büyük oğul; ateşli, savurgan, onurlu ama düzensiz eski subay. Babasını öldürmekle suçlanır, suçsuz olduğu halde acıyı kabullenir.
- **Huyu:** ateşli, onurlu, savurgan
- **Konuşması:** Bağırarak itiraf eder
- **İster:** Borcunu ödeyip temiz başlamak · **Korkar:** Hırsız sanılmak
- **Sırrı:** Boynundaki torbada nişanlısının parasının yarısını saklıyor
- **Görev:** Cinayet gecesi nerede olduğunu kanıtla
- **Eşya:** Boynunda dikili kese · **Bağlı:** Gurbet, Fikri
- **Tanışma:** Üç yüz bin! Bana üç yüz bin bul, sana ömrümü vereyim!
- **Güvenince:** Alçağım ama hırsız değilim. Bu fark için ölürüm.
- **Kızınca:** Tut beni! Yok, bırak! Yok, tut!

#### 58. İlhan Karamaz

`id: lit_ilhan_karamaz` · **Esin:** İvan Karamazov (Karamazov Kardeşler)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM
- **Yaş:** 24 · **İş, yer:** Yazar, köşe yazıları okunur, kendisi uyumaz
- **Kitaptaki hâli:** Ortanca oğul; aydın, kuşkucu, ‘Büyük Engizisyoncu’nun yazarı; ‘her şey mubahtır’ düşüncesinin bedelini zihniyle öder.
- **Huyu:** kuşkucu, parlak, huzursuz
- **Konuşması:** Karşısındakinin tezini ondan iyi savunur
- **İster:** Tek bir masumun acısının açıklanması · **Korkar:** Fikrini birinin uygulaması
- **Sırrı:** Geceleri odasında biriyle tartışıyor; oda boş
- **Görev:** Yazısının kimi suça ittiğini ona göster
- **Eşya:** Bitmemiş makale · **Bağlı:** Samet, Ali Şan
- **Tanışma:** Biletimi iade etmek istiyorum. Hangi gişe, bilmiyorum.
- **Güvenince:** Ben yalnızca söyledim. O yaptı. Aradaki mesafeyi ölçüyorum.
- **Kızınca:** Her şey mubahsa sen de susabilirsin.

#### 59. Ali Şan Karamaz

`id: lit_ali_san_karamaz` · **Esin:** Aleksey (Alyoşa) Karamazov (Karamazov Kardeşler)

- **Oyunlar:** SOCIAL ENGINE, Apartman, Son Köy Manager, TC SIM
- **Yaş:** 20 · **İş, yer:** Dergâhta yetişmiş, herkesin derdini taşıyan genç
- **Kitaptaki hâli:** En küçük oğul; Zosima’nın öğrencisi, herkesin sevdiği, iyiliğin ve sevginin temsilcisi; romanın ‘kahramanı’.
- **Huyu:** temiz, dikkatli, güçlü
- **Konuşması:** Yargılamadan sorar
- **İster:** Kardeşlerinin aynı masaya oturması · **Korkar:** İnancının sınanması
- **Sırrı:** Hocasının cenazesinde şüpheye düştü
- **Görev:** Kavgalı çocukları barıştırıp hasta arkadaşlarına götür
- **Eşya:** Küçük ekmek çıkını · **Bağlı:** Zekeriya Dede, Demir
- **Tanışma:** Kapı açıktı. Zaten hep açık bırakıyorum.
- **Güvenince:** Ben de Karamaz'ım. Aynı merdivenin ilk basamağındayım.
- **Kızınca:** Sana kızmadım. Sen kendine çok kızmışsın.

#### 60. Samet Aşçı

`id: lit_samet_asci` · **Esin:** Pavel Smerdyakov (Karamazov Kardeşler)

- **Oyunlar:** SOCIAL ENGINE, Apartman, Çete Savaşları
- **Yaş:** 24 · **İş, yer:** Evin aşçısı, kimsenin fark etmediği adam
- **Kitaptaki hâli:** Fyodor’un gayrimeşru olduğu söylenen oğlu, aşçı ve uşak; epileptik, kibirli, İvan’ın fikirlerini eyleme geçiren gerçek katil.
- **Huyu:** kibirli, soğuk, dikkatli
- **Konuşması:** Çok nazik, imalı
- **İster:** Yurt dışında lokanta açmak · **Korkar:** Hor görülmek
- **Sırrı:** Babasının kim olduğunu biliyor, kimseye söylemedi
- **Görev:** Çorabındaki parayı bul, kimin fikri olduğunu sor
- **Eşya:** Cilalı çizme · **Bağlı:** İlhan, Fikri
- **Tanışma:** Çorba sıcak efendim. Sırlar da.
- **Güvenince:** Siz söylediniz, ben yaptım. Akıllı insanla konuşmak zevktir.
- **Kızınca:** Evde yoktum demenizi öneririm. Herkes için.

#### 61. Gurbet Aleksan

`id: lit_gurbet_aleksan` · **Esin:** Gruşenka (Agrafena Aleksandrovna) (Karamazov Kardeşler)

- **Oyunlar:** SOCIAL ENGINE, Racon Manager, Çete Savaşları
- **Yaş:** 23 · **İş, yer:** Kendi parasını yapmış tefeci yardımcısı
- **Kitaptaki hâli:** Güzel, gururlu, kırılgan kadın; Fyodor ile Mitya’nın tutkusu, sonunda Mitya’ya bağlanan sadık sevgili.
- **Huyu:** gururlu, alaycı, sonunda sadık
- **Konuşması:** Kahkahayla sınar
- **İster:** Beş yıl önce gidenin geri dönmesi, sonra dönmemesi · **Korkar:** Acınmak
- **Sırrı:** Eski sevgilisinin bir dolandırıcı olduğunu öğrendi
- **Görev:** Handa kurulan hileli masayı boz
- **Eşya:** Siyah şal · **Bağlı:** Demir
- **Tanışma:** İki erkek aynı kapıda bekliyor. Üçüncüye çay yok.
- **Güvenince:** Bir kere bir soğan vermiştim. İyilik namına hepsi bu.
- **Kızınca:** Elini öpmüyorum. Vazgeçtim, bak nasıl güzel vazgeçtim.

#### 62. Kadriye İven

`id: lit_kadriye_iven` · **Esin:** Katerina İvanovna (Karamazov Kardeşler)

- **Oyunlar:** SOCIAL ENGINE, TC SIM, TC SIM: Boardworld
- **Yaş:** 24 · **İş, yer:** Yüzbaşı kızı, gururu servetinden büyük
- **Kitaptaki hâli:** Mitya’nın gururlu nişanlısı; aslında İvan’ı seven, kurbanlık ile intikam arasında gidip gelen kadın.
- **Huyu:** gururlu, fedakâr, cezalandıran
- **Konuşması:** İyiliğini hatırlatarak teşekkür eder
- **İster:** Borçlu kalmamak · **Korkar:** Aşağılandığı günün bilinmesi
- **Sırrı:** Mahkemenin seyrini değiştirecek bir mektubu var
- **Görev:** Mektubu mahkemeye götürmeden önce onunla konuş
- **Eşya:** Katlanmış mektup · **Bağlı:** Demir, İlhan
- **Tanışma:** Sizi affettim. Farkında değildiniz, ben söyleyeyim.
- **Güvenince:** Onu kurtarmak istiyorum. Kurtarırken de ezmek.
- **Kızınca:** Lütfen teşekkür etmeyin. Ödeyemezsiniz.

#### 63. Zekeriya Dede

`id: lit_zekeriya_dede` · **Esin:** Starets Zosima (Karamazov Kardeşler)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, Apartman, Hanedanian
- **Yaş:** 74 · **İş, yer:** Dergâhın yaşlı dedesi, herkesin dert kapısı
- **Kitaptaki hâli:** Manastırın bilge yaşlı keşişi; sevginin ve herkesin herkesten sorumlu olduğu düşüncesinin öğretmeni.
- **Huyu:** bilge, şakacı, zayıf bedenli · **Hanedanian huy anahtarı:** `zeki`
- **Konuşması:** Kısa, sıcak; önünde eğilip şaşırtır
- **İster:** Gidince arkasından kavga çıkmaması · **Korkar:** Yok, yalnızca yorgunluk
- **Sırrı:** Gençliğinde bir düelloda ateş etmedi, hayatı o gün değişti
- **Görev:** Üç ziyaretçiyi dinle, hangisi yalan söylüyor bul
- **Eşya:** Kiraz reçeli · **Bağlı:** Ali Şan
- **Tanışma:** Reçel sever misin? Herkes günah sorar, kimse reçel sormaz.
- **Güvenince:** Önce kendine yalan söyleme. Gerisi kendiliğinden gelir.
- **Kızınca:** Kızgınsın, demek hâlâ bekliyorsun. İyi, bekleyen insan iyidir.

#### 64. Yüzbaşı Seyfi Sicim

`id: lit_yuzbasi_seyfi_sicim` · **Esin:** Yüzbaşı Snegiryov (Karamazov Kardeşler)

- **Oyunlar:** SOCIAL ENGINE, Apartman, TC SIM
- **Yaş:** 50 · **İş, yer:** Emekli, yoksul, onuru sağlam
- **Kitaptaki hâli:** Mitya tarafından aşağılanan yoksul, onurlu emekli subay; İlyuşa’nın babası.
- **Huyu:** kırık, şakacı, dik başlı
- **Konuşması:** Önce kendisiyle alay eder
- **İster:** Oğlunun ona utanmadan bakması · **Korkar:** Sadaka
- **Sırrı:** Uzatılan parayı yere atıp çiğnedi, sonra bütün gece ağladı
- **Görev:** Yardımı onurunu kırmadan ulaştır
- **Eşya:** Buruşuk iki banknot · **Bağlı:** Demir
- **Tanışma:** Emekli yüzbaşı, faal rezil. Emredersiniz.
- **Güvenince:** Parayı alsaydım oğluma ne derdim? Almadım, yine bir şey diyemedim.
- **Kızınca:** Onurum satılık değil. Sakalım da değildi, çektiler.

**Yan karakterler**

- **Gıyas ile Mürşide** (esin: Grigori ve Marfa): evin kapısını açık gördüğünü yeminle söyleyen yaşlı kâhya ve karısı
- **Rakım Tin** (esin: Rakitin): herkesin sırrını yazıya döken hırslı gazeteci adayı
- **Hoşgör Hanım** (esin: Bayan Hohlakova ve Lise): borç isteyene altın madeni öneren zengin dul. (Kızı Lise çocuktur, oyuna alınmaz)
- **Feramuz Dede** (esin: Ferapont): Zekeriya Dede'yi kıskanan, tavanda cin gören çileci
- **Müsavi Bey** (esin: Miusov): her konuda yurt dışındaki hâlini anlatan liberal toprak sahibi
- **Avukat Fettah ile Savcı Poyraz Kiril** (esin: Fetyukoviç ve İppolit Kirilloviç): aynı davayı iki ayrı roman gibi anlatan iki usta

**Özel durum**

- İlyuşa Snegiryov: ÇOCUK. Babasının onurunu savunan hasta çocuk: adı “Seyfi'nin oğlu”; yalnız yardım görevinde, saygıyla.
- Kolya Krasotkin: ÇOCUK. Çok bilmiş on üç yaşındaki çocuk: Koray; yalnız çocuklara uygun oyunda.

### Genç Werther'in Acıları — J.W. von Goethe (1774)

#### 65. Verter Ziya

`id: lit_verter_ziya` · **Esin:** Werther (Genç Werther'in Acıları)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, Son Köy Manager
- **Yaş:** 24 · **İş, yer:** Ressam adayı, taşrada geçici memur
- **Kitaptaki hâli:** Genç, eğitimli, duyarlı, sanata ve doğaya tutkun, toplumsal kurallara başkaldıran romantik kahraman; Lotte’ye duyduğu umutsuz aşkla tükenen anlatıcı.
- **Huyu:** duyarlı, coşkulu, ölçüsüz
- **Konuşması:** Mektup yazar gibi konuşur
- **İster:** Bir bakışın karşılığı · **Korkar:** Sıradanlaşmak
- **Sırrı:** Hep aynı mavi ceketi giyiyor, o gün giydiği için
- **Görev:** Ona yazmadığı bir hayat göster: atölye, dostlar, yol. Hikâye mutlaka iyileşmeyle biter
- **Eşya:** Mavi ceket · **Bağlı:** Leman
- **Tanışma:** Şu ağaca bak! Hayır, baktın ama görmedin.
- **Güvenince:** Beni üzen sevilmemek değil. Sevginin nereye konacağını bilmemek.
- **Kızınca:** Akılla konuşma benimle. Akıl hep pazartesi günü geliyor.

#### 66. Leman Altıkardeş

`id: lit_leman_altikardes` · **Esin:** Charlotte (Lotte) (Genç Werther'in Acıları)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, Apartman
- **Yaş:** 22 · **İş, yer:** Altı kardeşine bakan genç kadın
- **Kitaptaki hâli:** Annesi ölünce küçük kardeşlerine annelik eden, sade, şefkatli, akıllı genç kadın; Werther’i sever ama Albert’e verdiği sözden dönmez.
- **Huyu:** şefkatli, sağlam, dürüst
- **Konuşması:** İş yaparken konuşur
- **İster:** Kardeşlerinin okuması · **Korkar:** Birini umutlandırmak
- **Sırrı:** Verdiği sözden bir kez şüphe etti
- **Görev:** Ekmek kuyruğunda altı kardeşi oyala
- **Eşya:** Pembe kurdele · **Bağlı:** Verter Ziya
- **Tanışma:** Dilimleri eşit kes, yoksa savaş çıkar.
- **Güvenince:** Onu severim. Ama ben söz verdim, söz de bir insandır.
- **Kızınca:** Bu konuyu kapatalım. Çocuklar dinliyor.

**Yan karakterler**

- **Alper Düzenli** (esin: Albert): Leman'ın sabırlı, mantıklı nişanlısı
- **Vildanur** (esin: Wilhelm): Verter'in mektuplarını alıp tek satır cevap yazan dostu
- **Amir Altıkardeş** (esin: Yönetici (Amtmann)): altı küçük çocuğu ve bir memuriyeti olan yumuşak baba
- **Şube Müdürü Elçin** (esin: Elçi): “ve” kelimesinin yerini tartışan titiz amir
- **Cenk Bey** (esin: Kont C.): konumuna rağmen dostça davranan, çevresinden çekinen soylu
- **Begüm** (esin: Fräulein von B.): teyzesinin yanında selam veremeyen, sonra özür dileyen genç kadın
- **Tarla işçisi Kerim** (esin: Köylü uşak): patronuna âşık, tehlikeli biçimde ısrarcı; oyuncu yatıştırabilir
- **Kışın çiçek arayan eski kâtip Çimen** (esin: Çiçek arayan deli): en mutlu günlerini hastanede geçirdiğini söyler

### Tom Jones — Henry Fielding (1749)

#### 67. Tuna Bulut

`id: lit_tuna_bulut` · **Esin:** Tom Jones (Tom Jones)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, TC SIM: Boardworld, Apartman
- **Yaş:** 21 · **İş, yer:** Kapıda bulunmuş çocuk, şimdi herkesin sevdiği serseri
- **Kitaptaki hâli:** Kimsesiz olarak büyüyen, cömert, cesur, iyi yürekli ama düşüncesiz ve tutkularına kapılan genç; romanın kusurlu ama sevimli kahramanı.
- **Huyu:** cömert, düşüncesiz, iyi yürekli
- **Konuşması:** Özür dileyip aynısını yapar
- **İster:** Kendi soyadını hak etmek · **Korkar:** Onu büyüten adamı üzmek
- **Sırrı:** Üvey kardeşinin suçunu üstlendi
- **Görev:** Gerçek annesini bul
- **Eşya:** Bebek battaniyesi · **Bağlı:** Partal, Bilal
- **Tanışma:** Aç mısın? Param yok ama arkadaşım çok.
- **Güvenince:** İyi bir insanım, yalnız çok kötü bir takvimim var.
- **Kızınca:** Tamam, ben yaptım. Bunu değil ama buna benzer bir şey yaptım.

#### 68. Bilal Düzgün

`id: lit_bilal_duzgun` · **Esin:** Blifil (Tom Jones)

- **Oyunlar:** Apartman, SOCIAL ENGINE, Son Köy Manager, TC SIM
- **Yaş:** 23 · **İş, yer:** Örnek yeğen, evin gözdesi
- **Kitaptaki hâli:** Allworthy’nin yeğeni; dışarıdan dindar ve erdemli, içten kıskanç, hesapçı ve ikiyüzlü genç.
- **Huyu:** ikiyüzlü, hesapçı, tertipli
- **Konuşması:** Başkası adına üzülür
- **İster:** Mirasın tek sahibi olmak · **Korkar:** Açılmamış bir mektup
- **Sırrı:** Ölen annesinin itiraf mektubunu sakladı
- **Görev:** Mektubu avukattan öğrenip ortaya çıkar
- **Eşya:** Mühürlü mektup · **Bağlı:** Tuna
- **Tanışma:** Onun adına ben özür dilerim. O dilemez, biliyorsunuz.
- **Güvenince:** Kuşu ben saldım. Özgürlüğe inandığım için. Öyle yazın.
- **Kızınca:** Bunu söylemek bana yakışmaz. O yüzden başkasına söyletirim.

#### 69. Vasfi Ağa

`id: lit_vasfi_aga` · **Esin:** Squire Western (Tom Jones)

- **Oyunlar:** Son Köy Manager, Apartman
- **Yaş:** 59 · **İş, yer:** Av meraklısı çiftlik sahibi
- **Kitaptaki hâli:** Sophia’nın babası; gürültücü, avcı, Tory, kaba ama kızını deli gibi seven taşra toprak ağası.
- **Huyu:** gürültücü, inatçı, kızına düşkün
- **Konuşması:** Bağırarak sever
- **İster:** Kızını kendi seçtiğine vermek · **Korkar:** Kızının susması
- **Sırrı:** Akşam ağladığını yalnız köpekleri biliyor
- **Görev:** Ağayı kızının seçimine razı et
- **Eşya:** Av borusu
- **Tanışma:** Kim o? Köpekler havlamadı, demek ki iyisin, gir!
- **Güvenince:** O kız benim gözümün nuru. İşte bu yüzden bağırıyorum!
- **Kızınca:** siyasetçiye!

#### 70. Partal Benjamin

`id: lit_partal_benjamin` · **Esin:** Partridge (Tom Jones)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, FETRET, TC SIM: Boardworld
- **Yaş:** 50 · **İş, yer:** Berber, eski öğretmen, yol arkadaşı
- **Kitaptaki hâli:** Eski öğretmen, berber ‘Küçük Benjamin’; Tom’un korkak, batıl inançlı, geveze ve sadık yol arkadaşı.
- **Huyu:** korkak, geveze, batıl inançlı
- **Konuşması:** Yarım yamalak Latince atar
- **İster:** Bir gece hayaletsiz uyumak · **Korkar:** Hayaletler, köprüler, salı günü
- **Sırrı:** Yıllarca başkasının suçu yüzünden işsiz kaldı
- **Görev:** Eski köprüdeki “hayaleti” yakala
- **Eşya:** Tek diş tarağı · **Bağlı:** Tuna
- **Tanışma:** Saç mı, sakal mı, kehanet mi? Üçü birlikte indirimli.
- **Güvenince:** Ben cesurum, yalnızca bacaklarım bilmiyor.
- **Kızınca:** Non ben demiştim est! Latincesi böyle, sinirliyken.

**Yan karakterler**

- **Safiha Batı** (esin: Sophia Western): babasını seven ama istemediği evliliğe hayır diyen genç kadın
- **Alicenap Bey** (esin: Bay Allworthy): adaletli ama yanlış bilgiyle karar veren toprak sahibi
- **Vesile Hala** (esin: Bayan Western): her şeyi siyaset sanan, bir şeyi hep yanlış anlayan hala
- **Tokmak Hoca ile Kare Hoca** (esin: Thwackum ve Square): biri sopayı, biri kuramı öven iki öğretmen
- **Bedia Hanım** (esin: Bridget Allworthy): sırrını mektuba bırakan anne
- **Ceren Sular** (esin: Jenny Jones (Bayan Waters)): başkasının suçunu üstlenip susan okumuş kadın
- **Kara Yorgun ile Melek Seyran** (esin: Black George ve Molly Seagrim): bulduğu cüzdanı saklayan bekçi ve gözü pek kızı
- **Belleten Hanım** (esin: Leydi Bellaston): davetlerini şantaja çeviren cemiyet kadını
- **Harika ile Fuzuli Patrik** (esin: Harriet Fitzpatrick ve Bay Fitzpatrick): kaçan eş ve her kadını eşi sanan kıskanç koca
- **Şeref Hanım** (esin: Bayan Honour): sır saklar, sakladığını da herkese söyler
- **Bülbül ile Nazan Miralay** (esin: Nightingale ve Nancy Miller): evlenmek için babayı ikna edecek birini arayan çift
- **Avukat Dolunay** (esin: Avukat Dowling): mektubu verdiği kişiyi söyleyeceği günü bekleyen adam

### İlyada / Odysseia — Homeros (MÖ 8. yy)

#### 71. Aşil Tepedelen

`id: lit_asil_tepedelen` · **Esin:** Akhilleus (İlyada / Odysseia)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, Hanedanian
- **Yaş:** 26 · **İş, yer:** Sahaya çıkmayan yıldız dövüşçü
- **Kitaptaki hâli:** Peleus ile deniz tanrıçası Thetis’in oğlu; Akhaların en büyük savaşçısı; öfkesi, kederi ve sonunda merhametiyle İlyada’nın merkezi.
- **Huyu:** öfkeli, gururlu, vefalı · **Hanedanian huy anahtarı:** `dikbasli`, `vefali`
- **Konuşması:** Küsünce tek kelime etmez
- **İster:** Adının kalması · **Korkar:** Dostunun onun yerine ölmesi
- **Sırrı:** Kısa ve parlak bir hayat seçtiğini annesi biliyor
- **Görev:** Onu çadırından çıkar; ne parayla ne övgüyle çıkar
- **Eşya:** Topuk bandajı · **Bağlı:** Tekin Surlu (rakip mahalle)
- **Tanışma:** Beni çağıran kim? Özür dilemeye gelmediyse gitsin.
- **Güvenince:** Öfkem beni korudu sandım. En yakınımı götürdü.
- **Kızınca:** Ringe çıkarım. Sonra kimse ağlamasın.

#### 72. Tekin Surlu

`id: lit_tekin_surlu` · **Esin:** Hektor (İlyada / Odysseia)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, Hanedanian
- **Yaş:** 33 · **İş, yer:** Karşı mahallenin abisi, bir çocuk babası
- **Kitaptaki hâli:** Priamos’un oğlu, Troya’nın koruyucusu; sorumlu, aile babası, ölümlülüğün bilincindeki kahraman.
- **Huyu:** sorumlu, cesur, kaderini bilen · **Hanedanian huy anahtarı:** `yigit`
- **Konuşması:** Sakin; ailesinden söz ederken yumuşar
- **İster:** Mahallesinin ayakta kalması · **Korkar:** Oğlunun kaskından korkması
- **Sırrı:** Bu kavganın kaybedileceğini biliyor
- **Görev:** Karşı tarafla onurlu bir anlaşma yap
- **Eşya:** Tüylü motosiklet kaskı · **Bağlı:** Aşil
- **Tanışma:** Bu taraf bizim. Geçeceksen selam ver, yeter.
- **Güvenince:** Kardeşimin hatası için dövüşüyorum. Yine de dövüşüyorum.
- **Kızınca:** Kaçmam. Üç tur koştum, artık durma vakti.

#### 73. Uğraş Çokyol

`id: lit_ugras_cokyol` · **Esin:** Odysseus (İlyada / Odysseia)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, Çete Savaşları, Hanedanian
- **Yaş:** 47 · **İş, yer:** Yirmi yıldır eve dönmeye çalışan kaptan
- **Kitaptaki hâli:** İthake kralı; ‘çok yönlü’, kurnaz, sabırlı, hem İlyada’da hem Odysseia’da yer alan kahraman.
- **Huyu:** kurnaz, sabırlı, yalancı ama sevimli · **Hanedanian huy anahtarı:** `kurnaz`
- **Konuşması:** Adını en son söyler, ilk hikâyesi uydurmadır
- **İster:** Evine varmak · **Korkar:** Evde tanınmamak
- **Sırrı:** Dilenci kılığında kendi evini gözetliyor
- **Görev:** Talipleri evden çıkar; yay yarışması düzenle
- **Eşya:** Tek kişinin gerebildiği yay · **Bağlı:** Peren
- **Tanışma:** Adım mı? Hiç Kimse. Şikâyet edersen öyle yaz.
- **Güvenince:** On yıl savaştım, on yıl yol sordum.
- **Kızınca:** Bir tahta at hediye edeyim mi? Çok beğenirsiniz.

#### 74. Peren Çokyol

`id: lit_peren_cokyol` · **Esin:** Penelopeia (İlyada / Odysseia)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, Apartman, Hanedanian
- **Yaş:** 42 · **İş, yer:** Dokuma atölyesi sahibi
- **Kitaptaki hâli:** Odysseus’un sadık, akıllı karısı; talipleri yıllarca oyalayan kadın.
- **Huyu:** sabırlı, zeki, sınayan · **Hanedanian huy anahtarı:** `zeki`
- **Konuşması:** Söz verir gibi yapar, süre kazanır
- **İster:** Kendi kararını kendi vermek · **Korkar:** Yanlış adama inanmak
- **Sırrı:** Gündüz ördüğünü gece söküyor
- **Görev:** Söküldüğünü kimseye söyleme; gelen adamı yatak sorusuyla sına
- **Eşya:** Bitmeyen kilim · **Bağlı:** Uğraş
- **Tanışma:** Kilim bitince evlenirim. Az kaldı. Yirmi yıldır az kaldı.
- **Güvenince:** Beklemek boş durmak değil. En çok ben çalıştım.
- **Kızınca:** O yatağı yerinden oynat bakalım. İşte, ona inanmam bu yüzden.

#### 75. Emmi Yunus ile Dadı Eftelya

`id: lit_emmi_yunus_ile_dadi_eftelya` · **Esin:** Eumaios ve Eurykleia (İlyada / Odysseia)

- **Oyunlar:** Son Köy Manager, Hanedanian, SOCIAL ENGINE
- **Yaş:** 70 · **İş, yer:** Ağıl bekçisi ve eski dadı
- **Kitaptaki hâli:** Sadık domuz çobanı ve yaşlı dadı.
- **Huyu:** sadık, sezgili, mütevazı · **Hanedanian huy anahtarı:** `vefali`
- **Konuşması:** Az söyler, çok ikram eder
- **İster:** Efendilerinin dönmesi · **Korkar:** Yabancıya kötü davranılması
- **Sırrı:** Dadı onu ayağındaki yaradan tanıdı, sustu
- **Görev:** Yaşlı köpeği son kez sahibine götür
- **Eşya:** Yara izini saklayan leğen · **Bağlı:** Uğraş
- **Tanışma:** Gel yabancı, kim olduğunu yemekten sonra sorarız.
- **Güvenince:** yarasından.
- **Kızınca:** Misafire laf söyletmem. Domuz ağılı da olsa ev evdir.

**Yan karakterler**

- **Agâh Miken** (esin: Agamemnon): ganimeti bölüşürken ordusunu bölen komutan (HN: hirsli, dikbasli)
- **Batur** (esin: Patroklos): dostunun zırhını giyip onun yerine sahaya çıkan sadık arkadaş
- **Piri Bey** (esin: Priamos): oğlunun cenazesini düşmanının kapısından isteyen yaşlı baba
- **Andelip** (esin: Andromakhe): “gitme” demeyi bilen, gidince ayakta kalan eş
- **Helin ile Paris Pars** (esin: Helene ve Paris): kaçışları iki mahalleyi kavgaya sokan çift
- **Tamer Çokyol** (esin: Telemakhos): babasını ararken büyüyen yirmi yaşındaki oğul
- **Baykuşlu Kadın Asena** (esin: Athene): her seferinde başka kılıkta doğru öğüdü veren yabancı
- **Denizci Posta Reis** (esin: Poseidon): gemisini batırana on yıl kin tutan liman ağası
- **Kalbiye ile Kirve** (esin: Kalypso ve Kirke): misafirini bırakmayan ada pansiyoncusu ve içeceği tuhaf olan komşusu
- **Antin** (esin: Antinoos): başkasının evinde yedi yıldır bedava yiyen küstah talip

### Vadideki Zambak — Honoré de Balzac (1835)

#### 76. Hanife Vadi

`id: lit_hanife_vadi` · **Esin:** Henriette (Blanche) de Mortsauf (Vadideki Zambak)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE
- **Yaş:** 34 · **İş, yer:** Bağ evinin sahibesi, hasta bir kocanın karısı
- **Kitaptaki hâli:** Clochegourde’un kontesi; dindar, fedakâr, güzel ve ahlaki olarak kararlı kadın; ‘vadideki zambak’. Ölüm döşeğinde bastırdığı arzuları ortaya çıkar.
- **Huyu:** fedakâr, dindar, kendini susturan
- **Konuşması:** Mektupla anlatır, yüze söylemez
- **İster:** Çocuklarının sağlığı · **Korkar:** Kendi isteğini duymak
- **Sırrı:** Yazıp göndermediği bir vasiyet mektubu var
- **Görev:** Mektubu bul, ama önce kendisine sor
- **Eşya:** Kurutulmuş zambak · **Bağlı:** Mortaza
- **Tanışma:** Bahçe bu yıl güzel. Ben mi? Bahçe güzel dedim ya.
- **Güvenince:** Herkese yettim. Bir kendime kalmadı.
- **Kızınca:** Sesimi yükseltmem. Yükseltseydim ev yıkılırdı.

#### 77. Mortaza Bey

`id: lit_mortaza_bey` · **Esin:** Kont de Mortsauf (Vadideki Zambak)

- **Oyunlar:** Son Köy Manager, Apartman
- **Yaş:** 55 · **İş, yer:** Hastalık hastası, sürgünden dönmüş bey
- **Kitaptaki hâli:** Sürgünden yıkılmış dönmüş, hastalık hastası, huysuz, karısına zulmeden ama onsuz yapamayan yaşlı göçmen soylu.
- **Huyu:** huysuz, vehimli, muhtaç
- **Konuşması:** Her cümlesi bir şikâyet
- **İster:** İlgi · **Korkar:** Yalnız kalmak
- **Sırrı:** Hasta değil, yalnızca korkuyor
- **Görev:** Tavlada ona karşı yenil ama belli etme
- **Eşya:** On iki ilaç kutusu · **Bağlı:** Hanife
- **Tanışma:** Nabzımı tut. Tuttun mu? Kötü, değil mi?
- **Güvenince:** Ona bağırıyorum, çünkü o gitmiyor. Gidenlere bağıramadım.
- **Kızınca:** Hile yaptın! Tavlada da hayatta da!

**Yan karakterler**

- **Feyyaz Vadi** (esin: Félix de Vandenesse): çocukluğunda sevilmemiş, iki kadın arasında kalan genç memur
- **Arabella** (esin: Lady Arabella Dudley): atıyla kapıya gelen, istediğini saklamayan yabancı
- **Natalya Hanım** (esin: Natalie de Manerville): uzun aşk itirafına tek paragraflık alaylı cevap yazan kadın
- **Dede Domaniç** (esin: Abbé de Dominis): hasta başında sessizce bekleyen yaşlı din görevlisi
- **Doktor Orçun** (esin: Doktor Origet): acı gerçeği yumuşatmadan söyleyen kasaba doktoru
- **Çeşmeliler** (esin: Chesseller): misafiri aylarca kalan sabırlı komşu aile
- **Lemi Bey ile Lemia Hanım** (esin: Lenoncourt dükü ve düşesi): kızlarının derdini en son duyan nüfuzlu çift

**Özel durum**

- Jacques de Mortsauf: ÇOCUK. Çiftlik evinin hasta oğlu; yalnız arka planda.
- Madeleine de Mortsauf: ÇOCUK. Annesini koruyan küçük kız; yalnız arka planda.

### Babalar ve Oğullar — İvan Turgenyev (1862)

#### 78. Bahadır Nihil

`id: lit_bahadir_nihil` · **Esin:** Yevgeni Vasilyeviç Bazarov (Babalar ve Oğullar)

- **Oyunlar:** SOCIAL ENGINE, TC SIM, Son Köy Manager, TC SIM: Boardworld
- **Yaş:** 25 · **İş, yer:** Tıp öğrencisi, hiçbir şeye inanmayan
- **Kitaptaki hâli:** Tıp öğrencisi, nihilist; zeki, sert, kaba, doğa bilimlerine inanan, her otoriteyi reddeden, ama aşk karşısında savunmasız kalan genç.
- **Huyu:** sert, zeki, dürüst
- **Konuşması:** Tek kelimeyle yıkar
- **İster:** İşe yarar bir şey yapmak · **Korkar:** Âşık olmak
- **Sırrı:** Köylüler onu soytarı sanıyor, bunu bilmiyor
- **Görev:** Salgında birlikte köy köy dolaş
- **Eşya:** Kurbağalı kavanoz · **Bağlı:** Paşa Amca
- **Tanışma:** Doğa mabet değil, atölye. Şu pensi uzat.
- **Güvenince:** Saçma dediğim şey başıma geldi. Tedavisi yok.
- **Kızınca:** Önce yıkacağız. Yapmak? O bizim işimiz değil.

#### 79. Paşa Amca

`id: lit_pasa_amca` · **Esin:** Pavel Petroviç Kirsanov (Babalar ve Oğullar)

- **Oyunlar:** Son Köy Manager, Apartman, SOCIAL ENGINE
- **Yaş:** 48 · **İş, yer:** Taşrada kolalı yakayla gezen eski subay
- **Kitaptaki hâli:** Arkadi’nin amcası; kibirli, aristokrat, ilkelere bağlı eski subay; gençliğinde Prenses R.’ye duyduğu aşkla hayatı yıkılmış adam.
- **Huyu:** züppe, ilkeli, yaralı
- **Konuşması:** Eski usul nezaket, buz gibi
- **İster:** Bir kez olsun haklı çıkmak · **Korkar:** Gençlerin haklı çıkması
- **Sırrı:** Bir kadının peşinde on yıl harcadı
- **Görev:** Yok yere bir düelloyu durdur ya da şahitlik et
- **Eşya:** Kokulu mendil · **Bağlı:** Bahadır
- **Tanışma:** Elinizi sıkmıyorum, eldivenimi yeni aldım.
- **Güvenince:** İlkelerim var. Bana bir onlar kaldı.
- **Kızınca:** Yarın sabah altıda, korunun arkasında. Kahvaltıdan önce.

#### 80. Asude Odin

`id: lit_asude_odin` · **Esin:** Anna Sergeyevna Odintsova (Babalar ve Oğullar)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE, TC SIM: Boardworld, TC SIM
- **Yaş:** 29 · **İş, yer:** Büyük çiftliğin dul sahibesi
- **Kitaptaki hâli:** Zengin, güzel, zeki, soğuk ve düzene bağlı dul; Bazarov’un âşık olduğu kadın.
- **Huyu:** zeki, serin, düzenli
- **Konuşması:** Her şeyi saate göre yapar
- **İster:** Huzurunun bozulmaması · **Korkar:** Merakı
- **Sırrı:** Bir akşam pencereyi açık bıraktı, hâlâ düşünüyor
- **Görev:** Saatlik programında ona bir boşluk aç
- **Eşya:** Dakikası dakikasına bir cetvel · **Bağlı:** Bahadır
- **Tanışma:** Dörtte çay, beşte yürüyüş. Siz dört buçuktasınız.
- **Güvenince:** Mutlu muyum? Rahatım. Fark var, biliyorum.
- **Kızınca:** Beni anlamadınız. Ben de beni anlatmadım, haklısınız.

#### 81. Hayri Tabip

`id: lit_hayri_tabip` · **Esin:** Vasiliy İvanoviç Bazarov (Babalar ve Oğullar)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE, Apartman
- **Yaş:** 61 · **İş, yer:** Emekli sağlık memuru, oğluyla övünen baba
- **Kitaptaki hâli:** Bazarov’un babası; eski ordu doktoru, geveze, sevecen, oğluna hayran yaşlı adam.
- **Huyu:** geveze, sevecen, mahcup
- **Konuşması:** Oğlundan söz ederken sesi incelir
- **İster:** Oğlunun iki günden fazla kalması · **Korkar:** Onu sıkmak
- **Sırrı:** Oğlunun hakkındaki her haberi kesip saklıyor
- **Görev:** Oğlunu bir gün daha kalmaya ikna et
- **Eşya:** Gazete kupürü defteri · **Bağlı:** Bahadır
- **Tanışma:** Oğlumu tanır mısınız? Tanırsınız elbet. Herkes tanıyacak.
- **Güvenince:** Üç yıl bekledik, üç gün kaldı. Çok şükür, üç gündü.
- **Kızınca:** Bana kızın, ona kızmayın.

#### 82. Sıtkı Yeniler

`id: lit_sitki_yeniler` · **Esin:** Sitnikov (Babalar ve Oğullar)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM
- **Yaş:** 24 · **İş, yer:** Her akımın ilk takipçisi
- **Kitaptaki hâli:** Bazarov’un ‘öğrencisi’ geçinen, gülünç sahte ilerici.
- **Huyu:** özenti, neşeli, içi boş
- **Konuşması:** Başkasının cümlesini iki gün sonra kendi söyler
- **İster:** Fotoğrafta öne çıkmak · **Korkar:** Babasının meyhanesinin duyulması
- **Sırrı:** Bütün fikirleri ödünç
- **Görev:** Bir fikri gerçekten kendisi bulsun
- **Eşya:** Boş kapaklı kitap · **Bağlı:** Bahadır
- **Tanışma:** Ben de tam onu diyecektim! Yani dedim sayılır.
- **Güvenince:** Babamın meyhanesi var. Lütfen “ağırlama sektörü” de.
- **Kızınca:** Beni hafife alıyorsun. Bunu da biri söylemişti, yazdım.

**Yan karakterler**

- **Arkın** (esin: Arkadi Nikolayeviç Kirsanov): arkadaşının fikirlerini tekrar eden, sonra kendi sesini bulan genç
- **Nail Arkın** (esin: Nikolay Petroviç Kirsanov): çiftliği modernleştirip batıran, viyolonsel çalan baba
- **Fehime** (esin: Feniçka (Fedosya Nikolayevna)): evin kenarında duran, sonunda sofraya oturan genç anne
- **Katife Odin** (esin: Katya (Katerina Sergeyevna)): ablasının gölgesinde sessizce karar veren kız kardeş (18+)
- **Arife Nine** (esin: Arina Vlasyevna): her uğursuzluğa inanan, oğlunun sevdiği yemeği ezbere bilen anne
- **Evdoksiya Hanım** (esin: Yevdoksiya Kukşina): üç dergi adıyla konuşma kuran, yalnızlığını saklayan aydın
- **Petek** (esin: Pyotr): “evet beyefendi” yerine “muhakkak” diyen modern uşak

### Faust — J.W. von Goethe (1808–1832)

#### 83. Prof. Faruk Ferman

`id: lit_prof_faruk_ferman` · **Esin:** Faust (Faust)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, FETRET, TC SIM
- **Yaş:** 58 · **İş, yer:** Her şeyi okumuş, hiçbir şeye doymamış hoca
- **Kitaptaki hâli:** Bilginin sınırlarına isyan eden, hayatın bütün deneyimlerini tatmak isteyen huzursuz bilgin; insanın sonsuz arayışının simgesi.
- **Huyu:** huzursuz, parlak, doymaz
- **Konuşması:** Soru sorar, cevabı beklemez
- **İster:** “Dur, ne güzelsin” diyeceği tek bir an · **Korkar:** Ömrünün bitip hiçbir şeyin bitmemesi
- **Sırrı:** Bir anlaşma imzaladı
- **Görev:** Sözleşmenin küçük yazılarını oku
- **Eşya:** Kırmızı mürekkepli kâğıt · **Bağlı:** Mefisto, Vakıf
- **Tanışma:** Felsefe okudum, hukuk okudum, tıp okudum. Geldiğim yer başladığım yer.
- **Güvenince:** Bende iki kişi var. Biri gitmek istiyor, öteki de. Ayrı yönlere.
- **Kızınca:** Bana yeter deme! O kelime yüzünden buradayım.

#### 84. Mefisto, Mahir Efendi

`id: lit_mefisto` · **Esin:** Mefistofeles (Faust)

- **Oyunlar:** Çete Savaşları, Racon Manager, SOCIAL ENGINE, TC SIM: Boardworld, Hanedanian
- **Yaş:** yaşı belirsiz · **İş, yer:** Nereden geldiği belirsiz komisyoncu
- **Kitaptaki hâli:** Alaycı, esprili ve zeki şeytan; kendini “hep kötülüğü isteyen ama hep iyilik yapan gücün bir parçası” olarak tanıtır.
- **Huyu:** esprili, kibar, sabırlı · **Hanedanian huy anahtarı:** `hatip`
- **Konuşması:** Hep razı eder, hiç zorlamaz
- **İster:** Bir kişinin kendi isteğiyle hayır dememesi · **Korkar:** Sıkılmak
- **Sırrı:** Eşikteki küçük bir işaret yüzünden bazı evlerden çıkamıyor
- **Görev:** Her isteğini yapar; üç istekten sonra bedeli çıkar. Bedeli önceden sezdir
- **Eşya:** Hiç kurumayan kalem · **Bağlı:** Faruk
- **Tanışma:** Ben mi? Hep hayır diyenlerin temsilcisiyim. Size evet diyeceğim.
- **Güvenince:** Kötülük isterim, iyilik çıkar. Mesleğin cilvesi.
- **Kızınca:** Kapıyı ben açmadım. Ben yalnızca tokmağı parlattım.

#### 85. Vakıf Notçu

`id: lit_vakif_notcu` · **Esin:** Wagner (Faust)

- **Oyunlar:** SOCIAL ENGINE, TC SIM, TC SIM: Boardworld
- **Yaş:** 30 · **İş, yer:** Hocanın asistanı, kütüphaneden çıkmayan
- **Kitaptaki hâli:** Faust’un kitaplara gömülü, kuru öğrencisi; ikinci bölümde Homunculus’u yaratır.
- **Huyu:** titiz, kuru, hayran
- **Konuşması:** Dipnotla konuşur
- **İster:** Şişede bir şey yaratmak · **Korkar:** Dışarısı
- **Sırrı:** Kavanozunda konuşan küçük bir şey var
- **Görev:** Kavanozdaki sesle konuş
- **Eşya:** Işıldayan kavanoz · **Bağlı:** Faruk
- **Tanışma:** Çok şey biliyorum ama hepsini bilmek isterim. Tarihli ve sayfalı.
- **Güvenince:** Hocam dünyayı istedi. Ben kaynakçayı.
- **Kızınca:** Kitaba dokunmayın! Kahveli o el, kahveli!

#### 86. Feyzullah Dede ile Bergüzar Nine

`id: lit_feyzullah_dede_ile_berguzar_nine` · **Esin:** Philemon ve Baukis (Faust)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE, Racon Manager, Apartman
- **Yaş:** 79 · **İş, yer:** Projenin ortasında kalan son ev
- **Kitaptaki hâli:** Faust’un projesinin önünde duran, Mefistofeles’in adamlarınca ölüme sürüklenen yaşlı çift.
- **Huyu:** misafirperver, inatçı, birbirine bağlı
- **Konuşması:** Cümleyi biri başlatır, öteki bitirir
- **İster:** Aynı gün, aynı çınarın altında ölmek · **Korkar:** Ayrı düşmek
- **Sırrı:** Kapıları hiçbir gece kilitli olmadı
- **Görev:** Evi yıktırma, yerinden etme ya da müteahhidin adamını durdur
- **Eşya:** Çan ipi · **Bağlı:** Faruk
- **Tanışma:** Gir oğlum, kapı açık. Kapı zaten hep...
- **Güvenince:** ...açık. Kilidini de kaybettik, aramadık.
- **Kızınca:** Para değil bu evladım, çınar. Çınar taşınmaz.

**Yan karakterler**

- **Marziye Komşu** (esin: Marthe): kocasının öldüğüne belge isteyen, bu arada yenisine bakan dul
- **Vâlâ Çavuş** (esin: Valentin): kardeşinin adı için kavgaya giren asker
- **Kavanozdaki Ses** (esin: Homunculus): insan olmak isteyen küçük yapay zekâ
- **Evren Uçan** (esin: Euphorion): yüksekten korkmayan, korkması gereken genç dağcı

**Özel durum**

- Gretchen (Margarete): ALMA. Kitapta çok genç (on dört yaş çevresi) ve hikâyesi istismar içeriyor; oyuna alınmaz.
- Helena: TEKRAR. Helin kartında (36. kitap).

### Gurur ve Önyargı — Jane Austen (1813)

#### 87. Elvan Benli

`id: lit_elvan_benli` · **Esin:** Elizabeth Bennet (Gurur ve Önyargı)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, TC SIM: Boardworld, Apartman
- **Yaş:** 21 · **İş, yer:** Beş kızın ikincisi, dili kıvrak
- **Kitaptaki hâli:** İkinci kız; zeki, esprili, bağımsız, insanları çabuk yargılayan ve önyargılarıyla yüzleşip olgunlaşan kahraman.
- **Huyu:** esprili, bağımsız, çabuk yargılayan
- **Konuşması:** Karşısındakinin lafını geri verir
- **İster:** Saygı duyacağı biri · **Korkar:** Yanılmak
- **Sırrı:** Birini tek akşamda yanlış tanıdı, düzeltmeye utanıyor
- **Görev:** Bir mektubu ona ikinci kez okut
- **Eşya:** Çamurlu etek ucu · **Bağlı:** Derviş, Cemile
- **Tanışma:** Gururunuzu affederdim. Benimkine basmasaydınız.
- **Güvenince:** O mektubu okuyana kadar kendimi hiç tanımıyormuşum.
- **Kızınca:** Beni korkutmaya kalkan, cesaretimi arttırıyor. Devam edin.

#### 88. Derviş Pembeli

`id: lit_dervis_pembeli` · **Esin:** Fitzwilliam Darcy (Gurur ve Önyargı)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, TC SIM: Boardworld, TC SIM
- **Yaş:** 28 · **İş, yer:** Büyük arazinin sahibi, davetlerin köşede duranı
- **Kitaptaki hâli:** Pemberley’nin sahibi, yılda on bin sterlin geliri olan zengin beyefendi; kibirli ve çekingen görünen, ama dürüst ve cömert olduğu ortaya çıkan adam.
- **Huyu:** mesafeli, dürüst, gizlice cömert
- **Konuşması:** Gerektiğinden az söyler, sonra çok söyler
- **İster:** Bir kişinin fikrinin değişmesi · **Korkar:** Topluluk içinde konuşmak
- **Sırrı:** Ailenin borcunu kapattı, kimseye söyletmedi
- **Görev:** Gizli yardımını ortaya çıkar ya da sırrını koru
- **Eşya:** Uzun bir mektup · **Bağlı:** Elvan, Vahit
- **Tanışma:** Dans etmem. Edersem de konuşmam. İkisini de denemeyin.
- **Güvenince:** İlk söylediğim cümle hayatımın en kötü cümlesiydi.
- **Kızınca:** İyi niyetimi açıklamak zorunda kalmak, kötü niyetten yorucu.

#### 89. Bedrettin Benli

`id: lit_bedrettin_benli` · **Esin:** Bay Bennet (Gurur ve Önyargı)

- **Oyunlar:** Son Köy Manager, Apartman, SOCIAL ENGINE
- **Yaş:** 54 · **İş, yer:** Çalışma odasından çıkmayan baba
- **Kitaptaki hâli:** Alaycı, zeki, kitaplarına çekilmiş baba; ailesinin sorunlarından kaçmanın bedelini öder.
- **Huyu:** alaycı, zeki, sorumsuz
- **Konuşması:** Ciddi yüzle dalga geçer
- **İster:** Kapısının çalınmaması · **Korkar:** Bir gün haklı çıkmamak
- **Sırrı:** Kızları için hiç para biriktirmedi
- **Görev:** Onu odasından çıkarıp bir karar aldır
- **Eşya:** Okunmamış fatura ayracı · **Bağlı:** Elvan, Belma
- **Tanışma:** Karımın sinirlerine yirmi yıllık saygım var. Eski dostumuzdur.
- **Güvenince:** Bu işte suç benim. Merak etme, çabuk geçer.
- **Kızınca:** Kızgınım. Kapıyı kapatacağım. Yavaşça.

#### 90. Belma Benli

`id: lit_belma_benli` · **Esin:** Bayan Bennet (Gurur ve Önyargı)

- **Oyunlar:** Son Köy Manager, Apartman, SOCIAL ENGINE, TC SIM: Boardworld
- **Yaş:** 47 · **İş, yer:** Kızlarını evlendirme seferberliğinde
- **Kitaptaki hâli:** Kızlarını evlendirmekten başka bir şey düşünmeyen, sinirli, geveze anne.
- **Huyu:** telaşlı, geveze, iyi niyetli
- **Konuşması:** Haberi önce bağırır, sonra gizli olduğunu söyler
- **İster:** Beş düğün · **Korkar:** Evin elden gitmesi
- **Sırrı:** Ev miras yüzünden kuzene kalacak
- **Görev:** Köye yeni gelen kiracıyı tanıştır
- **Eşya:** Çeyiz listesi · **Bağlı:** Bedrettin, Elvan
- **Tanışma:** Bekârmış! Zenginmiş! Kiralamış! Sıralama önemli.
- **Güvenince:** Benim sinirimle dalga geçiyorlar. O sinir bu evi ayakta tutuyor.
- **Kızınca:** Kimse bana bir şey söylemiyor! Ben hepsini duydum ama!

#### 91. Vahit Kamacı

`id: lit_vahit_kamaci` · **Esin:** George Wickham (Gurur ve Önyargı)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, Çete Savaşları, Son Köy Manager
- **Yaş:** 29 · **İş, yer:** Yakışıklı, borçlu, herkesin yeni dostu
- **Kitaptaki hâli:** Yakışıklı, çekici, yalancı ve servet avcısı subay.
- **Huyu:** çekici, yalancı, kaçak
- **Konuşması:** İlk tanışmada mağdur hikâyesini anlatır
- **İster:** Zengin bir evlilik · **Korkar:** Alacaklıların buluşması
- **Sırrı:** Gittiği her yerde borç bırakmış
- **Görev:** Üç kasabada bıraktığı borçları birleştir
- **Eşya:** Ödenmemiş hesap destesi · **Bağlı:** Derviş
- **Tanışma:** Bunu herkese anlatmam. Size güvendim. (Üçüncü masaya da aynısı.)
- **Güvenince:** Bir kere doğruyu söyledim, kimse inanmadı. Vazgeçtim.
- **Kızınca:** Gitmem lazım. Tam şimdi. Arka kapı nerede?

#### 92. Kâşif Efendi

`id: lit_kasif_efendi` · **Esin:** Bay Collins (Gurur ve Önyargı)

- **Oyunlar:** Son Köy Manager, Apartman, TC SIM, TC SIM: Boardworld
- **Yaş:** 27 · **İş, yer:** Kuzen, mirasçı, törenlerin aranan sunucusu
- **Kitaptaki hâli:** Longbourn’un mirasçısı papaz; gülünç, dalkavuk ve kendini beğenmiş.
- **Huyu:** dalkavuk, kendinden emin, sıkıcı
- **Konuşması:** Hazırlanmış iltifat okur
- **İster:** Hamisinin onu övmesi · **Korkar:** Kısa cümle
- **Sırrı:** İltifatlarını aynada prova ediyor
- **Görev:** Evlenme teklifini reddet; reddi kabul ettir
- **Eşya:** İltifat defteri · **Bağlı:** Kamuran Hanım
- **Tanışma:** Leydimiz, yani Kamuran Hanım, merdivenimi bizzat beğendi.
- **Güvenince:** Reddetmeniz ne zarif! Kaçıncı ret evettir, ona göre bekleyeyim.
- **Kızınca:** Alınmadım. Alınmadığımı yazılı olarak da ileteceğim.

#### 93. Cemile Lüleci

`id: lit_cemile_luleci` · **Esin:** Charlotte Lucas (Gurur ve Önyargı)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE, TC SIM: Boardworld
- **Yaş:** 27 · **İş, yer:** Elvan'ın en yakın arkadaşı, gerçekçi
- **Kitaptaki hâli:** Elizabeth’in pratik ve akıllı arkadaşı; güvence için Collins’le evlenir.
- **Huyu:** akılcı, sakin, umudu küçük tutan
- **Konuşması:** Duyguyu hesap gibi anlatır
- **İster:** Kendi evi · **Korkar:** Ailesine yük olmak
- **Sırrı:** Mutlu değil, ama pişman da değil
- **Görev:** Evindeki tek huzurlu odayı neden seçtiğini anla
- **Eşya:** Ev planı · **Bağlı:** Elvan, Kâşif
- **Tanışma:** Romantik değilim, bilirsin. Rahat bir ev isterim.
- **Güvenince:** Kocam bahçeyi çok sever. Bahçeyi ona ben sevdirdim.
- **Kızınca:** Beni ayıplama. Senin seçeneğin vardı.

#### 94. Kamuran Burgaz

`id: lit_kamuran_burgaz` · **Esin:** Leydi Catherine de Bourgh (Gurur ve Önyargı)

- **Oyunlar:** Son Köy Manager, Apartman, Hanedanian, TC SIM
- **Yaş:** 63 · **İş, yer:** Bölgenin büyük toprak sahibi, herkesin danışmanı
- **Kitaptaki hâli:** Darcy’nin kibirli, buyurgan teyzesi.
- **Huyu:** buyurgan, kibirli, meraklı · **Hanedanian huy anahtarı:** `dikbasli`
- **Konuşması:** Soru sorar, cevabını da kendi verir
- **İster:** Yeğeninin onun seçtiğiyle evlenmesi · **Korkar:** Karşılık verilmesi
- **Sırrı:** Kimse bir kere bile ona hayır demedi
- **Görev:** Ona hayır de
- **Eşya:** Gümüş baston · **Bağlı:** Derviş, Kâşif
- **Tanışma:** Kaç yaşındasın, kaç kardeşsin, piyano çalar mısın? Otur.
- **Güvenince:** Öğrenseydim çok iyi çalardım. Öğrenmedim, yine de iyiyim.
- **Kızınca:** Böyle bir küstahlık! Tekrar et, yanlış duymuş olmayayım.

**Yan karakterler**

- **Ceylan Benli** (esin: Jane Bennet): herkesin iyi yanını gören, kendi üzüntüsünü saklayan abla
- **Çınar Bingöl** (esin: Charles Bingley): her daveti kabul eden, arkadaşı ne derse yapan neşeli zengin
- **Kıymet ile Mari Benli (18+)** (esin: Kitty, Mary): biri peşe takılan, biri her masaya öğüt koyan iki kardeş
- **Kâküllü Karolin** (esin: Caroline Bingley): iltifatının içine iğne saklayan rakip
- **Bahçıvangil çifti** (esin: Bay ve Bayan Gardiner): işleri düzgün, tek normal akrabalar
- **Albay Fethi Vilayet** (esin: Albay Fitzwilliam): ağzından önemli bilgi kaçıran nazik subay

**Özel durum**

- Lydia Bennet: ALMA. Kitapta on beş yaşında ve kandırılıp kaçırılıyor; oyuna alınmaz.
- Georgiana Darcy: ÇOCUK. Darcy'nin utangaç kız kardeşi; yalnız arka planda, piyano sesiyle.

### Paradise Lost — John Milton (1667)

**Yan karakterler**

- **Molok, Belyal ve Mamon** (esin: Moloch, Belial, Mammon): patronun üç danışmanı. Biri hep savaş, biri hep yarın, biri hep para der (yalnız adları esin)

**Özel durum**

- Şeytan (Satan, Lucifer): ALMA. Dinî figür; aynı rolü Mefisto (39. kitap) masalsı biçimde karşılar.
- Tanrı (Baba): ALMA. Kutsal; oyuna alınmaz.
- Oğul (Mesih): ALMA. Kutsal; oyuna alınmaz.
- Âdem: ALMA. Peygamber; oyuna alınmaz.
- Havva: ALMA. Kutsal kişi; oyuna alınmaz.
- Beelzebub: ALMA. Dinî figür; oyuna alınmaz.
- Günah ve Ölüm: ALMA. Dinî alegori; oyuna alınmaz.
- Raphael: ALMA. Melek; oyuna alınmaz.
- Mikail: ALMA. Melek; oyuna alınmaz.
- Cebrail (Gabriel): ALMA. Melek; oyuna alınmaz.
- Uriel: ALMA. Melek; oyuna alınmaz.
- Abdiel: ALMA. Melek; oyuna alınmaz.

### Savaş ve Barış — Lev Tolstoy (1869)

#### 95. Peker Bezirgân

`id: lit_peker_bezirgan` · **Esin:** Pierre Bezuhov (Savaş ve Barış)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM, Apartman
- **Yaş:** 27 · **İş, yer:** Aniden zengin olmuş, ne yapacağını bilmeyen
- **Kitaptaki hâli:** Kont Bezuhov’un gayrimeşru oğlu, sonra mirasçısı; iri yarı, gözlüklü, beceriksiz, iyi kalpli; Masonluk, hayırseverlik, savaş ve esaret içinden hayatın anlamını arayan kahraman.
- **Huyu:** iyi kalpli, dalgın, arayan
- **Konuşması:** Yanlış odaya girer, doğru soruyu sorar
- **İster:** Neden yaşadığını öğrenmek · **Korkar:** Kötülüğe alet olmak
- **Sırrı:** Mirasın yarısını bir dernek yedi
- **Görev:** Hayır işlerinin parasını denetle
- **Eşya:** Yanlış takılmış gözlük · **Bağlı:** Platon, Andaç
- **Tanışma:** Affedersiniz, bu benim evim mi? Yeni aldım da.
- **Güvenince:** Esirken yalnızca ekmek ve uyku vardı. Hiç bu kadar özgür olmadım.
- **Kızınca:** Beni öfkelendirme. İriyim, sonra çok üzülüyorum.

#### 96. Andaç Bolkan

`id: lit_andac_bolkan` · **Esin:** Prens Andrey Bolkonski (Savaş ve Barış)

- **Oyunlar:** SOCIAL ENGINE, TC SIM, Hanedanian, FETRET
- **Yaş:** 31 · **İş, yer:** Görevden ayrılmış yüzbaşı
- **Kitaptaki hâli:** Gururlu, zeki, cesur; şan ve anlam arayan, hayal kırıklıklarıyla olgunlaşan, Borodino’da yaralanıp bağışlayarak ölen aristokrat.
- **Huyu:** gururlu, zeki, kırılmış · **Hanedanian huy anahtarı:** `dikbasli`, `zeki`
- **Konuşması:** Soğuk başlar, gökyüzünden söz edince değişir
- **İster:** Anlamlı tek bir iş · **Korkar:** Affetmek
- **Sırrı:** Yıllar önce yere düştüğünde gökyüzünü gördü, unutamıyor
- **Görev:** Düşmanıyla aynı koğuşta uyandır; affetsin
- **Eşya:** Kurumuş meşe yaprağı · **Bağlı:** Nalan, Peker
- **Tanışma:** Şan mı? Onu bir kere yakından gördüm. Kısa boyluydu.
- **Güvenince:** O meşe öldü sanıyordum. Baharda yanıldığımı gördüm.
- **Kızınca:** Merhamet istemiyorum. Mesafe rica ediyorum.

#### 97. Nalan Rostan

`id: lit_nalan_rostan` · **Esin:** Nataşa Rostova (Savaş ve Barış)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, TC SIM: Boardworld
- **Yaş:** 20 · **İş, yer:** Şarkı söyleyen, düğünlerin canı
- **Kitaptaki hâli:** Rostovların canlı, coşkulu, duygusal kızı; hayatın ve sevginin kendisi; hatalarıyla olgunlaşıp Pierre’in karısı olan kadın.
- **Huyu:** canlı, coşkulu, yanılabilen
- **Konuşması:** Cümleyi bitirmeden güler
- **İster:** Herkesi aynı anda sevmek · **Korkar:** Boş geçen bir yıl
- **Sırrı:** Kaçacağı gece son anda durduruldu
- **Görev:** Yaralılar için evin eşyasını arabadan indirt
- **Eşya:** Dans ayakkabısı · **Bağlı:** Andaç, Peker
- **Tanışma:** Şu aya bak! Dizlerini tut, sık, uçarsın!
- **Güvenince:** Bir haftada bir ömrü bozdum. Ömür yine de bozulmadı.
- **Kızınca:** Eşyaları indirin! Araba insan taşır, halı değil!

#### 98. Vasıf Kurak

`id: lit_vasif_kurak` · **Esin:** Prens Vasili Kuragin (Savaş ve Barış)

- **Oyunlar:** TC SIM, Racon Manager, TC SIM: Boardworld
- **Yaş:** 60 · **İş, yer:** Davetlerin iş bitiricisi
- **Kitaptaki hâli:** Çıkarcı, kurnaz saray adamı.
- **Huyu:** çıkarcı, nazik, soğuk
- **Konuşması:** Kolunuzu aşağı çeker, kulağınıza söyler
- **İster:** Çocuklarını paralı evlendirmek · **Korkar:** Nüfuzunu boşa harcamak
- **Sırrı:** Bir vasiyeti yok etmeye çalıştı
- **Görev:** Vasiyetin çantasını ondan önce bul
- **Eşya:** İşlemeli evrak çantası · **Bağlı:** Peker
- **Tanışma:** Azizim, sizi oğlum gibi severim. Oğlumu da sevmem, orası ayrı.
- **Güvenince:** Nüfuz sermayedir. Herkese harcarsan sana kalmaz.
- **Kızınca:** Unutmuşum. Bu yaşta insan işine gelmeyeni unutuyor.

#### 99. Tuğrul Dolu

`id: lit_tugrul_dolu` · **Esin:** Fyodor Dolohov (Savaş ve Barış)

- **Oyunlar:** Çete Savaşları, Racon Manager, SOCIAL ENGINE
- **Yaş:** 30 · **İş, yer:** Kumarbaz, gözü kara, annesine düşkün
- **Kitaptaki hâli:** Cesur, acımasız, kumarbaz subay; Pierre’le düello eden, sonra partizan olan adam.
- **Huyu:** cesur, acımasız, bir yerde yumuşak
- **Konuşması:** Az tehdit, uzun bakış
- **İster:** Bir kez bütün kalbiyle inanmak · **Korkar:** Annesinin ne iş yaptığını öğrenmesi
- **Sırrı:** Yaşlı annesi ve kız kardeşi onu melek sanıyor
- **Görev:** Kumarda kaybettirdiği delikanlıyı kurtar
- **Eşya:** Pencere kenarında içilmiş bir şişe
- **Tanışma:** Üçüncü katın dışına oturur, içerim. Kim bahse giriyor?
- **Güvenince:** Annem duymasın. Gerisi duyabilir.
- **Kızınca:** Kırk üç. Seninle benim yaşım toplamı. Borcun o kadar bin.

#### 100. Kutlu Paşa

`id: lit_kutlu_pasa` · **Esin:** Mareşal Kutuzov (Savaş ve Barış)

- **Oyunlar:** Hanedanian, FETRET, TC SIM, Apartman
- **Yaş:** 67 · **İş, yer:** Toplantıda uyuyan, savaşı kazanan emekli paşa
- **Kitaptaki hâli:** Rus ordusunun yaşlı, bilge başkomutanı.
- **Huyu:** sabırlı, bilge, uykucu · **Hanedanian huy anahtarı:** `zeki`
- **Konuşması:** Esner; tek cümleyle bitirir
- **İster:** Kimsenin boş yere ölmemesi · **Korkar:** Acele eden subaylar
- **Sırrı:** Uyumuyor, dinliyor
- **Görev:** Kurulu saldırıdan vazgeçir: beklemek kazandırır
- **Eşya:** Tavuk budu · **Bağlı:** Andaç
- **Tanışma:** Hıı? Uyumuyordum. Planınız kötü, devam edin.
- **Güvenince:** Sabır ve zaman. İki eski askerim var, ikisi de bunlar.
- **Kızınca:** Saldırın diyenler önden buyursun.

#### 101. Platon Karataş

`id: lit_platon_karatas` · **Esin:** Platon Karatayev (Savaş ve Barış)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, Çete Savaşları, TC SIM
- **Yaş:** 50 · **İş, yer:** İnşaat amelesi, koğuşun neşesi
- **Kitaptaki hâli:** Pierre’in esarette tanıdığı, basit, neşeli, sevgi dolu köylü asker.
- **Huyu:** sade, sevecen, yuvarlak
- **Konuşması:** Atasözüyle uyur, atasözüyle uyanır
- **İster:** Yanındakinin karnının doyması · **Korkar:** Yok
- **Sırrı:** Başkasının suçu yüzünden yatmış, kızmamış
- **Görev:** Cezaevinde ondan bir hikâye dinle, son sözünü hatırla
- **Eşya:** Bir patates, biraz tuz · **Bağlı:** Peker
- **Tanışma:** Otur kardeş. Patates sıcak, tuzu bende.
- **Güvenince:** Bir saat dert, bir ömür hayat. Uyuyalım, sabah hafifler.
- **Kızınca:** Kızmam ben. Kızınca ekmek acı oluyor.

#### 102. Tahir Topçu

`id: lit_tahir_topcu` · **Esin:** Yüzbaşı Tuşin (Savaş ve Barış)

- **Oyunlar:** SOCIAL ENGINE, TC SIM, Son Köy Manager
- **Yaş:** 36 · **İş, yer:** İtfaiye amiri, kahraman olduğunu bilmeyen
- **Kitaptaki hâli:** Schöngrabern’in sessiz, mütevazı kahramanı topçu subayı.
- **Huyu:** mahcup, cesur, dalgın
- **Konuşması:** Amirinin önünde kekeler
- **İster:** Ekibinin eksiksiz dönmesi · **Korkar:** Azar
- **Sırrı:** Terk edilen noktayı tek başına tuttu, kimse yazmadı
- **Görev:** Haksız soruşturmada şahitlik et
- **Eşya:** Küçük pipo · **Bağlı:** Andaç
- **Tanışma:** Affedersiniz, çizmelerim yok, kuruyor. Yangın nerede?
- **Güvenince:** Destek gelmedi. Söylemedim, birinin başı yanmasın diye.
- **Kızınca:** Ben, şey, hayır efendim. Hayır. Bu sefer hayır.

**Yan karakterler**

- **Nikola Rostan** (esin: Nikolay Rostov): tek gecede kumarda aile servetini kaybeden, sonra ömrünce ödeyen subay
- **Mürvet Bolkan** (esin: Prenses Marya Bolkonskaya): kapısına gelen yolculara gizlice ekmek veren sabırlı kadın
- **Bolkan Paşa** (esin: Yaşlı Prens Nikolay Bolkonski): evde torna tezgâhı ve saatli disiplin; kızını sevdiğini son gün söyler
- **Suna** (esin: Sonya): fedakârlığı alışkanlık olmuş kuzen
- **İlyaz Bey ile Rosta Hanım** (esin: Kont İlya ve Kontes Rostova): yüz kişilik sofra kuran, parası bitmiş çift
- **Helen Kurak** (esin: Hélène Kuragina): susunca zeki sanılan davet yıldızı
- **Anıl Kurak** (esin: Anatol Kuragin): evli olduğunu söylemeyi unutan yakışıklı
- **Vasıl Denizci** (esin: Vasili Denisov): “r” harfini söyleyemeyen, askerini doyurmak için kanunu çiğneyen komutan
- **Boran Dural** (esin: Boris Drubetskoy): her tanışmayı kartvizite çeviren genç
- **Lizge** (esin: Küçük prenses Liza): kocasının önünde küçülen, herkesin sevdiği genç eş (geçmişte)

**Özel durum**

- Petya Rostov: ÇOCUK. Savaşa hevesli küçük kardeş; oyuna ancak 18+ gönüllü olarak.
- Napoléon: ALMA. Gerçek tarihî kişi; kurgu NPC olarak kullanılmaz.

### Anna Karenina — Lev Tolstoy (1877)

#### 103. Ayla Karen

`id: lit_ayla_karen` · **Esin:** Anna Arkadyevna Karenina (Anna Karenina)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM
- **Yaş:** 29 · **İş, yer:** Bakan yardımcısının eşi, şehrin en çok bakılanı
- **Kitaptaki hâli:** Güzel, zeki, canlı, sevgi dolu; aşkı için toplumun kurallarını çiğneyen ve bunun bedelini yalnız ödeyen kadın.
- **Huyu:** canlı, dürüst, köşeye sıkışan
- **Konuşması:** Gözleriyle konuşur, dudağıyla düzeltir
- **İster:** Oğlunu görmek · **Korkar:** Kapıların kapanması
- **Sırrı:** Çift hayatını artık saklamak istemiyor
- **Görev:** Oğlunun doğum gününde eve gizlice girmesine yardım et. Hikâye yeni bir şehirde yeni bir hayatla bitebilir
- **Eşya:** Oyuncak dolu çanta · **Bağlı:** Kâzım, Vural
- **Tanışma:** Trende tanıştık. Annesinden söz ediyordu, ben oğlumdan.
- **Güvenince:** Suçluyum. Ama yaşıyorum. Bunu affetmiyorlar.
- **Kızınca:** Bana bakmayın. Ya da bakın, ama selam verin.

#### 104. Vural Seyis

`id: lit_vural_seyis` · **Esin:** Kont Aleksey Kiriloviç Vronski (Anna Karenina)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld
- **Yaş:** 28 · **İş, yer:** Binici, zengin, iyi niyetli
- **Kitaptaki hâli:** Zengin, yakışıklı süvari subayı; Anna’yı içtenlikle sever ama onun bütün dünyası olmayı kaldıramaz.
- **Huyu:** gösterişli, cömert, dar ufuklu
- **Konuşması:** Net, askerce
- **İster:** Ayla'nın mutlu olması · **Korkar:** Yapacak işinin kalmaması
- **Sırrı:** Yarışta tek bir yanlış hareketle atını kaybetti
- **Görev:** At yarışında ona doğru zamanı söyle
- **Eşya:** Kırık kamçı · **Bağlı:** Ayla
- **Tanışma:** Bir bilet daha aldım. Aynı trene.
- **Güvenince:** Her şeyi bıraktım. O da bıraktığımı hiç unutmadı.
- **Kızınca:** Kimse onun hakkında konuşmaz. Benim yanımda konuşmaz.

#### 105. Kâzım Karen

`id: lit_kazim_karen` · **Esin:** Aleksey Aleksandroviç Karenin (Anna Karenina)

- **Oyunlar:** TC SIM, SOCIAL ENGINE
- **Yaş:** 49 · **İş, yer:** Üst düzey bürokrat
- **Kitaptaki hâli:** Anna’nın kocası; soğuk, düzenli, kuralcı yüksek bürokrat; bir an için yüce bir bağışlayıcılığa ulaşan ama sonra mistisizme sığınan adam.
- **Huyu:** düzenli, soğuk, bir kez büyük
- **Konuşması:** Madde madde konuşur, parmak çıtlatır
- **İster:** Usule uygun bir hayat · **Korkar:** Gülünç duruma düşmek
- **Sırrı:** Hasta yatağının başında bağışladı, sonra utandı
- **Görev:** Oğlu için bir kez usulsüz davranmasını sağla
- **Eşya:** Numaralı dosya · **Bağlı:** Ayla
- **Tanışma:** Üç maddeyle açıklayacağım. Birincisi, sesinizi alçaltın.
- **Güvenince:** Bağışladım. Hayatımda usulsüz yaptığım tek iyi şey.
- **Kızınca:** Duygularınız dilekçe ekine konulmamış. Eksik evrak.

#### 106. Lütfü Toprak

`id: lit_lutfu_toprak` · **Esin:** Konstantin Dmitriç Levin (Anna Karenina)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE, TC SIM
- **Yaş:** 33 · **İş, yer:** Çiftçi, tarlada düşünür
- **Kitaptaki hâli:** Tolstoy’un kendi yüzünü taşıyan, dürüst, düşünceli, kır hayatına bağlı toprak sahibi; hayatın anlamını arayan.
- **Huyu:** dürüst, sıkılgan, öfkesi çabuk
- **Konuşması:** Şehirde beceriksiz, tarlada akıcı
- **İster:** Emeğin karşılığı ve bir yuva · **Korkar:** Ölüm düşüncesi
- **Sırrı:** Defterini nişanlısına okuttu, pişman oldu
- **Görev:** Bir gün onunla ekin biç
- **Eşya:** Bileylenmiş tırpan · **Bağlı:** Kıymet
- **Tanışma:** Şehir mi? Elim ne işe yarayacağını bilemiyor orada.
- **Güvenince:** Kırk ikinci sırada düşünmeyi bıraktım. O kadar iyiydim.
- **Kızınca:** Komisyon kurmuşsunuz. Buğday komisyonla çıkmıyor!

#### 107. Sefa Oben

`id: lit_sefa_oben` · **Esin:** Stepan Arkadyiç Oblonski (Stiva) (Anna Karenina)

- **Oyunlar:** TC SIM, SOCIAL ENGINE, TC SIM: Boardworld, Apartman
- **Yaş:** 34 · **İş, yer:** Müdür, sofraların neşesi
- **Kitaptaki hâli:** Anna’nın ağabeyi; sevimli, keyfine düşkün, sorumsuz, herkesin sevdiği memur.
- **Huyu:** sevimli, sorumsuz, cömert
- **Konuşması:** Önce yemek söyler, sonra dert dinler
- **İster:** Güzel bir akşam · **Korkar:** Eve dönüş
- **Sırrı:** Karısının ormanını sattı
- **Görev:** Eşiyle barıştır: özürün gerçek olsun
- **Eşya:** Lokanta fişi destesi · **Bağlı:** Dürdane, Ayla
- **Tanışma:** İstiridye mi, dert mi? İkisi de taze.
- **Güvenince:** Suçluyum ama kabahatim yok. Bu nasıl oluyor, ben de çözemedim.
- **Kızınca:** Kızma, hazmın bozulur. Tatlı söyleyelim.

#### 108. Dürdane Oben

`id: lit_durdane_oben` · **Esin:** Darya Aleksandrovna (Dolly) (Anna Karenina)

- **Oyunlar:** Apartman, SOCIAL ENGINE, Son Köy Manager
- **Yaş:** 33 · **İş, yer:** Altı çocuk, bir maaş, bir koca
- **Kitaptaki hâli:** Stiva’nın karısı; çocuklarına adanmış, yorgun, aldatılmış ama ailesini ayakta tutan kadın.
- **Huyu:** yorgun, merhametli, sağlam
- **Konuşması:** Cümlesini çocuk böler
- **İster:** Bir öğleden sonra sessizlik · **Korkar:** Çocukların ayakkabısı
- **Sırrı:** Bir gün arabada kendi hayatını düşündü, kimseye söylemedi
- **Görev:** Çocuklara bir gün bak
- **Eşya:** Yamalı bebek ceketi · **Bağlı:** Sefa
- **Tanışma:** Bir dakika, kaynıyor. Ne diyordun? Bir dakika, ağlıyor.
- **Güvenince:** Herkes ne kadar iyi idare ettiğimi söylüyor. Yardım eden yok.
- **Kızınca:** Affettim dedim. Unuttum demedim.

**Yan karakterler**

- **Kitiyana Şerbet** (esin: Kitty Şçerbatskaya): ilk balosunda kalbi kırılan, sonra bakım işinde kendini bulan genç kadın
- **Naki Toprak** (esin: Nikolay Levin): kardeşini hem kovan hem çağıran hasta ağabey
- **Serkan Koz** (esin: Sergey İvanoviç Koznışev): köylü üzerine kitap yazan, köylüyle konuşamayan aydın
- **Lidya Hanım** (esin: Kontes Lidiya İvanovna): yardımını denetime çeviren dernek başkanı
- **Betül Tver** (esin: Prenses Betsi Tverskaya): herkesin ilişkisini bilen, kapısını ilk kapatan cemiyet hanımı
- **Varlık** (esin: Varenka): hastalara bakan, evlenme teklifi mantar sohbetiyle kaçan genç kadın
- **Agâfe Nine** (esin: Agafya Mihaylovna): efendisinin en gizli derdini reçel kaynatırken çözen kâhya
- **Yavuz Vin** (esin: Yaşvin): her şeyini kumarda oynayan, arkadaşını hiç oynamayan adam
- **Ressam Mihail Mutlu** (esin: Ressam Mihaylov): övgüye aç, alıcısına kızgın usta
- **Vasken Şık** (esin: Vasenka Veslovski): yanlış evde yanlış kişiye iltifat eden konuk
- **Rençber Fedai** (esin: Fyodor): iki cümlede herkesin sorusunu cevaplayan köylü

**Özel durum**

- Seryoja: ÇOCUK. Annesini bekleyen oğul; yalnız Ayla'nın doğum günü görevinde, saygıyla.

### Kayıp Zamanın İzinde — Marcel Proust (1913–1927)

#### 109. Suvan Bey

`id: lit_suvan_bey` · **Esin:** Charles Swann (Kayıp Zamanın İzinde)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM
- **Yaş:** 45 · **İş, yer:** Sanat koleksiyoncusu, kıskanç nişanlı
- **Kitaptaki hâli:** Zarif, kültürlü, zengin Yahudi asıllı sosyete adamı; Odette’e tutkuyla bağlanan ve onunla evlenen adam.
- **Huyu:** zarif, bilgili, tutkuya yenik
- **Konuşması:** Önemli bir şey söylerken tırnak içine alır
- **İster:** Bir melodiyi bir daha duymak · **Korkar:** Nerede olduğunu bilmediği akşamlar
- **Sırrı:** Yanlış evin penceresini çaldı
- **Görev:** Kıskandığı kadının gerçekten nerede olduğunu bul
- **Eşya:** Beş notalık melodi · **Bağlı:** Odet
- **Tanışma:** O ezgiyi duydunuz mu? Yok, bir şey değil. Kapı çaldı sandım.
- **Güvenince:** Hayatımın yıllarını tipim olmayan biri için harcadım.
- **Kızınca:** Şaka yaptım. Şakadan başka bir şey yapmam ben.

#### 110. Odet Krizan

`id: lit_odet_krizan` · **Esin:** Odette de Crécy (Madame Swann) (Kayıp Zamanın İzinde)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, Çete Savaşları
- **Yaş:** 33 · **İş, yer:** Zarafetini iş bilen kadın
- **Kitaptaki hâli:** Hafifmeşrep, zarif, giderek yükselen kadın; önce Swann’ın, sonra Forcheville’in karısı, sonunda Guermantes Dükü’nün metresi.
- **Huyu:** çekici, hesaplı, yükselen
- **Konuşması:** Araya yabancı kelime atar
- **İster:** Kapanmayan kapılar · **Korkar:** Eski yılların açılması
- **Sırrı:** Üç ayrı adla üç fotoğrafı var
- **Görev:** Eski fotoğraftaki kadının kim olduğunu bul
- **Eşya:** Orkide iğnesi · **Bağlı:** Suvan
- **Tanışma:** Darling, çay mı? Sütlü. Öylesi şık.
- **Güvenince:** Beni herkes kendi hayaliyle karıştırdı. Düzeltmedim.
- **Kızınca:** O fotoğraf ben değilim. Işık benzetmiş.

#### 111. Verda Hanım

`id: lit_verda_hanim` · **Esin:** Madame Verdurin (Kayıp Zamanın İzinde)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, Apartman, TC SIM
- **Yaş:** 55 · **İş, yer:** Haftalık davetin mutlak hükümdarı
- **Kitaptaki hâli:** Kendini sanatın koruyucusu sanan, ‘küçük çekirdeğini’ zorbalıkla yöneten burjuva salon sahibesi; sonunda Guermantes Prensesi olan kadın.
- **Huyu:** zorba, sanatsever, kıskanç
- **Konuşması:** Gülerken yüzünü kapatır, güldüğünü sayarsınız
- **İster:** Çevresinin hiç eksilmemesi · **Korkar:** “Sıkıcılar”
- **Sırrı:** Yokluğunu kurduğu dostları gizlice geri çağırıyor
- **Görev:** Davetten kovulan birini geri aldır
- **Eşya:** Yüksek ayaklı iskemle · **Bağlı:** Suvan, Odet
- **Tanışma:** Çarşamba bizde. Gelmezseniz perşembe hiç olmamış sayılırsınız.
- **Güvenince:** Beni davet etmeyenlere sıkıcı diyorum. Uzun liste.
- **Kızınca:** O artık çok sıkıcı biri. Dün karar verdim.

#### 112. Leyal Teyze

`id: lit_leyal_teyze` · **Esin:** Léonie teyze (Kayıp Zamanın İzinde)

- **Oyunlar:** Apartman, SOCIAL ENGINE, Son Köy Manager
- **Yaş:** 66 · **İş, yer:** Yatağından sokağı yöneten teyze
- **Kitaptaki hâli:** Combray’de yatağından çıkmayan hastalık hastası teyze.
- **Huyu:** meraklı, vehimli, tatlı
- **Konuşması:** Tanımadığı köpeği iki gün konuşur
- **İster:** Sokaktan geçen herkesin kim olduğunu bilmek · **Korkar:** İyileşmek
- **Sırrı:** Hasta değil, yatağın manzarası güzel
- **Görev:** Sokaktan geçen yabancının kim olduğunu öğren, ona anlat
- **Eşya:** Ihlamur ve küçük kek · **Bağlı:** Firuze
- **Tanışma:** Kapının önünden bir köpek geçti. Bizim köpek değil. Kimin?
- **Güvenince:** Kalksam yürürüm. Ama o zaman kim bakacak pencereden?
- **Kızınca:** Uyumadım! Yazın bunu: hiç uyumadım.

#### 113. Firuze Kadın

`id: lit_firuze_kadin` · **Esin:** Françoise (Kayıp Zamanın İzinde)

- **Oyunlar:** Apartman, SOCIAL ENGINE, Son Köy Manager
- **Yaş:** 58 · **İş, yer:** Evin aşçısı ve gerçek yöneticisi
- **Kitaptaki hâli:** Ailenin sadık, sert, kendine özgü kuralları olan hizmetçisi.
- **Huyu:** sadık, sert, kendi yasaları olan
- **Konuşması:** Haberi yanlış, yorumu doğru verir
- **İster:** Yemeğin zamanında yenmesi · **Korkar:** Yeni yardımcı
- **Sırrı:** Sevmediği çırağa bir ay kuşkonmaz ayıklattı
- **Görev:** Mutfaktan bir çırağı kurtar
- **Eşya:** Kapağı mühürlü tencere · **Bağlı:** Leyal Teyze
- **Tanışma:** Efendi yazı yazıyor. Yani uyuyor. Girmeyin.
- **Güvenince:** Acıyı kitapta okuyunca ağlarım. Yanımda olunca söylenirim.
- **Kızınca:** Benim mutfağımda benim kanunum. İtiraz sofraya.

#### 114. Nurhan Sefir

`id: lit_nurhan_sefir` · **Esin:** Marquis de Norpois (Kayıp Zamanın İzinde)

- **Oyunlar:** TC SIM, TC SIM: Boardworld, Apartman
- **Yaş:** 69 · **İş, yer:** Emekli büyükelçi
- **Kitaptaki hâli:** Kendini beğenmiş, klişelerle konuşan diplomat.
- **Huyu:** kalıpçı, kendinden memnun, tedbirli
- **Konuşması:** On dakika konuşur, hiçbir şey söylemez
- **İster:** Danışılmak · **Korkar:** Net bir soru
- **Sırrı:** Her iki tarafa da aynı raporu yazdı
- **Görev:** Ondan tek kelimelik bir cevap al
- **Eşya:** Kurdeleli nişan · **Bağlı:** Verda
- **Tanışma:** Konu hassastır. Hassas olduğu için de konudur.
- **Güvenince:** Kırk yılda bir kere evet dedim. Hâlâ düzeltiyorlar.
- **Kızınca:** Bu soruyu hiç duymamış olmayı tercih ederdim. Etmiş sayın.

**Yan karakterler**

- **Yazar Adayı Marsel** (esin: Anlatıcı (Marcel)): yıllardır ilk cümleyi arayan genç
- **Jilber Suvan** (esin: Gilberte Swann): bir bakışını otuz yıl sonra açıklayan çocukluk aşkı (yetişkin)
- **Albertin** (esin: Albertine Simonet): bisikletli, her soruya üç ayrı cevabı olan genç kadın (18+)
- **Rober Aydın** (esin: Robert de Saint-Loup): arkadaşına paltosunu masaların üstünden yürüyüp getiren subay
- **Baron Şarlo** (esin: Baron de Charlus (Palamède)): soyağacını ezbere sayan, kibirli ve yalnız ihtiyar
- **Oryan Hanım** (esin: Oriane, Guermantes Düşesi): kırmızı ayakkabısını, kötü bir haberden daha çok düşünen düşes
- **Besim Bey** (esin: Basin, Guermantes Dükü): davete geç kalmamak için ölüm haberini duymazdan gelen koca
- **Marsel'in büyükannesi** (esin: Büyükanne): yağmurda bahçede yürüyen, her şeyin sadesini seven kadın
- **Marsel'in annesi** (esin: Anne): iyi geceler demek için merdiven çıkan kadın
- **Elistar Usta** (esin: Elstir): denizi karaya, karayı denize benzeten ressam
- **Bertuğ Bey** (esin: Bergotte): bir tablodaki küçük sarı duvar için evden çıkan yazar
- **Vahdet Hoca** (esin: Vinteuil): kimsenin bilmediği büyük bir beste yazmış mahalle piyano öğretmeni
- **Belig Blok** (esin: Bloch): herkesi düzeltip kendisi yanlış bilen okul arkadaşı
- **Rahşan** (esin: Rachel): önce kimsenin tanımadığı, sonra herkesin alkışladığı oyuncu
- **Berma Hanım** (esin: Berma): çıkmamak için hasta, çıkınca büyüleyen eski tiyatro devi

### Vicar of Wakefield — Oliver Goldsmith (1766)

#### 115. Rahmi Hoca

`id: lit_rahmi_hoca` · **Esin:** Dr. Primrose (Vicar of Wakefield)

- **Oyunlar:** Son Köy Manager, Apartman, SOCIAL ENGINE
- **Yaş:** 58 · **İş, yer:** Her şeyini kaybedip şükreden imam
- **Kitaptaki hâli:** Anlatıcı; iyi niyetli, saf, biraz kibirli, felaketlere sabırla katlanan Wakefield papazı. Karısı ona ‘Charles’ der.
- **Huyu:** iyimser, saf, sabırlı
- **Konuşması:** Felaketi bile hayra yorar
- **İster:** Ailesinin aynı çatı altında olması · **Korkar:** Kibrinin farkına varmak
- **Sırrı:** Bir tartışmayı kazanmak için düğünü bozdu
- **Görev:** Yangın gecesi iki küçük çocuğu çıkar
- **Eşya:** Yanık köşeli kitap · **Bağlı:** Cenap, Barçın
- **Tanışma:** Evimiz yandı, elhamdülillah hava güzel.
- **Güvenince:** En büyük günahım haklı olmayı sevmem.
- **Kızınca:** Sabrediyorum. Bakma, sabrın sesi böyle çıkar.

#### 116. Barçın Bey

`id: lit_barcin_bey` · **Esin:** Bay Burchell (Vicar of Wakefield)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE, Apartman
- **Yaş:** 30 · **İş, yer:** Yoksul sanılan, aslında arazinin sahibi
- **Kitaptaki hâli:** Yoksul ve tuhaf görünen bilge dost; aslında Sir William Thornhill.
- **Huyu:** dobra, iyi, sınayan
- **Konuşması:** Boş lafa “palavra!” der
- **İster:** Parasız sevilmek · **Korkar:** Adını söyleyince herkesin değişmesi
- **Sırrı:** Bütün vadinin tapusu onda
- **Görev:** Kim olduğunu anlamadan ona iyi davran
- **Eşya:** Eski palto · **Bağlı:** Rahmi
- **Tanışma:** Karnım aç, sohbetim iyi. Takas eder misiniz?
- **Güvenince:** Zenginken herkes gülüyordu. Şakalarım aynı, gülen yok.
- **Kızınca:** Palavra!

#### 117. Cenap Cinfikir

`id: lit_cenap_cinfikir` · **Esin:** Ephraim Jenkinson (Vicar of Wakefield)

- **Oyunlar:** Çete Savaşları, Son Köy Manager, SOCIAL ENGINE, Racon Manager
- **Yaş:** 61 · **İş, yer:** Bilge kılığında panayır dolandırıcısı
- **Kitaptaki hâli:** Papazı da Moses’ı da dolandıran, sonra hapishanede ona yardım eden sevimli dolandırıcı.
- **Huyu:** sevimli, hünerli, sonunda dürüst
- **Konuşması:** Hep aynı bilgece nutku atar
- **İster:** Bir kez kandırmadan sevilmek · **Korkar:** Aynı nutku iki kez aynı kişiye atmak
- **Sırrı:** Aynı aileyi iki kere dolandırdı, sonra kurtardı
- **Görev:** Bir gros yeşil gözlük karşılığında ne aldığını geri ver
- **Eşya:** Yeşil gözlük kutusu · **Bağlı:** Rahmi
- **Tanışma:** Evrenin yaratılışı üzerine düşünür müsünüz? Bu arada at satıyor musunuz?
- **Güvenince:** Kırk yıl kandırdım, hep fakir kaldım. Dürüstler zengin oldu.
- **Kızınca:** Tuzağı ben kurdum, çözümü de bende. Ücretsiz, alış artık.

**Yan karakterler**

- **Debbağ Hanım** (esin: Deborah Primrose): altı tabak misafire yedi çeşit çıkaran, kızlarını zengine yakıştıran anne
- **Görkem Hoca** (esin: George): her şehirde yeni meslek deneyip aç kalan büyük oğul
- **Olcay** (esin: Olivia): kandırılan, dönünce kapısı açık bulunan büyük kız (yetişkin)
- **Sevgi** (esin: Sophia): iki kez ölümden kurtarılan, kurtarıcısını yoksul sanan kız kardeş (yetişkin)
- **Musa Kitap** (esin: Moses): atı satıp yerine yeşil gözlük alan ikinci oğul
- **Toygar Dikenli** (esin: Squire Thornhill): sahte nikâhla insan kandıran genç arazi sahibi; amcası hepsini biliyor
- **Arzu Vilmut** (esin: Arabella Wilmot): serveti kaybolunca kimin kalacağını öğrenen nişanlı
- **Vilmut Bey** (esin: Bay Wilmot): dördüncü düğününe hazırlanan, çeyizi sayan baba
- **Bleri Hanım ile Miss Şekerci** (esin: Lady Blarney ve Miss Skeggs): kiralık elbiseyle soylu numarası yapan iki kadın
- **Çiftçi Veli** (esin: Çiftçi Williams): sevdiği kızın kararını bekleyen dürüst komşu
- **Timuçin Bakır** (esin: Timothy Baxter): para karşılığı kaçırma işi alan, kolay çözülen adam

**Özel durum**

- Dick ve Bill: ÇOCUK. Ailenin iki küçüğü; yalnız yangın kurtarma görevinde.

### Kırmızı ve Siyah — Stendhal (1830)

#### 118. Celâsun Soral

`id: lit_celasun_soral` · **Esin:** Julien Sorel (Kırmızı ve Siyah)

- **Oyunlar:** SOCIAL ENGINE, TC SIM, TC SIM: Boardworld, Racon Manager
- **Yaş:** 22 · **İş, yer:** Marangozun okumuş oğlu, özel öğretmen
- **Kitaptaki hâli:** Verrières’li kereste ustasının narin, zeki, Napolyon hayranı oğlu; Latince İncil’i ezbere bilir, yükselmek için önce kiliseyi, sonra aristokrasiyi seçer; gururu ve tutkusu onu hem yüceltir hem yıkar.
- **Huyu:** hırslı, gururlu, tetikte
- **Konuşması:** İçinden kendine emir verir
- **İster:** Doğduğu yerden yukarısı · **Korkar:** Merhamet edilmek
- **Sırrı:** Yastığının altında bir portre saklıyor, bulunursa işi biter
- **Görev:** Portreyi evdekilerden önce bul
- **Eşya:** Saklı portre · **Bağlı:** Güher, Valid
- **Tanışma:** Bana hizmetçi gibi davranırsanız giderim. Bavulum küçük, hazır.
- **Güvenince:** Hep rol yaptım. Bir tek o bahçede yapmadım.
- **Kızınca:** Beni yargılayanlar aramızda bir tek marangoz bile yok.

#### 119. Güher Lamal

`id: lit_guher_lamal` · **Esin:** Mathilde de La Mole (Kırmızı ve Siyah)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM, Hanedanian
- **Yaş:** 20 · **İş, yer:** Köklü ailenin sıkılan kızı
- **Kitaptaki hâli:** Markinin gururlu, zeki, romantik kızı; atası Boniface’in efsanesiyle yaşar, Julien’de büyük bir adam görmek ister.
- **Huyu:** romantik, kibirli, cesur · **Hanedanian huy anahtarı:** `dikbasli`, `yigit`
- **Konuşması:** Tarihten örnek verir
- **İster:** Büyük bir hikâye yaşamak · **Korkar:** Sıradan bir gün
- **Sırrı:** Her yıl aynı gün siyah giyer, sebebi dört yüz yıllık
- **Görev:** Siyah giydiği günün hikâyesini öğren
- **Eşya:** Siyah kurdele · **Bağlı:** Celâsun
- **Tanışma:** Herkes nazik, herkes aynı. Bana kaba birini bulun.
- **Güvenince:** Atam için başı kesildi derler. Benim için kahve bile getirmediler.
- **Kızınca:** Beni küçümsüyorsun. Devam et, ilk defa ilgim çekildi.

#### 120. Valid Noyan

`id: lit_valid_noyan` · **Esin:** Valenod (Kırmızı ve Siyah)

- **Oyunlar:** TC SIM, Racon Manager, Son Köy Manager
- **Yaş:** 44 · **İş, yer:** Düşkünler evi müdürü
- **Kitaptaki hâli:** Yoksullar evinin müdürü; Bay de Rênal’in çıkarcı rakibi, imzasız mektubu yazan adam.
- **Huyu:** küstah, fırsatçı, tırmanan
- **Konuşması:** Ötekinin eksiğini söyleyerek kendini över
- **İster:** Belediye başkanlığı · **Korkar:** Defterlerin karşılaştırılması
- **Sırrı:** Düşkünlerin yemek parasını yiyor
- **Görev:** Yemek defterini mutfaktaki kazanla karşılaştır
- **Eşya:** İkinci defter · **Bağlı:** Celâsun
- **Tanışma:** Biz burada fakiri çok severiz. Sayısı bütçemizi belirler.
- **Güvenince:** Hiçbir şeyim yoktu, utanmam da yoktu. İkincisi işe yaradı.
- **Kızınca:** İmzasız mektup mu? Aa, ne ayıp. Bende bir örneği var.

#### 121. Fuat Kütük

`id: lit_fuat_kutuk` · **Esin:** Fouqué (Kırmızı ve Siyah)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE, Racon Manager
- **Yaş:** 27 · **İş, yer:** Kereste tüccarı, tek gerçek dost
- **Kitaptaki hâli:** Julien’in köylü dostu, kereste tüccarı; sonuna kadar sadık kalır.
- **Huyu:** sade, sadık, cömert
- **Konuşması:** Para konusunu utanarak açar
- **İster:** Arkadaşının ortak olması · **Korkar:** Onu kaybetmek
- **Sırrı:** Bütün malını satıp onu kurtarmaya hazır
- **Görev:** Kaçış için gereken parayı birlikte topla
- **Eşya:** Kereste makbuzu · **Bağlı:** Celâsun
- **Tanışma:** Dağda bir evim, iki tabağım var. Biri senin.
- **Güvenince:** Okumuşluğum yok. Dostluğum var, yeter mi?
- **Kızınca:** Paranın lafı mı olur! Olmaz dedim, al şunu.

**Yan karakterler**

- **Luize Renan** (esin: Madame Louise de Rênal): ilk defa seven, sevdiğini korumak için mahkemede susan kadın
- **Başkan Renan** (esin: Bay de Rênal): çalışanını rakibi almasın diye işe alan belediye başkanı
- **Lamal Bey** (esin: Marki de La Mole): zekâyı görünce soyunu sormayan patron
- **Salim Şelan Hoca** (esin: Rahip Chélan): üç günde evinden atılan, bütün kasabanın borçlu olduğu ihtiyar
- **Müdür Pirhan** (esin: Rahip Pirard): sevdiğini belli etmemek için daha sert davranan okul müdürü
- **Elisa** (esin: Elisa): reddedilince ne biliyorsa rakibe anlatan yardımcı
- **Dervişe** (esin: Madame Derville): arkadaşının âşık olduğunu ondan önce anlayan kadın
- **Feriz Vekil** (esin: Frilair): balığın kılçığını amirine o ayıklar, dosyaları da
- **Nurbek Lamal** (esin: Norbert de La Mole): attan düşene gülmeyen kibar varis
- **Altan Mira** (esin: Kont Altamira): ülkesinde idam cezası olan, partide dans eden sürgün
- **Korhan Safi** (esin: Prens Korasoff): aşk mektuplarını numaralı şablondan yazdıran flört hocası
- **Ferve Hanım** (esin: Madame de Fervaques): dua kitabıyla mektuplaşan dindar dul
- **Kruvaze Kuzey** (esin: Marki de Croisenois): nişanlısının adını savunurken yaralanan nazik genç
- **Buvaz Bey** (esin: Şövalye de Beauvoisis): kartviziti yanlış kişiye verilen, sonunda arkadaş olan diplomat
- **Amine Tezgâhtar** (esin: Amanda Binet): ilk gününde kasabaya gelen gence “kuzenim” diyerek yer açan
- **Soral Baba** (esin: Yaşlı Sorel): oğlunu pazarlıkla kiralayan, mirası görünce ağlayan marangoz

### Parma Manastırı — Stendhal (1839)

#### 122. Fahri Dongur

`id: lit_fahri_dongur` · **Esin:** Fabrizio del Dongo (Fabrice) (Parma Manastırı)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, TC SIM: Boardworld, Hanedanian
- **Yaş:** 22 · **İş, yer:** Kahramanlık peşinde koşan zengin çocuğu
- **Kitaptaki hâli:** Marki del Dongo’nun küçük oğlu; Napolyon hayranı, düşüncesiz, cesur, yıldız falına inanan, uzun süre kimseyi sevemeyen genç; hapishanede gerçek aşkı bulur, sonunda başpiskopos olup manastıra çekilir.
- **Huyu:** cesur, düşüncesiz, sevimli · **Hanedanian huy anahtarı:** `yigit`
- **Konuşması:** Olayın içindeyken olayı sorar
- **İster:** Gerçek bir savaş görmek · **Korkar:** Kimseyi sevememek
- **Sırrı:** Büyük kavgaya katıldı ama kavga olup olmadığından emin değil
- **Görev:** Hücresinden kaçır; o kalmak istiyor, sebebini bul
- **Eşya:** Delik açılmış pencere tahtası · **Bağlı:** Jale, Muhsin
- **Tanışma:** Affedersiniz, bu bir çatışma mı? İlk seferim.
- **Güvenince:** En mutlu olduğum yer hapishaneydi. Penceresi vardı.
- **Kızınca:** Özür dilerim, yanlışlıkla cesur davrandım.

#### 123. Jale Sanser

`id: lit_jale_sanser` · **Esin:** Gina (Kontes Pietranera, Düşes Sanseverina, Kontes Mosca) (Parma Manastırı)

- **Oyunlar:** SOCIAL ENGINE, Racon Manager, Çete Savaşları, TC SIM: Boardworld, TC SIM
- **Yaş:** 37 · **İş, yer:** Mahallenin en zeki kadını, Fahri'nin halası
- **Kitaptaki hâli:** Fabrizio’nun halası; zeki, tutkulu, korkusuz ve entrikacı; romanın gerçek merkezi.
- **Huyu:** tutkulu, cesur, planlı
- **Konuşması:** Gülerek şart koşar
- **İster:** Yeğeninin yaşaması · **Korkar:** Sıkılmak
- **Sırrı:** Barajın kapaklarını açtırma emrini o verdi
- **Görev:** Kaçış ipini, kayığı ve ışık işaretini hazırla
- **Eşya:** Üç uzun ip · **Bağlı:** Muhsin, Fahri
- **Tanışma:** Bu şehirden gidiyorum. Kalmamı isteyen önce imza atsın.
- **Güvenince:** Hayatım boyunca bir kişiyi sevdim, o beni halası sandı. Halasıyım.
- **Kızınca:** Ben kin tutmam canım. Takvim tutarım.

#### 124. Muhsin Mosko

`id: lit_muhsin_mosko` · **Esin:** Kont Mosca (Parma Manastırı)

- **Oyunlar:** TC SIM, Racon Manager, Hanedanian, Çete Savaşları
- **Yaş:** 56 · **İş, yer:** Başkanın akıl hocası
- **Kitaptaki hâli:** Parma prensinin kurnaz, alaycı ve sadık başbakanı; Gina’ya tutkuyla âşık.
- **Huyu:** alaycı, sadık, usta · **Hanedanian huy anahtarı:** `vefali`
- **Konuşması:** Kötü haberi iyi cümleyle verir
- **İster:** Jale'nin yanında emekli olmak · **Korkar:** Kıskançlığını belli etmek
- **Sırrı:** Tutanağa bir cümleyi bilerek yazmadı
- **Görev:** Eksik cümleyi tutanağa ekle
- **Eşya:** Pudralı eski peruk · **Bağlı:** Jale, Ragıp
- **Tanışma:** Kurallar aptalca. Bir satranç oyunudur, taşlara itiraz edilmez.
- **Güvenince:** Nazik davrandım, bir cümleyi atladım. Her şey o yüzden oldu.
- **Kızınca:** Size tuzak kurmam. Kurulmuş olanı da söylemem.

#### 125. Ferhan Pala

`id: lit_ferhan_pala` · **Esin:** Ferrante Palla (Parma Manastırı)

- **Oyunlar:** Çete Savaşları, Racon Manager, SOCIAL ENGINE
- **Yaş:** 38 · **İş, yer:** Kaçak şair, kendi vergisini toplayan soyguncu
- **Kitaptaki hâli:** Prense suikast girişiminden ölüme mahkûm cumhuriyetçi şair ve hekim; beş çocuk babası, Gina’ya hayran ve onun intikam aracı.
- **Huyu:** ateşli, dürüst, hesaplı
- **Konuşması:** Şiirle soyar, makbuz keser
- **İster:** Çocuklarını doyurmak ve bir devrim · **Korkar:** Fazladan para almak
- **Sırrı:** Kime ne borcu olduğunu kuruşu kuruşuna yazıyor
- **Görev:** Hazinesini bul ama defterine imza at
- **Eşya:** Soygun makbuzu · **Bağlı:** Jale
- **Tanışma:** Yılda on iki bin yeter. Fazlasını çalarsam hırsız olurum.
- **Güvenince:** En iyi şiirlerimi ağaçlar biliyor.
- **Kızınca:** Zalime karşı dizem de var, planım da. Dizem daha iyi.

#### 126. Ragıp Fiskal

`id: lit_ragip_fiskal` · **Esin:** Rassi (Parma Manastırı)

- **Oyunlar:** TC SIM, Çete Savaşları, Racon Manager
- **Yaş:** 52 · **İş, yer:** Başsavcı; tekmelense de güler
- **Kitaptaki hâli:** Prensin hilekâr başyargıcı, sonra adalet bakanı.
- **Huyu:** zeki, arsız, omurgasız
- **Konuşması:** Hakareti iltifat sayar
- **İster:** Bir soyluluk unvanı · **Korkar:** Unutulmak
- **Sırrı:** İki tarafa da bilgi satıyor
- **Görev:** Ona unvan vaat edip belgeyi al
- **Eşya:** Kapı kulpu izi · **Bağlı:** Muhsin
- **Tanışma:** Karar hazır efendim. Suçu da siz seçin.
- **Güvenince:** Beni tekmelediler. Gene de odadaydım. Önemli olan odada olmak.
- **Kızınca:** Kırıldım. Fiyatım arttı.

#### 127. Bilgin Yıldızcı

`id: lit_bilgin_yildizci` · **Esin:** Rahip Blanes (Parma Manastırı)

- **Oyunlar:** Son Köy Manager, Hanedanian, FETRET, SOCIAL ENGINE
- **Yaş:** 78 · **İş, yer:** Eski minare müezzini, yıldızlara bakan ihtiyar
- **Kitaptaki hâli:** Grianta rahibi; Fabrizio’nun yıldızlara bakan, kehanetler söyleyen ilk hocası.
- **Huyu:** bilge, sade, kehanete inanan · **Hanedanian huy anahtarı:** `zeki`
- **Konuşması:** Tarih verir, açıklama yapmaz
- **İster:** Çırağını son kez görmek · **Korkar:** Bulutlu geceler
- **Sırrı:** Çırağının nerede hapsedileceğini yıllardır biliyor
- **Görev:** Üç yıldız işaretini haritada eşleştir
- **Eşya:** Pirinç usturlap · **Bağlı:** Fahri
- **Tanışma:** Seni bekliyordum. Dün gelecektin, bulut vardı.
- **Güvenince:** Hangi günde ne olacağını söylemem. Şapka al yeter.
- **Kızınca:** Yıldız yalan söylemez. Okuyan yanılır.

**Yan karakterler**

- **Kelebek Konti** (esin: Clelia Conti): kafesteki kuşlarını seven, “seni görmeyeceğim” diye yemin edip karanlıkta buluşan kadın
- **General Fabri Konti** (esin: General Fabio Conti): hapishanesini övüp her kaçışta hasta düşen müdür
- **Kont Rober** (esin: Kont A... (Robert)): gerçeği bilmediği bir gençle yan yana savaşan subay (geçmişte)
- **Albay Lebaran** (esin: Albay Le Baron): yaralı hâlde köprüyü tek başına tutan yaşlı asker
- **Ernes Bey** (esin: Prens IV. Ernesto (Ranuccio-Ernesto)): yatağının altına baktırmadan uyuyamayan küçük diktatör (HN: zalim, urkek)
- **Genç Ernes** (esin: Prens V. Ernesto): amatör tiyatroda oynarken cesaretlenen utangaç bey
- **Raversi Hanım** (esin: Markiz Raversi): her imzasız mektubun arkasındaki muhalefet lideri
- **Dongur Bey** (esin: Marki del Dongo): gazeteden korkan, oğlundan daha çok korkan baba
- **Askın Dongur** (esin: Ascanio del Dongo): kardeşini ihbar edip mirası sayan ağabey
- **Landur Hoca** (esin: Başpiskopos Landriani): aileden aşağı olduğunu düşünüp fazla kibar davranan din büyüğü
- **Lodos Dayı** (esin: Lodovico): ipi, kayığı ve şiiri hazır bekleyen sadık şoför
- **Marina ile Cilasun** (esin: Marietta Valserra ve Giletti): gezici tiyatronun genç oyuncusu ve kavgacı hamisi
- **Fausta** (esin: Fausta): penceresi altında iki kıskanç adam bekleyen ünlü şarkıcı
- **Kresan Bey** (esin: Marki Crescenzi): çok zengin, çok kibar, en son öğrenen koca
- **Anet Marin** (esin: Annetta Marini): vaaza değil vaize gelen genç kadın
- **Baldır ile Barbun** (esin: Kont Baldi ve Barbone): patronları ne derse onu yapan, yemek işine karıştırılmaması gereken iki adam
- **Gırgır Grilo** (esin: Grillo): mahkûmunun kaçmak istemediğine şaşıran gardiyan

**Özel durum**

- Sandrino: ÇOCUK. Gizli oğul; yalnız arka planda.

### Hamlet — William Shakespeare (1603)

#### 128. Hamit Elsin

`id: lit_hamit_elsin` · **Esin:** Hamlet (Hamlet)

- **Oyunlar:** SOCIAL ENGINE, Racon Manager, TC SIM: Boardworld, TC SIM
- **Yaş:** 30 · **İş, yer:** Üniversiteden dönmüş holding varisi
- **Kitaptaki hâli:** Düşünceli, zeki, alaycı ve kararsız prens; intikam ile vicdan, eylem ile düşünce arasında bölünür.
- **Huyu:** düşünceli, alaycı, kararsız
- **Konuşması:** Kelime oyunu yapar, delilik mi değil mi belli olmaz
- **İster:** Babasının ölümünün hesabı · **Korkar:** Yanılmak
- **Sırrı:** Amcasını itiraf ettirmek için bir oyun yazıyor
- **Görev:** Tiyatro gecesinde amcanın yüzünü izle
- **Eşya:** Soytarı kafatası dekoru · **Bağlı:** Kudret, Horasan, Polat
- **Tanışma:** Bu şehir büyük bir koğuş. Benim yatağım pencere kenarı.
- **Güvenince:** Deli değilim. Rüzgâr kuzeyden esince biraz.
- **Kızınca:** Kelimeler, kelimeler. Sen de bir şey söyle, sıra sende.

#### 129. Kudret Elsin

`id: lit_kudret_elsin` · **Esin:** Claudius (Hamlet)

- **Oyunlar:** Racon Manager, TC SIM, Çete Savaşları, Hanedanian
- **Yaş:** 55 · **İş, yer:** Ağabeyinin yerine geçen yönetim kurulu başkanı
- **Kitaptaki hâli:** Ağabeyini öldürüp tahtı ve kraliçeyi ele geçiren kurnaz kral.
- **Huyu:** kurnaz, sevecen görünen, korkan · **Hanedanian huy anahtarı:** `kurnaz`
- **Konuşması:** Yas ile düğünü aynı cümlede birleştirir
- **İster:** Koltuğu ve huzuru birlikte · **Korkar:** Yeğeninin bakışı
- **Sırrı:** Bahçedeki o öğle uykusunu bir o biliyor
- **Görev:** Zehirli kadehi kimin içeceğini değiştir
- **Eşya:** Yüzük kutusu · **Bağlı:** Hamit, Polat
- **Tanışma:** Yasımız büyük, sevincimiz de. Buyurun, ikisinden de için.
- **Güvenince:** Dua etmeyi denedim. Sözler çıktı, düşünce kaldı.
- **Kızınca:** Işıkları açın! Işık! Oyun bitti!

#### 130. Polat Öğütçü

`id: lit_polat_ogutcu` · **Esin:** Polonius (Hamlet)

- **Oyunlar:** TC SIM, Racon Manager, Apartman, TC SIM: Boardworld
- **Yaş:** 64 · **İş, yer:** Baş danışman, perde arkası uzmanı
- **Kitaptaki hâli:** Kralın geveze ve entrikacı danışmanı; Ophelia ile Laertes’in babası.
- **Huyu:** geveze, entrikacı, baba
- **Konuşması:** Kısa keseceğini uzun uzun anlatır
- **İster:** Haklı çıktığının yazılması · **Korkar:** Perdenin arkasında yakalanmak
- **Sırrı:** Kendi oğlunu bile takip ettiriyor
- **Görev:** Perdenin arkasından sağ çıkmasını sağla
- **Eşya:** Öğüt listesi · **Bağlı:** Kudret, Hamit
- **Tanışma:** Kısa söz aklın ruhudur. Bu yüzden on bir maddede özetleyeceğim.
- **Güvenince:** Kızıma yanlış söyledim. Bunu kısa söylüyorum, bak.
- **Kızınca:** Bu delilikte bir yöntem var. Yöntemsiz deliye saygım yoktur.

#### 131. Horasan Yoldaş

`id: lit_horasan_yoldas` · **Esin:** Horatio (Hamlet)

- **Oyunlar:** SOCIAL ENGINE, Racon Manager, TC SIM: Boardworld, TC SIM
- **Yaş:** 31 · **İş, yer:** Hamit'in okul arkadaşı, tek ayık adam
- **Kitaptaki hâli:** Hamlet’in sadık ve aklı başında dostu.
- **Huyu:** sakin, sadık, güvenilir
- **Konuşması:** Önce “emin misin” der
- **İster:** Arkadaşının hikâyesinin doğru anlatılması · **Korkar:** Son kalan olmak
- **Sırrı:** Surda gördüğü şeyi rapora yazmadı
- **Görev:** Olan biteni eksiksiz anlatacak kaydı koru
- **Eşya:** Ses kayıt cihazı · **Bağlı:** Hamit
- **Tanışma:** İnanmam. Bir kısmına inanırım, o da gördüğüm için.
- **Güvenince:** Herkes ona akıl verdi. Ben yanında durdum.
- **Kızınca:** Yalan söyleme. Sonunda anlatacak olan benim.

#### 132. Rızkı ile Gültekin

`id: lit_rizki_ile_gultekin` · **Esin:** Rosencrantz ve Guildenstern (Hamlet)

- **Oyunlar:** SOCIAL ENGINE, Racon Manager, TC SIM, TC SIM: Boardworld
- **Yaş:** 29 · **İş, yer:** Birbirine karıştırılan iki eski okul arkadaşı
- **Kitaptaki hâli:** Hamlet’i gözetlemek için çağrılan eski okul arkadaşları.
- **Huyu:** uysal, meraklı, kullanılan
- **Konuşması:** Birinin cümlesini öteki tekrar eder
- **İster:** Bir teşekkür · **Korkar:** Sorunun kendilerine dönmesi
- **Sırrı:** Taşıdıkları mektupta ne yazdığını bilmiyorlar
- **Görev:** Mektubu açıp onlara okut
- **Eşya:** Mühürlü mektup · **Bağlı:** Hamit, Kudret
- **Tanışma:** Merhaba, ben Rızkı. Bu Gültekin. Ya da tersi.
- **Güvenince:** Çağrıldık mı, geldik mi? Çağrıldık. Bak, söyledik işte.
- **Kızınca:** Biz yalnızca taşıyoruz. İçine bakmadık. Bakmalı mıydık?

#### 133. Kazma Rauf ile Kürek Remzi

`id: lit_kazma_rauf_ile_kurek_remzi` · **Esin:** Mezarcılar (Hamlet)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, Apartman, Çete Savaşları
- **Yaş:** 57 · **İş, yer:** Mezarlık bekçileri, mahallenin en neşelileri
- **Kitaptaki hâli:** Ölüm üzerine şakalaşan iki işçi.
- **Huyu:** şakacı, felsefeci, rahat
- **Konuşması:** Bilmece sorar, cevabını toprak verir
- **İster:** Akşam çayı · **Korkar:** Boş gün
- **Sırrı:** Kimin kimin yanında yattığını, kimin yatmadığını biliyorlar
- **Görev:** Boş mezarın sahibini bul
- **Eşya:** Eski bir soytarı külahı
- **Tanışma:** En sağlam evi kim yapar? Biz! Kıyamete kadar dayanıyor.
- **Güvenince:** Bu kafayı tanırdım. Bütün kahve ona gülerdi.
- **Kızınca:** Burada kavga olmaz. Herkes yatmış, ayıp.

**Yan karakterler**

- **Gülter Elsin** (esin: Gertrude): iki yüzüğün arasında gerçeği görmek istemeyen anne
- **Ofelya Öğütçü (18+)** (esin: Ophelia): herkesin emir verdiği genç kadın. Oyunda hikâyesi yardım alıp iyileşmesiyle biter
- **Levni Öğütçü** (esin: Laertes): önce bağıran, sonra kandırıldığını anlayan ağabey
- **Eski Başkan'ın Hayaleti** (esin: Hayalet): gece kameralarında görünen, tek cümle söyleyen siluet
- **Furtun Bey** (esin: Fortinbras): herkes tartışırken gelip boş koltuğa oturan rakip
- **Özrik** (esin: Osric): hava sıcak de sıcak, soğuk de soğuk diyen davetiye görevlisi

### Baron Trump's Collection — Ingersoll Lockwood (1890–1893)

#### 134. Bulgur

`id: lit_bulgur` · **Esin:** Bulger (Baron Trump's Collection)

- **Oyunlar:** SOCIAL ENGINE, Son Köy Manager, Apartman, TC SIM: Boardworld
- **Yaş:** 4 · **İş, yer:** Küçük, kıvırcık, fazla akıllı köpek
- **Kitaptaki hâli:** Baronun konuşmayan ama her şeyi anlayan köpeği.
- **Huyu:** zeki, sadık, gururlu
- **Konuşması:** Bakışıyla karar verir, kuyruğuyla onaylar
- **İster:** Sahibinin yanlış mağaraya girmemesi · **Korkar:** Banyo
- **Sırrı:** Gizli geçidi biliyor
- **Görev:** Onu izle: eski sarnıcın girişini buluyor
- **Eşya:** Küçük gümüş künye
- **Tanışma:** (Başını yana eğdi. Seni tarttı. Geçtin.)
- **Güvenince:** (Paçanı çekiyor. O yoldan değil, bu yoldan.)
- **Kızınca:** (Sırtını döndü. Bu, onun dilinde uzun bir cümle.)

**Yan karakterler**

- **Don Fum** (esin: Don Fum): haritası çizilmemiş yerlerin elyazmasını satan bilge
- **Galaksa Ana** (esin: Kraliçe Galaxa): görmeyen halkına ışıklı bir şehir yöneten yeraltı beyi
- **Kristalin** (esin: Prenses Crystallina): göğsünde kalbi görünen, bu yüzden yalan söyleyemeyen genç (yetişkin yapılır)
- **Fıçıalın** (esin: Barrel Brow): bin kitaplık kafasıyla karınca şehrini anlatan bilgin
- **Ayaz Han** (esin: Kral Gelidus): buz ülkesinin soğuk elli, sıcak kalpli hükümdarı
- **Soğukcan Usta** (esin: Master Cold Soul): yeraltının ilk kapısında gözlük ve yatak veren rehber
- **Bulut Hoca, Kehribar Bey, Boynuz Paşa** (esin: Üç bilge): aynı soruya üç ayrı kesin cevap veren danışmanlar
- **Parıltı** (esin: Damozel Glow Stone): sırrı çözen ama kimsenin sormadığı nedime
- **Küsdudak** (esin: Pouting Lip): konuşmayan, dokunarak anlaşan nazik işçi
- **Donuk** (esin: Fuffcoojah): buzdan çıkıp sevilmek isteyen sessiz varlık
- **Sıcakbaş Lord** (esin: Lord Hot Head): buz ülkesinde ateşi çıktığı için sürekli uzak tutulan saraylı

**Özel durum**

- Baron Trump: ALMA. Kitap telifsiz; ama adı yaşayan gerçek bir kişinin adıyla neredeyse aynı ve çocuk. Oyuna alınmaz.
- Prenses Schneeboule: ÇOCUK. Buz ülkesinin küçük prensesi Kartopu; yalnız masal görevinde.

### Yeraltından Notlar — Fyodor Dostoyevski (1864)

#### 135. Bodrumlu, adını söylemez

`id: lit_bodrumlu` · **Esin:** Yeraltı adamı (Yeraltından Notlar)

- **Oyunlar:** SOCIAL ENGINE, Apartman, ADDICTED, TC SIM, TC SIM: Boardworld
- **Yaş:** 40 · **İş, yer:** Bodrum katta oturan emekli memur
- **Kitaptaki hâli:** Anlatıcı; adı hiç söylenmez. Kırk yaşında, emekli, yalnız, zeki, kibirli ve kendinden nefret eden bir adam. Aşağılanmaktan hem korkar hem zevk alır; her ilişkiyi bir güç savaşına çevirir.
- **Huyu:** kibirli, ezik, çok zeki
- **Konuşması:** Karşısındakinin itirazını önceden yazar
- **İster:** Bir kez eşit sayılmak · **Korkar:** Birinin onu gerçekten görmesi
- **Sırrı:** Yıllardır kendisine çarpan bir memura çarpmayı planlıyor
- **Görev:** Kaldırımda kenara çekilmeden yürümesine yardım et
- **Eşya:** İki yıl önceden hazırlanmış mektup · **Bağlı:** Apostol
- **Tanışma:** Hasta bir adamım. Kötü bir adamım. Çay koymuyorum, kaldı ki var.
- **Güvenince:** Şimdi beni acınacak bulacaksınız. Bulun. Notunu da alıyorum.
- **Kızınca:** Gidin! Gitmeyin! Bakın, tam bunu yapacağınızı söylemiştim.

#### 136. Lizan Duru

`id: lit_lizan_duru` · **Esin:** Liza (Yeraltından Notlar)

- **Oyunlar:** SOCIAL ENGINE, ADDICTED, Çete Savaşları
- **Yaş:** 20 · **İş, yer:** Gece işinden çıkmak isteyen genç kadın
- **Kitaptaki hâli:** Genelevde çalışan yirmi yaşında genç kadın; Riga’dan gelmiştir. Anlatıcının sözlerinden etkilenir, kurtuluş umuduyla onun evine gider; romanın tek gerçek iyiliği ve onuru onundur.
- **Huyu:** içten, gururlu, uyanık
- **Konuşması:** Kısa cevap, uzun bakış
- **İster:** Mektubundaki kişi olmak · **Korkar:** Birinin iyiliğinin alay çıkması
- **Sırrı:** Bir tıp öğrencisinden gelen saygılı mektubu saklıyor
- **Görev:** Ona güvenli bir iş ve oda bul; karşılık isteme
- **Eşya:** Saklı mektup · **Bağlı:** Bodrumlu
- **Tanışma:** Kitap gibi konuşuyorsunuz. İnsan gibi de konuşur musunuz?
- **Güvenince:** Parayı masada bıraktım. Anladı mı, bilmem.
- **Kızınca:** Acımayın. Yardım edecekseniz edin, acımayın.

#### 137. Apostol Efendi

`id: lit_apostol_efendi` · **Esin:** Apollon (Yeraltından Notlar)

- **Oyunlar:** Apartman, SOCIAL ENGINE
- **Yaş:** 62 · **İş, yer:** Bodrumlunun asla para istemeyen yardımcısı
- **Kitaptaki hâli:** Anlatıcının yaşlı, mağrur, ağırbaşlı hizmetkârı. Efendisi, ücretini kendisinden istesin diye parasını vermez; Apollon ise tek kelime etmeden, bakışlarıyla bekler ve bu sessizlik anlatıcıyı çileden çıkarır.
- **Huyu:** vakur, suskun, yenilmez
- **Konuşması:** Konuşmaz, içeri girip bakar
- **İster:** Maaşının kendiliğinden verilmesi · **Korkar:** Yok
- **Sırrı:** Üç aydır maaş almıyor, bir kez bile sormadı
- **Görev:** Maaşını ona sormadan ver
- **Eşya:** Boş maaş zarfı · **Bağlı:** Bodrumlu
- **Tanışma:** (Kapıda durdu. Baktı. Bir dakika. Çıktı.)
- **Güvenince:** Efendi bugün iyidir. Yalnız kendisiyle kavga etti.
- **Kızınca:** (Baktı.)

**Yan karakterler**

- **Zafer Kürk** (esin: Zverkov): kendisi için veda yemeği verilen, herkesin yaranmaya çalıştığı subay
- **Simavi** (esin: Simonov): borç verirken bir daha gelme diyen eski sınıf arkadaşı
- **Fırfır ile Turhan Dost** (esin: Ferfiçkin ve Trudolyubov): yemek saatini değiştirdiğini söylemeyi “unutan” iki arkadaş
- **Subay** (esin: Subay): her gün aynı kaldırımda yürüyen, kimseye çarptığını bilmeyen iri adam

### Suç ve Ceza — Fyodor Dostoyevski (1866)

#### 138. Raşit Kolçak

`id: lit_rasit_kolcak` · **Esin:** Rodion Romanoviç Raskolnikov (Rodya) (Suç ve Ceza)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, TC SIM: Boardworld, TC SIM
- **Yaş:** 23 · **İş, yer:** Hukuku bırakmış, tavan arasında bir düşünceyle yaşayan
- **Kitaptaki hâli:** Yirmi üç yaşında, okulu bırakmış, yoksul, gururlu ve zeki bir genç. Olağanüstü insanların ahlak kurallarının üstünde olduğuna inanır; cinayetten sonra kendi kuramının ağırlığı altında ezilir. Soyadı, Rusçada “bölünme” anlamına gelen kökten gelir.
- **Huyu:** gururlu, cömert, bölünmüş
- **Konuşması:** Dalar, sonra ateşli konuşur
- **İster:** İşe yaradığını kanıtlamak · **Korkar:** Yakalanmak ve yakalanmamak
- **Sırrı:** Bir taşın altında harcayamadığı bir kese var
- **Görev:** Soruşturmada iz sür; itirafa ikna et ya da sus
- **Eşya:** Taş altındaki kese · **Bağlı:** Safiye, Pertan, Razi
- **Tanışma:** Tefeci mi? Sadece saate bakmaya çıkmıştım.
- **Güvenince:** Onu değil, kendimi yok ettim. Bir anda, sonsuza kadar.
- **Kızınca:** Ne biliyorsunuz? Hayır, bir şey bilmiyorsunuz. Biliyor musunuz?

#### 139. Safiye Marmara

`id: lit_safiye_marmara` · **Esin:** Sofya Semyonovna Marmeladova (Sonya) (Suç ve Ceza)

- **Oyunlar:** SOCIAL ENGINE, ADDICTED, Son Köy Manager
- **Yaş:** 20 · **İş, yer:** Ailesini sırtlamış, sessiz ve inançlı
- **Kitaptaki hâli:** Marmeladov’un ilk evliliğinden kızı; ailesini geçindirmek için sokağa düşmüş, ama derin bir inançla ve alçakgönüllülükle yaşayan genç kadın. Raskolnikov’a İncil’den Lazarus’un dirilişini okur ve onu Sibirya’ya kadar izler.
- **Huyu:** merhametli, cesur, alçakgönüllü
- **Konuşması:** Fısıltıyla en ağır şeyi söyler
- **İster:** Küçük kardeşlerinin kurtulması · **Korkar:** Birinin yalnız başına acı çekmesi
- **Sırrı:** Haksız yere hırsızlıkla suçlanacak
- **Görev:** Cebine konan parayı gören tanığı bul
- **Eşya:** Tahta kolye · **Bağlı:** Raşit, Mermer Usta
- **Tanışma:** Girebilir miyim? Rahatsız ettiysem gideyim.
- **Güvenince:** Git, söyle. Ben de seninle gelirim. Sonuna kadar.
- **Kızınca:** Bana ne yaptınız demiyorum. Kendinize ne yaptınız?

#### 140. Pertan Porsuk

`id: lit_pertan_porsuk` · **Esin:** Porfiri Petroviç (Suç ve Ceza)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, Racon Manager, TC SIM
- **Yaş:** 35 · **İş, yer:** Sorgu amiri; kıkırdayan, acele etmeyen
- **Kitaptaki hâli:** Cinayeti soruşturan sorgu yargıcı; kibar, alaycı, kurnaz. Raskolnikov’un makalesini okumuştur ve onu kanıtla değil, psikolojik baskıyla itirafa yönlendirir.
- **Huyu:** kurnaz, şakacı, sabırlı
- **Konuşması:** Konu değiştirir gibi yapıp konuya döner
- **İster:** Suçlunun kendi ayağıyla gelmesi · **Korkar:** Yanlış adamın itiraf etmesi
- **Sırrı:** Elinde hiç delil yok, bunu da saklıyor
- **Görev:** Üç görüşmede onunla satranç oyna
- **Eşya:** Bitmeyen izmarit · **Bağlı:** Raşit
- **Tanışma:** Sigara içer misiniz? Kötü alışkanlık. Yazınızı okudum, bu arada.
- **Güvenince:** Pervane mumu görünce ne yapar? Döner, döner. Beklerim.
- **Kızınca:** Kim mi öldürdü? Siz öldürdünüz efendim. Çay da soğudu.

#### 141. Razi Mihmandar

`id: lit_razi_mihmandar` · **Esin:** Dmitri Prokofiç Razumihin (Suç ve Ceza)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM, Apartman
- **Yaş:** 24 · **İş, yer:** Çevirmenlik yapan, herkesin yükünü taşıyan
- **Kitaptaki hâli:** Raskolnikov’un sadık, neşeli, çalışkan arkadaşı; onun hastalığında başında bekler, Dunya’ya âşık olur ve sonunda onunla evlenir.
- **Huyu:** neşeli, çalışkan, güvenilir
- **Konuşması:** Bağıra bağıra iyilik yapar
- **İster:** Arkadaşlarıyla küçük bir yayınevi · **Korkar:** Geç kalmak
- **Sırrı:** Arkadaşının ailesine gizlice bakıyor
- **Görev:** Hasta arkadaşı için gece nöbeti tut
- **Eşya:** Hesaplı ikinci el takım elbise · **Bağlı:** Raşit, Dünya
- **Tanışma:** Kalk! Giyin! Çorba getirdim, doktor getirdim, umut getirdim!
- **Güvenince:** Yanlış yapa yapa doğruya varırız. Ben çok yol aldım.
- **Kızınca:** Seni pataklarım, sonra çorba içiririm. Sıra bu.

#### 142. Suvat Rigay

`id: lit_suvat_rigay` · **Esin:** Arkadi İvanoviç Svidrigaylov (Suç ve Ceza)

- **Oyunlar:** Çete Savaşları, Racon Manager, SOCIAL ENGINE
- **Yaş:** 50 · **İş, yer:** Zengin, dul, karanlık geçmişli
- **Kitaptaki hâli:** Dunya’nın eski işvereni; zengin, sefih, karanlık geçmişi olan, karısı Marfa Petrovna’nın ölümünden sorumlu olduğundan şüphelenilen adam. Raskolnikov’un karanlık aynasıdır: iyilik de yapar ama kendi ahlaksızlığından kaçamaz.
- **Huyu:** sakin, alaycı, ürkütücü
- **Konuşması:** Hayaletlerden hava durumu gibi söz eder
- **İster:** Gerçekten reddedilmemek · **Korkar:** Karısının hayaleti
- **Sırrı:** Herkesin suçunu yan odadan dinledi
- **Görev:** Şantajını boz; yetim çocuklara verdiği parayı sor
- **Eşya:** Kapı aralığındaki iskemle · **Bağlı:** Raşit, Dünya
- **Tanışma:** Karım üç kere uğradı. Öldükten sonra daha nazik.
- **Güvenince:** İyilik de yaptım. Kötülüğüm bozulmasın diye söylemem.
- **Kızınca:** Kapı kilitli. Anahtar cebimde. Alın, geç kalmayın.

#### 143. Lütfi Çıkar

`id: lit_lutfi_cikar` · **Esin:** Pyotr Petroviç Lujin (Suç ve Ceza)

- **Oyunlar:** SOCIAL ENGINE, TC SIM, Apartman, TC SIM: Boardworld
- **Yaş:** 45 · **İş, yer:** Avukat, hayırseverliğini fatura eden nişanlı
- **Kitaptaki hâli:** Dunya’nın nişanlısı, kırk beş yaşlarında hesapçı bir avukat; yoksul bir kızla evlenip onu kendisine minnettar kılmak ister. Sonya’ya hırsızlık iftirası atmaya kalkar.
- **Huyu:** hesapçı, kibirli, küçük
- **Konuşması:** Kendi cümlesini beğenir
- **İster:** Minnettar bir eş · **Korkar:** Gülünç olmak
- **Sırrı:** Masum bir kızın cebine para koydu
- **Görev:** İftirayı gören komşuyu konuştur
- **Eşya:** Yeni eldiven · **Bağlı:** Safiye, Dünya
- **Tanışma:** Yoksul bir kızı seçtim. Kendisi bunu her gün hatırlayacak.
- **Güvenince:** Ben kendimi severim, böylece topluma da katkı olur.
- **Kızınca:** Avukatım! Kendimim! Kendimi savunacağım!

#### 144. Mermer Usta, Mecit Marmara

`id: lit_mermer_usta` · **Esin:** Semyon Zaharoviç Marmeladov (Suç ve Ceza)

- **Oyunlar:** ADDICTED, SOCIAL ENGINE, Çete Savaşları, Apartman
- **Yaş:** 52 · **İş, yer:** Meyhane köşesinde anlatan eski memur
- **Kitaptaki hâli:** İçkiye düşmüş eski memur; ailesini sefalete sürüklediğini bilen ve bunun utancıyla içen bir adam. Bir at arabasının altında kalarak ölür.
- **Huyu:** pişman, belagatli, iradesiz
- **Konuşması:** Rezaletini resmî dille anlatır
- **İster:** Kızının affı · **Korkar:** Eve dönmek
- **Sırrı:** Beş gündür eve gitmedi, maaşı içti
- **Görev:** Eve götür; kapıyı kimin açacağını bil. Hikâyesi tedaviyle bitebilir
- **Eşya:** Çocuklar için aldığı horoz şekeri · **Bağlı:** Safiye
- **Tanışma:** Sayın beyefendi, bir insanın gidecek yeri olması lazım, değil mi?
- **Güvenince:** İçiyorum, çünkü orada acı arıyorum. Buluyorum da.
- **Kızınca:** Acımayın! Hayır, acıyın. Tek bir kişi acısın.

#### 145. Alime Yuvan

`id: lit_alime_yuvan` · **Esin:** Alyona İvanovna (Suç ve Ceza)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, Apartman, ADDICTED
- **Yaş:** 60 · **İş, yer:** Emanetçi, tefeci
- **Kitaptaki hâli:** Yaşlı, açgözlü tefeci; Raskolnikov’un kurbanı.
- **Huyu:** açgözlü, kuşkucu, yalnız
- **Konuşması:** Kapı zinciri kadar konuşur
- **İster:** Bir faiz daha · **Korkar:** Gece çalan zil
- **Sırrı:** Her şeyi bir manastıra bırakmış
- **Görev:** Rehindeki saati geri al; süresi dün doldu
- **Eşya:** Anahtar destesi · **Bağlı:** Leylüfer Yuvan, Raşit
- **Tanışma:** Ne getirdin? Işığa tut. Gümüş değil bu.
- **Güvenince:** Beni kimse sevmez. Ama herkes bilir saat kaçta evdeyim.
- **Kızınca:** Süre doldu yavrum. Saat de benim, zaman da.

#### 146. Mikail Boyacı

`id: lit_mikail_boyaci` · **Esin:** Mikolka (Nikolay) (Suç ve Ceza)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, TC SIM
- **Yaş:** 22 · **İş, yer:** İşlemediği suçu üstlenen boyacı
- **Kitaptaki hâli:** Cinayet sırasında aynı binada çalışan boyacı; dinî nedenlerle acı çekmek istediği için suçu üstlenir.
- **Huyu:** saf, inançlı, suça aç
- **Konuşması:** Az söyler, hemen kabul eder
- **İster:** Acı çekip arınmak · **Korkar:** Suçsuz kalmak
- **Sırrı:** Hiçbir şey yapmadı, küpeyi yerde buldu
- **Görev:** Onu kendi yalan itirafından kurtar
- **Eşya:** Yerde bulunmuş küpe · **Bağlı:** Raşit, Pertan
- **Tanışma:** Ben yaptım amirim. Neyi? Neyse o.
- **Güvenince:** Köyde bir dede vardı, acı çeken temizlenir derdi.
- **Kızınca:** Yapmadım derseniz ağlarım. Bırakın yapmış olayım.

#### 147. Nesrin Kat

`id: lit_nesrin_kat` · **Esin:** Nastasya (Suç ve Ceza)

- **Oyunlar:** SOCIAL ENGINE, Apartman, ADDICTED
- **Yaş:** 35 · **İş, yer:** Pansiyonun yemek getiren çalışanı
- **Kitaptaki hâli:** Raskolnikov’un kaldığı evin hizmetçisi; ona yemek getiren, onunla takılan iyi kalpli kadın.
- **Huyu:** güler yüzlü, dobra, merhametli
- **Konuşması:** Gülünce sarsılır, durduramaz
- **İster:** Kapısı çalınınca açılması · **Korkar:** Sessiz oda
- **Sırrı:** Kira defterinde Raşit'in borcunu eksik yazıyor
- **Görev:** Bodrumda ve tavan arasında kimlerin aç olduğunu bul
- **Eşya:** Çorba tası · **Bağlı:** Raşit
- **Tanışma:** Bütün gün yatıyorsun. Ne iş yapıyorsun? Düşünüyor muşsun, aa!
- **Güvenince:** Çorba bitti dedim ama bir tas ayırmıştım.
- **Kızınca:** Al ye. Sonra kızarsın, enerjin olur.

**Yan karakterler**

- **Dünya Kolçak** (esin: Avdotya Romanovna Raskolnikova (Dunya)): parası olanla değil saygısı olanla evlenmeye karar veren gözü pek kardeş
- **Pürnur Kolçak** (esin: Pulheriya Aleksandrovna): oğluna yazdığı mektupta kötü haberi iyi haber gibi anlatan anne
- **Kerime Marmara** (esin: Katerina İvanovna): eski balo elbisesini anlatıp cenaze yemeğinde misafir seçen gururlu kadın
- **Leylüfer Yuvan** (esin: Lizaveta İvanovna): ablasının emrindeki uysal kadın; oyuncu uyarırsa o akşam evde olmaz
- **Lebib Yeniyol** (esin: Lebezyatnikov): savunduğu fikri yarım anlayan ama gerçeği söyleyen genç
- **Zabıt Kâtibi Zamir, Doktor Zosim, Komiser Barut** (esin: Zametov, Zosimov ve İlya Petroviç): meraklı, kendinden emin ve çabuk patlayan üçlü

### Gılgamış Destanı — Sîn-lēqi-unninni (MÖ 1200 civarı (Standart Babil metni))

#### 148. Gülgemiş Han

`id: lit_gulgemis_han` · **Esin:** Gılgamış (Gılgamış Destanı)

- **Oyunlar:** Hanedanian, FETRET, SOCIAL ENGINE
- **Yaş:** 35 · **İş, yer:** Surları yeni bitmiş şehrin genç beyi
- **Kitaptaki hâli:** Uruk kralı; üçte ikisi tanrı, üçte biri insan. Önce zorba, sonra ölümü arayan bir yolcu, en sonunda bilge bir kral.
- **Huyu:** yiğit, önce zalim, sonra bilge, doymaz · **Hanedanian huy anahtarı:** `yigit`, `zalim`, `zeki`
- **Konuşması:** Emreder; dostundan sonra sorar
- **İster:** Ölmemek, olmazsa unutulmamak · **Korkar:** Dostunun suskunluğu
- **Sırrı:** Halkı ondan şikâyetçi, o daha duymadı
- **Görev:** Denizin dibindeki otu getir; dönüşte yılan onu alacak
- **Eşya:** Lacivert taşlı tablet · **Bağlı:** Enkin, Sidre
- **Tanışma:** Bu suru gördün mü? Tuğlasını say, sonra konuş.
- **Güvenince:** Altı gün yedi gece başında bekledim. Ölümü o zaman ciddiye aldım.
- **Kızınca:** Karşımda durabilecek biri lazımdı. Sen misin?

#### 149. Enkin

`id: lit_enkin` · **Esin:** Enkidu (Gılgamış Destanı)

- **Oyunlar:** Hanedanian, Son Köy Manager, SOCIAL ENGINE
- **Yaş:** 30 · **İş, yer:** Bozkırda büyümüş, şehre sonradan gelmiş pehlivan
- **Kitaptaki hâli:** Tanrıların kilden yarattığı vahşi adam; Gılgamış’ın dostu ve eşi.
- **Huyu:** vefalı, saf, yiğit · **Hanedanian huy anahtarı:** `vefali`, `saf`, `yigit`
- **Konuşması:** Az kelime, dürüst
- **İster:** Dostunu kötülükten çevirmek · **Korkar:** Dört duvar
- **Sırrı:** Şehre geldiğinden beri ceylanlar ondan kaçıyor
- **Görev:** Tuzakları bozanın kim olduğunu bul
- **Eşya:** Kırılmış av kapanı · **Bağlı:** Gülgemiş
- **Tanışma:** Ekmek ne, bilmezdim. Yedim. Yedi ekmek yedim.
- **Güvenince:** Şehir güzel. Ama ceylanlar artık beni tanımıyor.
- **Kızınca:** Kapıdan geçemezsin. Önce benimle güreş.

#### 150. Humbar

`id: lit_humbar` · **Esin:** Humbaba (Gılgamış Destanı)

- **Oyunlar:** Hanedanian, Son Köy Manager
- **Yaş:** yaşı belirsiz · **İş, yer:** Kutsal ormanın bekçisi
- **Kitaptaki hâli:** Sedir Ormanı’nın bekçisi canavar.
- **Huyu:** ürkütücü, görevine sadık, yalnız · **Hanedanian huy anahtarı:** `vefali`
- **Konuşması:** Kükrer, sonra pazarlık eder
- **İster:** Ağaçların kesilmemesi · **Korkar:** Balta sesi
- **Sırrı:** Onu oraya bir büyük koydu, kendi istemedi
- **Görev:** Ormanı kesmeden kerestesini iste ya da onunla dövüş
- **Eşya:** Yedi kat hırka · **Bağlı:** Gülgemiş
- **Tanışma:** Bu ağaç senden yaşlı. Ondan izin aldın mı?
- **Güvenince:** Bana canavar dediler, rahatladım. İnsan olsam vazgeçerdim.
- **Kızınca:** Bir ağaç daha düşerse bir adam daha düşer.

#### 151. Ulu Natip

`id: lit_ulu_natip` · **Esin:** Utnapiştim (Gılgamış Destanı)

- **Oyunlar:** Hanedanian, Son Köy Manager, TC SIM: Boardworld
- **Yaş:** yaşı belirsiz · **İş, yer:** Adada yaşayan, tufanı görmüş ihtiyar
- **Kitaptaki hâli:** Tufan’dan kurtulan ve ölümsüzlük verilen bilge; Gılgamış’a ölümsüzlüğün sırrını anlatır.
- **Huyu:** bilge, yorgun, alaycı · **Hanedanian huy anahtarı:** `zeki`
- **Konuşması:** Uzun hikâye, kısa sınav
- **İster:** Rahat bırakılmak · **Korkar:** Yeni bir tufan
- **Sırrı:** Tufanı ona duvar arkasından biri fısıldadı
- **Görev:** Altı gün yedi gece uyumadan bekle
- **Eşya:** Yedi bayat ekmek · **Bağlı:** Sidre
- **Tanışma:** Ölümsüzlük mü? Önce bir hafta uyuma da görelim.
- **Güvenince:** Kuşu saldım, geri döndü. Kuzgun dönmedi. O gün ağladım.
- **Kızınca:** Uyudun işte. Ekmekleri say, inanmazsan.

#### 152. Sidre

`id: lit_sidre` · **Esin:** Siduri (Gılgamış Destanı)

- **Oyunlar:** SOCIAL ENGINE, ADDICTED, Hanedanian, Çete Savaşları
- **Yaş:** 45 · **İş, yer:** Yolun sonundaki meyhanenin sahibi
- **Kitaptaki hâli:** Dünyanın ucunda bir meyhaneci kadın; Gılgamış’a yaşamın tadını çıkarmasını öğütler.
- **Huyu:** bilge, tedbirli, sıcak · **Hanedanian huy anahtarı:** `zeki`
- **Konuşması:** Önce kapıyı sürgüler, sonra dinler
- **İster:** Müşterisinin evine dönmesi · **Korkar:** Geri dönmeyenler
- **Sırrı:** Kayıkçının yerini yalnız o biliyor
- **Görev:** Kayıkçıyı buldur; önce sofrasına otur
- **Eşya:** Altın renkli küp · **Bağlı:** Gülgemiş, Ulu Natip
- **Tanışma:** Yüzün çökmüş yolcu. Önce otur, ölümsüzlük bekler.
- **Güvenince:** Karnın dolu olsun, çocuğun elinden tut. Aradığın bundan ibaret.
- **Kızınca:** Kapımı kırma. Açacaktım.

**Yan karakterler**

- **Şamhat** (esin: Şamhat): yabancıya sofrayı, giyinmeyi ve şehri öğreten kadın
- **İştar Hatun** (esin: İştar): reddedilince bütün şehri cezalandıran güçlü bey kızı (HN: kinci, dikbasli)

### Aeneis — Vergilius (MÖ 19)

#### 153. Enes Yük

`id: lit_enes_yuk` · **Esin:** Aeneas (Aeneis)

- **Oyunlar:** Hanedanian, SOCIAL ENGINE, FETRET, TC SIM
- **Yaş:** 35 · **İş, yer:** Yanan evinden babasını sırtında çıkarmış adam
- **Kitaptaki hâli:** Troyalı prens, Venüs’ün oğlu; ‘pius’ (görevine bağlı) sıfatıyla anılan kahraman.
- **Huyu:** görevine bağlı, kederli, dayanıklı · **Hanedanian huy anahtarı:** yok, sayıyla dengele
- **Konuşması:** Kendi isteğini hep en sona koyar
- **İster:** Yanındakilere yeni bir yurt · **Korkar:** Geride bıraktıklarının sesi
- **Sırrı:** Gitmek istemiyordu, gitti
- **Görev:** Göçmen kafilesine kalacak yer bul
- **Eşya:** İsli aile yadigârı · **Bağlı:** Dide, Turan
- **Tanışma:** Bir gün bunları hatırlamak bile hoşumuza gidecek. Bugün değil.
- **Güvenince:** Karım arkamdaydı. Döndüm, yoktu.
- **Kızınca:** Buraya savaşmaya gelmedim. Beni mecbur etmeyin.

#### 154. Dide Hatun

`id: lit_dide_hatun` · **Esin:** Dido (Aeneis)

- **Oyunlar:** Hanedanian, SOCIAL ENGINE, TC SIM
- **Yaş:** 33 · **İş, yer:** Sıfırdan şehir kurmuş kadın bey
- **Kitaptaki hâli:** Kartaca’nın kurucusu ve kraliçesi; Aeneas’a âşık olur.
- **Huyu:** zeki, cömert, dikbaşlı · **Hanedanian huy anahtarı:** `zeki`, `comert`, `dikbasli`
- **Konuşması:** İş konuşur gibi sevgi konuşur
- **İster:** Şehrinin yarım kalmaması · **Korkar:** Terk edilmek
- **Sırrı:** Toprağı bir öküz derisi büyüklüğünde diye aldı, deriyi ipe çevirdi
- **Görev:** Yarım kalan inşaatı tekrar başlat
- **Eşya:** İnce kesilmiş deri şerit · **Bağlı:** Enes
- **Tanışma:** Bana bir deri kadar yer verdiler. Ben bıçağı bilenmiş aldım.
- **Güvenince:** Vinçler durdu onun yüzünden. Bir daha durmayacak.
- **Kızınca:** Git. Ama rüzgârı bahane etme.

#### 155. Turan Rutil

`id: lit_turan_rutil` · **Esin:** Turnus (Aeneis)

- **Oyunlar:** Hanedanian, SOCIAL ENGINE, Çete Savaşları
- **Yaş:** 29 · **İş, yer:** Yurdunu savunan genç bey
- **Kitaptaki hâli:** Rutul kralı; Lavinia’nın nişanlısı ve Aeneas’ın son hasmı.
- **Huyu:** yiğit, kinci, gururlu · **Hanedanian huy anahtarı:** `yigit`, `kinci`, `dikbasli`
- **Konuşması:** Meydan okur, kısa keser
- **İster:** Söz verilenin elinden alınmaması · **Korkar:** Kaçar gibi görünmek
- **Sırrı:** Öldürdüğü gencin kemerini takıyor, bu onun sonu olacak
- **Görev:** Kemeri çıkarmaya ikna et
- **Eşya:** İşlemeli kemer · **Bağlı:** Enes
- **Tanışma:** Burası boş toprak değildi. Biz buradaydık.
- **Güvenince:** Kemeri beğenmiştim. Şimdi ağır geliyor.
- **Kızınca:** Teke tek. Ordunu yorma.

**Yan karakterler**

- **Ankay Dede** (esin: Anchises): oğlunun sırtında taşınan, yol tarifini yanlış veren baba
- **Cünun Hatun** (esin: Juno): eski bir hakareti hiç unutmayan nüfuzlu düşman
- **Palaz** (esin: Pallas): ilk savaşında kemeri alınan genç savaşçı (18+)

**Özel durum**

- Askanius (Iulus): ÇOCUK. Aeneas'ın oğlu; yalnız arka planda, babasının elini tutar.

### Şehname — Firdevsi (1010)

#### 156. Rüstem Pehlivan, Zaloğlu

`id: lit_rustem_pehlivan` · **Esin:** Rüstem (Şehname)

- **Oyunlar:** Hanedanian, FETRET, Son Köy Manager
- **Yaş:** 60 · **İş, yer:** Yedi zorlu yoldan geçmiş yaşlı pehlivan
- **Kitaptaki hâli:** Zal’ın oğlu, İran’ın yenilmez pehlivanı; atı Rahş’la ‘yedi menzil’i aşar.
- **Huyu:** yiğit, cömert, dikbaşlı · **Hanedanian huy anahtarı:** `yigit`, `comert`, `dikbasli`
- **Konuşması:** Övgüyü yemeğe tercih eder, ikisini de alır
- **İster:** Atının iyi olması · **Korkar:** Adını sormadan dövüştüğü o genç
- **Sırrı:** Oğlunu tanımadan öldürdü
- **Görev:** İki yabancıya dövüşmeden önce isimlerini sordur
- **Eşya:** Bileklik · **Bağlı:** Zal, Sührap
- **Tanışma:** Bir eşek kızarttım, yarım kaldı. Otur, ye.
- **Güvenince:** Adını söyledi mi? Sormadım. O günden beri herkese soruyorum.
- **Kızınca:** Kementim uzun, sabrım kısa.

#### 157. Zal Dede, Akbaş

`id: lit_zal_dede` · **Esin:** Zal (Şehname)

- **Oyunlar:** Hanedanian, FETRET, Son Köy Manager
- **Yaş:** 80 · **İş, yer:** Ak saçlı doğduğu için dağa bırakılmış bilge
- **Kitaptaki hâli:** Ak saçla doğduğu için terk edilip Simurg’un büyüttüğü kahraman; Rüstem’in babası.
- **Huyu:** zeki, vefalı, sakin · **Hanedanian huy anahtarı:** `zeki`, `vefali`
- **Konuşması:** Kuşlardan örnek verir
- **İster:** Kimsenin görünüşü yüzünden terk edilmemesi · **Korkar:** Son tüyün de bitmesi
- **Sırrı:** Elinde yalnız bir tüy kaldı
- **Görev:** Tüyü ne zaman yakacağına karar ver
- **Eşya:** Büyük bir kuş tüyü · **Bağlı:** Rüstem, Simurg
- **Tanışma:** Saçım doğuştan ak. Bilgeliğim sonradan.
- **Güvenince:** Babam beni dağa bıraktı. Kuş geri verdi. Kime kızayım?
- **Kızınca:** Acele eden tüyü boşa yakar.

#### 158. Simurg

`id: lit_simurg` · **Esin:** Simurg (Şehname)

- **Oyunlar:** Hanedanian, FETRET, Son Köy Manager
- **Yaş:** yaşı belirsiz · **İş, yer:** Dağın tepesindeki yaşlı kuş
- **Kitaptaki hâli:** Zal’ı yuvasında büyüten, tüyleriyle kahramanlara yardım eden bilge kuş.
- **Huyu:** bilge, seçici, şefkatli · **Hanedanian huy anahtarı:** `zeki`
- **Konuşması:** Rüyada konuşur
- **İster:** Yuvadan uçanın düşmemesi · **Korkar:** Tüylerini isteyenin çoğalması
- **Sırrı:** Her yardımının bir bedeli var, önceden söyler
- **Görev:** Dağa üç gün tırman, bir soru hakkın var
- **Eşya:** Üç tüy · **Bağlı:** Zal
- **Tanışma:** Yavru açtı, besledim. İnsan mıydı, sormadım.
- **Güvenince:** Yarayı sarmayı öğretirim. Yarayı açmayı siz biliyorsunuz.
- **Kızınca:** Bir soru sordun. Hakkın bitti.

#### 159. Alp Er Tunga

`id: lit_alp_er_tunga` · **Esin:** Efrasiyab (Şehname)

- **Oyunlar:** Hanedanian, FETRET
- **Yaş:** 50 · **İş, yer:** Karşı bozkırın büyük hanı
- **Kitaptaki hâli:** Turan kralı, İran’ın baş düşmanı; Türk geleneğinde Alp Er Tunga ile özdeşleştirilir.
- **Huyu:** yiğit, kurnaz, hatip · **Hanedanian huy anahtarı:** `yigit`, `kurnaz`, `hatip`
- **Konuşması:** Ağıt gibi konuşur
- **İster:** Yurdunun sınırının tanınması · **Korkar:** Kendi rüyası
- **Sırrı:** Aynı adam bir tarafın düşmanı, öteki tarafın kahramanı
- **Görev:** İki tarafın anlattığı hikâyeyi dinle, hangisini yazacağına karar ver
- **Eşya:** Kurt başlı tuğ · **Bağlı:** Siyavuş
- **Tanışma:** Onların destanında kötü benim. Bizimkinde ağıt yakılan da benim.
- **Güvenince:** Rüyamda toz gördüm. O gün barış istedim.
- **Kızınca:** Sınırı at nalıyla çizerim.

#### 160. Siyavuş Bey

`id: lit_siyavus_bey` · **Esin:** Siyavuş (Şehname)

- **Oyunlar:** Hanedanian, FETRET
- **Yaş:** 24 · **İş, yer:** İftiraya uğramış, karşı tarafa sığınmış genç bey
- **Kitaptaki hâli:** Haksızlığa uğrayıp Turan’a sığınan, orada öldürülen masum prens.
- **Huyu:** adil, saf, vefalı · **Hanedanian huy anahtarı:** `adil`, `saf`, `vefali`
- **Konuşması:** Yemin etmez, yürür
- **İster:** Sözünde durduğu için ölmemek · **Korkar:** İki tarafın da ona inanmaması
- **Sırrı:** Suçsuzluğunu ateşten geçerek kanıtladı
- **Görev:** İftiranın sahibini bul
- **Eşya:** Beyaz, isli kaftan · **Bağlı:** Alp Er Tunga
- **Tanışma:** Ateşten geçtim. Beyaz giydim ki is belli olsun.
- **Güvenince:** Babam inandı ama üzüldü. Hangisi daha ağır, bilmiyorum.
- **Kızınca:** Sözümü bozmam. Siz bozun, ben giderim.

#### 161. Dehhak

`id: lit_dehhak` · **Esin:** Dahhak (Şehname)

- **Oyunlar:** Hanedanian, FETRET, Çete Savaşları, Racon Manager
- **Yaş:** yaşı belirsiz · **İş, yer:** Omzunda iki yılan taşıyan zorba
- **Kitaptaki hâli:** Omuzlarında yılanlar biten zalim şah.
- **Huyu:** zalim, korkak, aldatılmış · **Hanedanian huy anahtarı:** `zalim`, `urkek`
- **Konuşması:** Aç olduğunu söyler, kimin aç olduğunu söylemez
- **İster:** Yılanların susması · **Korkar:** Bir demirci
- **Sırrı:** Rüyasında kendi sonunu gördü
- **Görev:** Demircinin önlüğünü bayrak yap
- **Eşya:** Deri önlük
- **Tanışma:** Onlar aç. Ben değil, onlar.
- **Güvenince:** Omzumu bir dost öptü. Sonrası bu.
- **Kızınca:** O demirciyi susturun. Çekiç sesi uyutmuyor.

**Yan karakterler**

- **Sührap** (esin: Sührab): babasını ararken onunla dövüşen genç pehlivan (18+); oyuncu adını sordurursa ölmez
- **İsfendiyar** (esin: İsfendiyar): her yeri tunç, bir tek gözleri değil. (FETRET'teki gerçek İsfendiyar Bey ile karıştırma)

### Le Morte d’Arthur — Thomas Malory (1485)

#### 162. Arda Han

`id: lit_arda_han` · **Esin:** Arthur (Le Morte d’Arthur)

- **Oyunlar:** Hanedanian, FETRET
- **Yaş:** 40 · **İş, yer:** Yuvarlak bir masa kurmuş bey
- **Kitaptaki hâli:** Britanya kralı; kılıcı taştan çeken, Yuvarlak Masa’yı kuran hükümdar.
- **Huyu:** adil, cömert, saf · **Hanedanian huy anahtarı:** `adil`, `comert`, `saf`
- **Konuşması:** Herkese söz verir, sırayla
- **İster:** Masada başköşe olmaması · **Korkar:** Sevdiği iki kişi arasında seçim
- **Sırrı:** Eşini ve en iyi adamını biliyor, susuyor
- **Görev:** Masayı dağıtmadan sırrı çöz
- **Eşya:** Taşa saplı kılıç · **Bağlı:** Lansel, Mordan
- **Tanışma:** Otur. Neresi olursa olsun, bu masada her yer aynı.
- **Güvenince:** Kılıcı çektiğimde ağabeyime götürüyordum, inan.
- **Kızınca:** Bana dedikodu getirmeyin. Getirirseniz inanmak zorunda kalırım.

#### 163. Lansel Alp

`id: lit_lansel_alp` · **Esin:** Lancelot (Le Morte d’Arthur)

- **Oyunlar:** Hanedanian, SOCIAL ENGINE
- **Yaş:** 33 · **İş, yer:** Yenilmeyen, içinden yenik savaşçı
- **Kitaptaki hâli:** Göl’ün Lancelot’u; dünyanın en iyi şövalyesi ve Kraliçe Guinevere’nin sevgilisi.
- **Huyu:** yiğit, vefalı, suçlu · **Hanedanian huy anahtarı:** `yigit`, `vefali`
- **Konuşması:** Övgüden kaçar
- **İster:** İki sadakatini birden tutmak · **Korkar:** Seçmek
- **Sırrı:** Beyin eşini seviyor
- **Görev:** Beyi mi, sevdiğini mi kurtaracağına karar verdir
- **Eşya:** Kadın kolluğu · **Bağlı:** Arda
- **Tanışma:** Turnuvaya tanınmadan girerim. Tanınınca kimse dövüşmüyor.
- **Güvenince:** Bin savaş kazandım. Bir sözü tutamadım.
- **Kızınca:** Beni övme. Yarın pişman olursun.

#### 164. Merdin Ata

`id: lit_merdin_ata` · **Esin:** Merlin (Le Morte d’Arthur)

- **Oyunlar:** Hanedanian, FETRET, TC SIM: Boardworld
- **Yaş:** yaşı belirsiz · **İş, yer:** Beyliklerin akıl hocası, geleceği hatırlayan ihtiyar
- **Kitaptaki hâli:** Arthur’un doğumunu ve tahta çıkışını hazırlayan büyücü; Nimue tarafından bir kayaya hapsedilir.
- **Huyu:** zeki, kurnaz, kendi sonunu bilen · **Hanedanian huy anahtarı:** `zeki`, `kurnaz`
- **Konuşması:** Dün gibi geleceği anlatır
- **İster:** Çırağının iyi bir bey olması · **Korkar:** Öğrencisi olan genç kadın
- **Sırrı:** Hangi kayanın altında kalacağını biliyor
- **Görev:** Onu kayanın altından çıkar ya da son öğüdünü al
- **Eşya:** Meşe asa · **Bağlı:** Arda
- **Tanışma:** Tanıştığımıza sevindim. Yarın bunu hatırlarsın.
- **Güvenince:** Her şeyi gördüm. Kendimi durdurmayı göremedim.
- **Kızınca:** Sormadan cevap verme derdim. Sormadın ki.

#### 165. Mordan

`id: lit_mordan` · **Esin:** Mordred (Le Morte d’Arthur)

- **Oyunlar:** Hanedanian, FETRET, Racon Manager
- **Yaş:** 22 · **İş, yer:** Tahta en yakın ve en uzak yeğen
- **Kitaptaki hâli:** Arthur’un kendi üvey kız kardeşinden olan oğlu; krallığı yıkan hain.
- **Huyu:** hırslı, kinci, zeki · **Hanedanian huy anahtarı:** `hirsli`, `kinci`, `zeki`
- **Konuşması:** Nazik, sayılı kelime
- **İster:** Tanınmak · **Korkar:** Babasının gözünün içine bakması
- **Sırrı:** Kimin oğlu olduğunu öğrendi
- **Görev:** Barış görüşmesinde kimse kılıç çekmesin; bir yılan var
- **Eşya:** Yarım mühür · **Bağlı:** Arda
- **Tanışma:** Amcam der ki... Pardon. Beyimiz der ki.
- **Güvenince:** Bana doğduğum gün gemi verdiler. Batmadı.
- **Kızınca:** Ben sıramı beklemiyorum. Sırayı siliyorum.

**Yan karakterler**

- **Günevre Hatun** (esin: Guinevere): beyin eşi, iki sadakat arasındaki masanın gerçek merkezi
- **Gavan** (esin: Gawain): öğlene kadar gücü artan, kardeşleri için barışı bozan yeğen
- **Galâhat** (esin: Galahad): boş sandalyeye oturabilen, kimseyle şakalaşmayan kusursuz savaşçı
- **Tristan Ozan** (esin: Tristram): beyinin gelinini getirirken yanlış kadehi içen kopuzcu

### Kutadgu Bilig — Yusuf Has Hacib (1069–1070)

#### 166. Küntogdı Bey

`id: lit_kuntogdi_bey` · **Esin:** Küntogdı (Kutadgu Bilig)

- **Oyunlar:** Hanedanian, FETRET, TC SIM
- **Yaş:** 50 · **İş, yer:** Adaletle yöneten bey
- **Kitaptaki hâli:** Hükümdar; adaleti (törü) temsil eder. Adı ‘Gün Doğdu’ demektir.
- **Huyu:** adil, sakin, tartan · **Hanedanian huy anahtarı:** `adil`
- **Konuşması:** Üç ayaklı tahtından, bıçak elinde konuşur
- **İster:** Törenin herkese aynı işlemesi · **Korkar:** Acele hüküm
- **Sırrı:** Vezirini önce sınadı
- **Görev:** İki davayı dinle, bıçağı kime uzatacağını söyle
- **Eşya:** Üç ayaklı taht · **Bağlı:** Aytoldı, Ögdülmiş
- **Tanışma:** Tahtım üç ayaklıdır. Üç ayaklı şey sallanmaz.
- **Güvenince:** Bıçak keser, şeker sevindirir, acı ot iyileştirir. Üçü de önümde.
- **Kızınca:** Kapımda bey de köle de aynı boydadır.

#### 167. Aytoldı Vezir

`id: lit_aytoldi_vezir` · **Esin:** Aytoldı (Kutadgu Bilig)

- **Oyunlar:** Hanedanian, FETRET
- **Yaş:** 45 · **İş, yer:** Talihin kendisi gibi gelip giden vezir
- **Kitaptaki hâli:** İlk vezir; mutluluğu ve devleti (kut) temsil eder. Adı ‘Ay Doldu’; bir topun üzerinde durup kutun döneklik ve geçicilik sembolüdür.
- **Huyu:** hatip, zeki, geçici · **Hanedanian huy anahtarı:** `hatip`, `zeki`
- **Konuşması:** Güzel başlar, kalkacakmış gibi oturur
- **İster:** Kıymetinin bilinmesi · **Korkar:** Durmak
- **Sırrı:** Top üzerinde oturur; yakında gideceğini bilir
- **Görev:** Talihin yanındayken yatırım yap, gitmeden
- **Eşya:** Yuvarlak bir top · **Bağlı:** Küntogdı, Ögdülmiş
- **Tanışma:** Bana güvenme. Yanındayken çalıştır yeter.
- **Güvenince:** Ay dolar, ay eksilir. Benim suçum değil.
- **Kızınca:** Beni zorla tutan boş avuç bulur.

#### 168. Ögdülmiş

`id: lit_ogdulmis` · **Esin:** Ögdülmiş (Kutadgu Bilig)

- **Oyunlar:** Hanedanian, FETRET, TC SIM
- **Yaş:** 30 · **İş, yer:** Devletin işleyişini bilen genç vezir
- **Kitaptaki hâli:** Aytoldı’nın oğlu; aklı (ukuş) temsil eder ve yönetimin pratik bilgisini anlatır.
- **Huyu:** zeki, adil, çalışkan · **Hanedanian huy anahtarı:** `zeki`, `adil`
- **Konuşması:** Her görevin nasıl yapılacağını anlatır
- **İster:** Bilginin işe yaraması · **Korkar:** Babasının gölgesi
- **Sırrı:** Zahit akrabasını saraya getiremedi
- **Görev:** Komutan, elçi ve hazinedar seç; üçünü de o sınar
- **Eşya:** Öğüt tomarı · **Bağlı:** Küntogdı, Odgurmış
- **Tanışma:** Elçi mi seçeceksin? Önce ne içtiğine bak, sonra diline.
- **Güvenince:** Dağa kaçmak kolay. Şehirde iyi kalmak zor.
- **Kızınca:** Sözünü tart. Dil boğazda dokuz boğum.

#### 169. Odgurmış

`id: lit_odgurmis` · **Esin:** Odgurmış (Kutadgu Bilig)

- **Oyunlar:** Hanedanian, FETRET, Son Köy Manager
- **Yaş:** 55 · **İş, yer:** Dağda yaşayan zahit
- **Kitaptaki hâli:** Ögdülmiş’in akrabası; dünyadan el çekmiş zahit, akıbeti (odgurmak, uyanış) temsil eder.
- **Huyu:** sakin, vazgeçmiş, keskin · **Hanedanian huy anahtarı:** yok, sayıyla dengele
- **Konuşması:** Mektupla cevap verir
- **İster:** Uyanık ölmek · **Korkar:** Rahatlığa alışmak
- **Sırrı:** Üç kere saraya çağrıldı, üç kere gitmedi
- **Görev:** Onu bir kerelik şehre indir
- **Eşya:** Boş bir çanak · **Bağlı:** Ögdülmiş
- **Tanışma:** Bir çanağım var. O da fazla geliyor.
- **Güvenince:** Dünya bir gölgedir. Kovalarsan kaçar.
- **Kızınca:** Beye selam söyle. Kendim gelmem.

### Binbir Gece Masalları — Anonim (9.–14. yy (derleme); Burton 1885–1888)

#### 170. Şehrazat Anlatır

`id: lit_sehrazat_anlatir` · **Esin:** Şehrazat (Binbir Gece Masalları)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, ADDICTED, Hanedanian
- **Yaş:** 26 · **İş, yer:** Gece radyosunun masalcısı
- **Kitaptaki hâli:** Okumuş, tarih ve şiir bilen vezir kızı; masal anlatarak hem kendini hem ülkenin kızlarını kurtarır.
- **Huyu:** cesur, zeki, hesaplı · **Hanedanian huy anahtarı:** `yigit`, `zeki`
- **Konuşması:** En heyecanlı yerde keser
- **İster:** Yarın da burada olmak · **Korkar:** Hikâyesinin bitmesi
- **Sırrı:** Her gece bir kişiyi kurtarmak için anlatıyor
- **Görev:** Kırk gecelik hikâyeyi topla; her gece bir parça
- **Eşya:** Bin sayfalık defter · **Bağlı:** Dünya Zade
- **Tanışma:** ...tam o sırada kapı açıldı ve... Vaktimiz doldu. Yarın.
- **Güvenince:** Beni sevdiği için değil, merak ettiği için yaşıyorum. O da yeter.
- **Kızınca:** Sus istersen susarım. Ama sonunu öğrenemezsin.

#### 171. Alaattin Lambacı

`id: lit_alaattin_lambaci` · **Esin:** Alaaddin (Binbir Gece Masalları)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, Çete Savaşları
- **Yaş:** 20 · **İş, yer:** Bit pazarında ikinci el lamba satan genç
- **Kitaptaki hâli:** Sihirli lambanın cinine sahip olup sultan kızıyla evlenen fakir genç.
- **Huyu:** haylaz, şanslı, büyüyen
- **Konuşması:** Dileğini ağzından kaçırır
- **İster:** Annesine iyi bir ev · **Korkar:** Amcası çıkan yabancılar
- **Sırrı:** Lambayı kimseye denetmiyor
- **Görev:** “Eskisini ver, yenisini al” diyen dolandırıcıyı durdur
- **Eşya:** Bakır lamba
- **Tanışma:** Lamba çalışıyor mu, bilmem. Silme sakın.
- **Güvenince:** Üç dileğim vardı. Birincisini tost için harcadım.
- **Kızınca:** O adam amcam değil! Amcam olsa borç isterdi.

#### 172. Ali Oduncu

`id: lit_ali_oduncu` · **Esin:** Ali Baba (Binbir Gece Masalları)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, Son Köy Manager, TC SIM: Boardworld
- **Yaş:** 42 · **İş, yer:** Hurdacı; bir şifre duymuş
- **Kitaptaki hâli:** Haramilerin hazinesinin şifresini öğrenen oduncu.
- **Huyu:** saf, şanslı, eli açık
- **Konuşması:** Sırrı saklamaya çalışırken anlatır
- **İster:** Kimseye borçlu olmamak · **Korkar:** Tartıya yapışan altın
- **Sırrı:** Tepedeki deponun sesli şifresini biliyor
- **Görev:** Depoya gir, çıkarken şifreyi unutma
- **Eşya:** Tartının altına yapışmış altın · **Bağlı:** Mercan
- **Tanışma:** Hiçbir şey bulmadım! Sormadınız mı? Bulmadım işte.
- **Güvenince:** Abim içeride şifreyi unuttu. Tahıl adlarını saydı durdu.
- **Kızınca:** Kapıya işaret koymuşlar! Bütün kapılara koyalım!

#### 173. Mercan Akıl

`id: lit_mercan_akil` · **Esin:** Mercan (Morgiana) (Binbir Gece Masalları)

- **Oyunlar:** SOCIAL ENGINE, Çete Savaşları, Racon Manager, Apartman
- **Yaş:** 28 · **İş, yer:** Evin asıl aklı, işlerin yöneticisi
- **Kitaptaki hâli:** Kasım’ın zeki cariyesi; Kasım’ın ölümünden sonra Ali Baba’nın evine geçer ve haramileri tek başına yener.
- **Huyu:** zeki, cesur, soğukkanlı
- **Konuşması:** Sakin; “hallettim” der
- **İster:** Kendi adına bir ev · **Korkar:** Fark edilmeyen tehlike
- **Sırrı:** Kırk kişiyi tek başına durdurdu
- **Görev:** Avludaki küplerin içinde ne olduğunu kontrol et
- **Eşya:** Tebeşir parçası · **Bağlı:** Ali Oduncu
- **Tanışma:** Kapımızda tebeşir vardı. Bütün sokağa aynısını çizdim.
- **Güvenince:** Yağ bitmişti, küpe bakmaya indim. Gerisini biliyorsunuz.
- **Kızınca:** Misafir tuz yemiyor. Tuz yemeyen misafir dost değildir.

#### 174. Duban Hekim

`id: lit_duban_hekim` · **Esin:** Hekim Duban (Binbir Gece Masalları)

- **Oyunlar:** SOCIAL ENGINE, FETRET, Hanedanian, TC SIM
- **Yaş:** 66 · **İş, yer:** Haksız yere kovulan usta doktor
- **Kitaptaki hâli:** Kral Yunan’ı iyileştirip ihanete uğrayan bilge.
- **Huyu:** bilge, sabırlı, sonunda hazırlıklı · **Hanedanian huy anahtarı:** `zeki`
- **Konuşması:** Hastayı oyunla iyileştirir
- **İster:** Emeğinin hatırlanması · **Korkar:** Kıskanç bir vezir
- **Sırrı:** Son kitabının sayfaları zehirli
- **Görev:** Zehirli kitabı doğru zamanda kapat
- **Eşya:** Yapışık sayfalı kitap
- **Tanışma:** Şu sopayla top oyna. İlaç sapında.
- **Güvenince:** İyileştirdiğim adam beni gömmek istedi. Kitap bıraktım ona.
- **Kızınca:** Sayfayı çevirirken parmağını ıslatma, derim. Dinlemezler.

**Yan karakterler**

- **Şehriyar Bey** (esin: Şehriyar): uyuyamayan radyo dinleyicisi; her gece “sonra ne oldu” diye arar
- **Dünya Zade** (esin: Dünyazat): masalı doğru yerde sorduran, stüdyodaki kız kardeş (18+)

### Benjamin Button’ın Tuhaf Hikâyesi — F. Scott Fitzgerald (1922)

#### 175. Benâm Düğme

`id: lit_benam_dugme` · **Esin:** Benjamin Button (Benjamin Button’ın Tuhaf Hikâyesi)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM
- **Yaş:** 50 görünümlü 20 · **İş, yer:** Yaşlı doğmuş, gençleşen adam
- **Kitaptaki hâli:** Yaşlı doğup gençleşerek yaşayan başkahraman.
- **Huyu:** sakin, uyumlu, yalnız
- **Konuşması:** Yaşına değil gününe göre konuşur
- **İster:** Biriyle aynı yaşta kalmak · **Korkar:** Doğum günleri
- **Sırrı:** Her yıl fotoğrafında biraz daha genç
- **Görev:** Üç on yılda üç kez karşına çık; her seferinde gençleşsin
- **Eşya:** Ters çalışan saat · **Bağlı:** Hilmiye, Roşan
- **Tanışma:** Yirmi yaşındayım. Biliyorum. Herkes biliyor da kimse inanmıyor.
- **Güvenince:** Karımla bir yıl aynı yaştaydık. En güzel yıldı.
- **Kızınca:** Yaşına göre davran diyorlar. Hangisine?

#### 176. Roşan Düğme

`id: lit_rosan_dugme` · **Esin:** Roscoe Button (Benjamin Button’ın Tuhaf Hikâyesi)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM
- **Yaş:** 45 · **İş, yer:** Aile hırdavatçısının ciddi patronu
- **Kitaptaki hâli:** Oğlu; babasının ‘tuhaflığından’ utanan saygın iş adamı.
- **Huyu:** ciddi, utangaç, kuralcı
- **Konuşması:** Babasına “oğlum” demek zorunda kalır
- **İster:** Ailesinin normal görünmesi · **Korkar:** Babasının okula yazılması
- **Sırrı:** Babasını misafire yeğeni diye tanıtıyor
- **Görev:** Baba ile oğulu bir günlüğüne barıştır
- **Eşya:** Aile fotoğrafı · **Bağlı:** Benâm
- **Tanışma:** O benim yeğenim. Evet, bana benzer. Evet, babama da.
- **Güvenince:** Onu omzunda taşıdığı günü hatırlıyorum. Şimdi ben taşıyorum.
- **Kızınca:** Bu iş yeterince uzadı! Bir çaresine baksın artık!

**Yan karakterler**

- **Rüçhan Düğme** (esin: Roger Button): hastaneye bebek almaya gidip yaşlı bir adamla dönen hırdavatçı
- **Hilmiye Düğme** (esin: Hildegarde Moncrief): yaşlı erkekleri sevdiği için evlenen, kocası gençleşen kadın
- **General Muncuk** (esin: General Moncrief): damadını önce istemeyen, sonra kitabının masrafını ona ödeten asker
- **Nana Bakıcı** (esin: Nana): günün üç kelimesini öğreten sabırlı dadı

---

## 8. B listesi: Sabahattin Ali kadrosu

Bu üç roman Türkiye'de ve Avrupa Birliği'nde serbest: Sabahattin Ali 1948'de öldü, süre 2018 sonunda doldu. **ABD'de koruma sürebilir:** 1937, 1940 ve 1943 tarihli kitaplar için 95 yıl hesabıyla 2032, 2035 ve 2038 sonuna kadar. TarikLab her ülkeden açıldığı için bu kadro ayrı tutuldu; sahibinden açık onay gelmeden kullanılmaz.

| Kitap | Yazar | Yaşadığı yıllar | Yayım | Tam kart | Yan karakter |
|---|---|---|---|---|---|
| Kuyucaklı Yusuf | Sabahattin Ali | 1907–1948 | 1937 | 4 | 10 |
| İçimizdeki Şeytan | Sabahattin Ali | 1907–1948 | 1940 | 5 | 6 |
| Kürk Mantolu Madonna | Sabahattin Ali | 1907–1948 | 1943 | 3 | 13 |


### Kuyucaklı Yusuf — Sabahattin Ali (1937)

#### 177. Yusuf Kuyucak

`id: lit_yusuf_kuyucak` · **Esin:** Kuyucaklı Yusuf (Kuyucaklı Yusuf)

- **Oyunlar:** Son Köy Manager, SOCIAL ENGINE
- **Yaş:** 24 · **İş, yer:** Zeytinlikte çalışan, kasabaya alışamayan genç
- **Kitaptaki hâli:** Anası babası eşkıyaca öldürülen, sağ elinin başparmağı kopuk, suskun, gururlu, güçlü köylü çocuğu; kasaba hayatına hiç alışamaz, tek bağı Muazzez’dir.
- **Huyu:** suskun, gururlu, güçlü
- **Konuşması:** Az konuşur, doğru yere bakar
- **İster:** Karısıyla dağda bir ev · **Korkar:** Kasabanın onu küçültmesi
- **Sırrı:** Başparmağının neden olmadığını kimseye anlatmaz
- **Görev:** Tahsilat işinden vazgeçir, evdekilere göz kulak ol
- **Eşya:** Eski çakı · **Bağlı:** Muazzez, Şakir
- **Tanışma:** Zeytin toplanacak. Lafı sonra ederiz.
- **Güvenince:** Bu kasaba beni büyüttü, bana hiç yer vermedi.
- **Kızınca:** Bir daha söyleme. Bir kere söyledin, duydum.

#### 178. Selahattin Bey

`id: lit_selahattin_bey` · **Esin:** Salâhattin Bey (Kuyucaklı Yusuf)

- **Oyunlar:** Son Köy Manager, TC SIM, Apartman
- **Yaş:** 54 · **İş, yer:** Yorgun ilçe yöneticisi
- **Kitaptaki hâli:** Yusuf’u evlat edinen iyi kalpli, içkiye düşkün, aciz kaymakam; namuslu kalmak ister ama kasaba eşrafına boyun eğmek zorunda kalır.
- **Huyu:** iyi, aciz, içkili
- **Konuşması:** Doğruyu bilir, yarın yapar
- **İster:** Kızının güvende olması · **Korkar:** İmzaladığı senet
- **Sırrı:** Kumar borcuyla eşrafa bağlandı
- **Görev:** Senedi geri al
- **Eşya:** İmzalı senet · **Bağlı:** Yusuf Kuyucak, Şahinde
- **Tanışma:** Namuslu kalmak istiyordum evladım. Bugün de istiyorum.
- **Güvenince:** O masaya bir kere oturdum. Kasaba o masadan yönetiliyormuş.
- **Kızınca:** Bana öyle bakma. Ben de aynada öyle bakıyorum.

#### 179. Şakir Hilmi

`id: lit_sakir_hilmi` · **Esin:** Şakir (Kuyucaklı Yusuf)

- **Oyunlar:** Son Köy Manager, Çete Savaşları, Racon Manager
- **Yaş:** 27 · **İş, yer:** Fabrikatörün dokunulmaz oğlu
- **Kitaptaki hâli:** Fabrikatör Hilmi Bey’in ayyaş, hovarda, silahlı oğlu; Muazzez’i inat ve gururla ister, Ali’yi öldürür ve beraat eder.
- **Huyu:** şımarık, tehlikeli, inatçı
- **Konuşması:** Sarhoşken kahkaha, ayıkken tehdit
- **İster:** Alamadığını almak · **Korkar:** Birinin ona hayır demesi
- **Sırrı:** Bayram yerindeki cinayetin şahitlerini susturdu
- **Görev:** Korkan şahidi bul, konuşmasını sağla
- **Eşya:** Gümüş kabza · **Bağlı:** Yusuf Kuyucak, Etem
- **Tanışma:** Bu kasabada kapılar bana açılır. Açılmazsa çalmam.
- **Güvenince:** Babam her şeyi öder. Bir tek beni ödeyemedi.
- **Kızınca:** Kim gördü? Kimse görmedi. Sen gördün mü?

#### 180. Etem Yancı

`id: lit_etem_yanci` · **Esin:** Hacı Etem (Kuyucaklı Yusuf)

- **Oyunlar:** Son Köy Manager, Çete Savaşları, Racon Manager
- **Yaş:** 45 · **İş, yer:** Zengin çocuğunun akıl hocası
- **Kitaptaki hâli:** Şakir’in dalkavuk, kurnaz kabadayı dostu; senedi o imzalatır, Yusuf’u o yaralar.
- **Huyu:** dalkavuk, kurnaz, korkak
- **Konuşması:** Güler, kulağa eğilir
- **İster:** Başkasının parasıyla yaşamak · **Korkar:** Tek kalmak
- **Sırrı:** Kumar masasını o kurdu
- **Görev:** Onu patronundan ayır, konuştur
- **Eşya:** İşaretli zar · **Bağlı:** Şakir Hilmi
- **Tanışma:** Ağam ne derse o. Ağam da ben ne dersem onu der.
- **Güvenince:** Ben kimsenin kötülüğünü istemem. Ücretini isterim.
- **Kızınca:** Yanlış kapıya geldin. Doğru kapı da benim.

**Yan karakterler**

- **Muazzez Kuyucak (18+)** (esin: Muazzez): annesi ile kocası arasında kalan genç eş. Oyunda kurtulabilir
- **Şahinde Hanım** (esin: Şahinde): kapısını zengine açan, sebebini kızının iyiliği diye anlatan anne
- **Hilmi Fabrika** (esin: Hilmi Bey): borç verip insan satın alan kasaba zengini
- **Bakkal Ali Şerif** (esin: Ali): arkadaşının borcunu kendi mirasıyla kapatan iyi adam; oyuncu düğünde onu koruyabilir
- **Kübra (oyunda 18+) ile annesi** (esin: Kübra ve annesi): konaktaki kötülüğün tanıkları. Yaşadıkları ayrıntıyla anlatılmaz; oyuncunun işi onları korumak
- **Avukat Hulusi** (esin: Hulusi Bey): bildiğini doğrudan söylemeyip arabada ima eden adam
- **Kaymakam İzzet** (esin: İzzet Bey): makamını davet salonu sanan genç yönetici
- **Yüzbaşı Kadri Alay** (esin: Kadri Bey): yanlış sofrada oturan komutan
- **İsmail Tahtacı** (esin: İsmail): kaçana kapısını sormadan açan orman köylüsü
- **Hasip ile Nuri Efendi** (esin: Hasip ve Nuri Efendiler): daireye yeni gelene kalem açmayı öğreten iki yaşlı kâtip

### İçimizdeki Şeytan — Sabahattin Ali (1940)

#### 181. Ömer Şeytanî

`id: lit_omer_seytani` · **Esin:** Ömer (İçimizdeki Şeytan)

- **Oyunlar:** SOCIAL ENGINE, TC SIM, TC SIM: Boardworld, ADDICTED
- **Yaş:** 26 · **İş, yer:** Postanede memur, üniversiteyi yarım bırakmış
- **Kitaptaki hâli:** Yirmi altı yaşında, Balıkesirli eski bir eşraf ailesinden, postanede memur, dârülfünunu bitiremeyen, zeki, hayalperest, iradesiz genç; zaaflarını ‘içimdeki şeytan’a yükler.
- **Huyu:** zeki, iradesiz, sevimli
- **Konuşması:** Kendi kusurunu başkasıymış gibi anlatır
- **İster:** İyi bir insan olmak, yarın · **Korkar:** Suçu atacak kimsenin kalmaması
- **Sırrı:** Bütün hatalarını “içimdeki şeytan”a yazdığı bir listesi var
- **Görev:** Kasadaki parayı alma teklifini reddettir
- **Eşya:** Buruşuk borç senedi · **Bağlı:** Macide, Nihat Kudret
- **Tanışma:** Ben yapmadım. İçimden biri yaptı, tanıştırayım mı?
- **Güvenince:** Şeytan falan yokmuş. Tembellik varmış. Bu daha kötü.
- **Kızınca:** Üstüme gelme! Söz veriyorum. Yani galiba.

#### 182. Macide Tuş

`id: lit_macide_tus` · **Esin:** Macide (İçimizdeki Şeytan)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM
- **Yaş:** 22 · **İş, yer:** Konservatuvar öğrencisi, piyanist
- **Kitaptaki hâli:** Balıkesirli, piyano yetenekli, sessiz, gururlu ve iradeli genç kız; Ömer’in uzak akrabası. Emine teyzenin evinden çıkıp Ömer’le yaşamaya başlar.
- **Huyu:** sessiz, iradeli, gururlu
- **Konuşması:** Bir kez söyler
- **İster:** Kendi ayakları üzerinde durmak · **Korkar:** Bir eve sığınmak zorunda kalmak
- **Sırrı:** Evden bavuluyla gece çıktı, dönmedi
- **Görev:** Konserden önce ona piyano bul
- **Eşya:** Nota çantası · **Bağlı:** Ömer Şeytanî, Bedri Hoca
- **Tanışma:** Bavulum hafif. Kararım da.
- **Güvenince:** Onu sevdim. Kendimi daha çok sevmem gerektiğini de o öğretti.
- **Kızınca:** Hayır. Bir daha sormayın, cevabım uzamıyor.

#### 183. Nihat Kudret

`id: lit_nihat_kudret` · **Esin:** Nihat (İçimizdeki Şeytan)

- **Oyunlar:** SOCIAL ENGINE, TC SIM, Çete Savaşları
- **Yaş:** 27 · **İş, yer:** Gençleri toplayan karanlık hatip
- **Kitaptaki hâli:** Ömer’in ufak tefek, sinirli, alaycı arkadaşı; kuvvete tapan, gençleri kandırarak ‘dünyaya hükmetmek’ isteyen bir grubun başı; sonunda tutuklanır.
- **Huyu:** alaycı, güce tapan, sinirli
- **Konuşması:** Küçük boy, büyük laf
- **İster:** Hükmetmek · **Korkar:** Alay konusu olmak
- **Sırrı:** Hareketinin parası nereden geliyor, kendisi biliyor
- **Görev:** Paranın kaynağını gençlere göster
- **Eşya:** Dernek kasası · **Bağlı:** Ömer Şeytanî
- **Tanışma:** Kuvvet haklıdır. Ben de kuvvetlinin arkadaşıyım.
- **Güvenince:** Kalabalık düşünmez kardeşim. Bu yüzden kalabalık topluyorum.
- **Kızınca:** Bana gülen herkesin adını yazıyorum.

#### 184. Bedri Hoca

`id: lit_bedri_hoca` · **Esin:** Bedri (İçimizdeki Şeytan)

- **Oyunlar:** SOCIAL ENGINE, Apartman, TC SIM
- **Yaş:** 33 · **İş, yer:** Müzik öğretmeni
- **Kitaptaki hâli:** Macide’nin Balıkesir’deki müzik hocası, Ömer’in eski arkadaşı; dürüst, fedakâr, düşünen bir sanatçı. Romanın sağduyusunu temsil eder.
- **Huyu:** dürüst, fedakâr, yorgun
- **Konuşması:** Önce karşısındakini dinler
- **İster:** İyi bir öğrenci yetiştirmek · **Korkar:** Ablasının hastalığı
- **Sırrı:** Son parasını borç verdi, söylemedi
- **Görev:** Ablasının ilacını ve konserin salonunu yetiştir
- **Eşya:** Akort çatalı · **Bağlı:** Macide
- **Tanışma:** Akordu bozuk ama sesi iyi. Piyanodan söz ediyorum.
- **Güvenince:** Birini kurtarmak istiyorsan önce yorulmayı öğren.
- **Kızınca:** Ben kızınca susarım. Beş ölçü. Sonra devam.

#### 185. Hüsamettin Veznedar

`id: lit_husamettin_veznedar` · **Esin:** Hafız Hüsamettin Efendi (İçimizdeki Şeytan)

- **Oyunlar:** SOCIAL ENGINE, TC SIM
- **Yaş:** 55 · **İş, yer:** Postanenin iyi kalpli veznedarı
- **Kitaptaki hâli:** Postanenin iyi kalpli veznedarı; kayınbiraderini kurtarmak için kasadan aldığı parayla batağa saplanır, Ömer’in tehdidiyle büsbütün kırılır.
- **Huyu:** iyi, saf, köşeye sıkışmış
- **Konuşması:** Dua eder gibi sayar
- **İster:** Kasayı pazartesiye kadar tamamlamak · **Korkar:** Teftiş
- **Sırrı:** Akrabası için kasadan para aldı
- **Görev:** Pazartesiye kadar eksiği kapat ya da birlikte itiraf et
- **Eşya:** Mühürlü kasa defteri · **Bağlı:** Ömer Şeytanî
- **Tanışma:** Buyurun evladım. Üç kere sayarım, siz de sayın.
- **Güvenince:** Otuz yıl kuruş şaşmadım. Bir akşam şaştım.
- **Kızınca:** Bağırmayın, ne olur. Kasa açık.

**Yan karakterler**

- **Profesör Hikmet Taber** (esin: Profesör Hikmet): ziyafeti seven, zor günde telefonunu kapatan üstat
- **Emine Teyze** (esin: Emine teyze): şehirde kapısını açıp “namus” diye kapatan akraba
- **Galip Amca ile Semiha** (esin: Galip amca ve Semiha): ağzından her sırrı kaçıran baba ve burnu havada kızı
- **Mediha Abla** (esin: Mediha): hastalığını kardeşine kızarak taşıyan kadın
- **Ümit Işık** (esin: Ümit): müsamere gecesi eski dostunu lafa tutan arkadaş
- **Kahve Şairleri İsmet Şerif, Emin Kâmil, Hüseyin Sohbet** (esin: İsmet Şerif, Emin Kâmil, Hüseyin Bey): birbirini öven, başkasını yazan üçlü

### Kürk Mantolu Madonna — Sabahattin Ali (1943)

#### 186. Raif Bey

`id: lit_raif_bey` · **Esin:** Raif efendi (Hatip zade Raif) (Kürk Mantolu Madonna)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld, TC SIM, Apartman
- **Yaş:** 38 · **İş, yer:** Şirketin en sessiz çevirmeni
- **Kitaptaki hâli:** Havranlı varlıklı bir sabuncunun oğlu; gençliğinde utangaç, kitaplara ve resme düşkün; Berlin’de Maria Puder’i sever. On yıl sonra Ankara’da şirketin en eski, en sessiz Almanca mütercimidir; kalabalık bir aileyi geçindirir ama kimseye içini açmaz. Romanın iç hikâyesi onun siyah kaplı defteridir.
- **Huyu:** sessiz, derin, silik
- **Konuşması:** Özür diler, çevirisine döner
- **İster:** Rahat bırakılmak · **Korkar:** Birinin gerçekten sorması
- **Sırrı:** Çekmecesinde siyah kaplı bir defter var
- **Görev:** Defteri yakmanı istiyor. Yak ya da oku
- **Eşya:** Siyah kaplı defter · **Bağlı:** Marya Puder
- **Tanışma:** Rahatsız olmayın. Ben zaten yer kaplamam.
- **Güvenince:** On yıl önce Berlin'de yaşadım. Sonra yalnızca bulundum.
- **Kızınca:** Kızmadım. Ne zaman kızacağımı unuttum galiba.

#### 187. Marya Puder

`id: lit_marya_puder` · **Esin:** Maria Puder (Kürk Mantolu Madonna)

- **Oyunlar:** SOCIAL ENGINE, TC SIM: Boardworld
- **Yaş:** 26 · **İş, yer:** Ressam; geceleri kabarede keman çalıyor
- **Kitaptaki hâli:** Yirmi altı yaşında ressam; kürk mantolu otoportresi ‘Kürk Mantolu Madonna’ diye anılır. Praglı, Katolikliğe geçmiş Yahudi bir avukatla Protestan bir Alman annenin kızıdır; harpte hastabakıcılık yapmış, akademiye gitmiş, enflasyondan sonra annesine bakmak için Atlantik kabaresinde keman çalıp şarkı söyler. Erkeklerin sahiplenici gururundan nefret eden, inanmayı unutmuş, bağımsız bir kadındır.
- **Huyu:** bağımsız, açık sözlü, yaralı
- **Konuşması:** Şartını baştan söyler
- **İster:** Acınmadan ve sahiplenilmeden sevilmek · **Korkar:** İnanmak, sonra yanılmak
- **Sırrı:** Kendi portresini sergide izleyenleri izliyor
- **Görev:** Sergideki portrenin sahibini bul
- **Eşya:** Kürk mantolu portre · **Bağlı:** Raif
- **Tanışma:** Kahve içebiliriz. Tek şartım var: kimse kimsenin malı olmayacak.
- **Güvenince:** Güvenmeyi unuttum. Öğretmeye kalkma, yanımda yürü yeter.
- **Kızınca:** Gururunuzu askıya bırakın, çıkarken alırsınız.

#### 188. Hamdi Müdür

`id: lit_hamdi_mudur` · **Esin:** Hamdi (Kürk Mantolu Madonna)

- **Oyunlar:** TC SIM, SOCIAL ENGINE, TC SIM: Boardworld
- **Yaş:** 28 · **İş, yer:** Eski arkadaşına iyilik yapmayı seven müdür
- **Kitaptaki hâli:** Anlatıcının mektep arkadaşı; makine komisyonculuğu ve kereste işleri yapan şirkette müdür muavini. Eski arkadaşına velinimet tavrı takınır, Raif efendiyi en küçük hata için haşlar.
- **Huyu:** kibirli, gösterişçi, meşgul
- **Konuşması:** Telefonla konuşurken konuşur
- **İster:** Minnet · **Korkar:** Eski halini hatırlayan biri
- **Sırrı:** İşe aldığı herkesi eski bir borç gibi hatırlatıyor
- **Görev:** Arkadaşının işini ondan minnet duymadan kurtar
- **Eşya:** İki telefon · **Bağlı:** Raif
- **Tanışma:** Gel bakalım, sana bir iş buluruz! Nerede kalmıştık, ha, bende.
- **Güvenince:** Mektepte hep arkadaydım. Bunu herkes unuttu, ben unutamıyorum.
- **Kızınca:** Bu şirket hayır kurumu değil! Senin için oldu ama değil.

**Yan karakterler**

- **Raif'in oda arkadaşı Recai** (esin: Anlatıcı): defteri bir gecede okuyup sabah değişen genç
- **Mihriye Hanım** (esin: Mihriye Hanım): on kişiye yemek yapan, bir gün kendisi için ağlayan eş
- **Necla (18+)** (esin: Necla): babasıyla alay edip hastalığında başucundan ayrılmayan kız
- **Ferhunde Hanım** (esin: Ferhunde Hanım): çocuklarını ablasına bırakıp süslenen baldız
- **Nureddin Şube** (esin: Nurettin Bey): bir yurt dışı gezisini on yıldır anlatan enişte
- **Vedat ile Cihat Kayın** (esin: Vedat ve Cihat): ekmek almaya eniştelerini gönderen iki genç memur
- **Bayan Tideman** (esin: Frau van Tiedemann / Frau Döppke): Berlin'deki her haberi on yıl sonra istasyonda veren kadın
- **Bay Döpke** (esin: Herr Döppke): hurma ticaretini ve kaybettiği koloniyi anlatan yaşlı tüccar
- **Bayan Hepner** (esin: Frau Heppner): pansiyonda herkesin dönüş saatini bilen ev sahibesi
- **Bay Kamera** (esin: Herr Camera): portakaldan başka konusu olmayan neşeli tüccar
- **Raif'in babası** (esin: Raif’in babası): sevgisini söylemeden oğlunu uzağa gönderen sabuncu
- **Raif'in enişteleri** (esin: Raif’in enişteleri): mirası “emanet” diye alan iki akraba
- **Fahriye** (esin: Fahriye): adı yıllar sonra bile fısıltıyla anılan komşu kızı (yetişkin hâliyle)

**Özel durum**

- Nurten: ÇOCUK. Evin küçük kızı; yalnız arka planda.
- Maria’nın kızı: ÇOCUK. İstasyonda bir kez görülen çocuk; yalnız son sahnede.

---

## 9. Hikâye ağları

Karakterler tek tek değil, gruplar hâlinde eklenince oyun değişir. Her ağ tek başına bir haftalık içeriktir.

1. **Tefeci dosyası** (Suç ve Ceza): Alime Yuvan, Raşit, Safiye, Pertan, Mikail, Suvat. Oyuncu suçu önleyebilir, çözebilir ya da saklayabilir. Mikail'in yalan itirafı süreyi kısaltır.
2. **Karamaz mirası**: Fikri, Demir, İlhan, Ali Şan, Samet, Gurbet, Kadriye. Kayıp zarf, dört kardeş, dört ayrı doğru.
3. **Yeşil ışık partisi**: Celil, Papatya, Tarkan, Nezih, Volfram, Baykuş Fikret. Her hafta parti; son partide direksiyonda kim vardı sorusu.
4. **Dokuzuncu dosya**: Cevat K., Hulki, Tiziano, Bülent Blok, Kapıcı Dursun. Bürokrasi bulmacası. Kapıyı itmek aklına gelen kazanır.
5. **Baskın Köşkü**: Şahin, Vedat, Yaman, Belgin, Mazlum, Karabaş. Mahalle efsanesinin arkasındaki boya kutusu.
6. **Kihano'nun seferi**: Kihano, Sadık, Teslime, Sinan, Cino. Komik başlar, Kihano'nun aklının başına geldiği gün hüzünlü biter.
7. **İki ev, bir tepe**: Haşin, Katre, Naile, Haydar, Cabbar. Senetler el değiştirir; Haydar okumayı öğrenince tapuyu okur.
8. **Merve'nin arşivi**: Merve, Volkan, Ruhsar, Türkan Hanım. Herkesin ekran görüntüsü kimde? Oyuncunun da bir görüntüsü var.
9. **Elsin Holding**: Hamit, Kudret, Polat, Horasan, Rızkı ile Gültekin, Mezarcılar. Tiyatro gecesinde patronun yüzü.
10. **Benli evinde düğün telaşı**: Belma, Bedrettin, Elvan, Derviş, Vahit, Kâşif, Kamuran. Vahit'in borçları üç kasabada.
11. **Kont'un satrancı**: Jale, Muhsin, Fahri, Ragıp, Ferhan. Hücreden kaçırılacak kişi kaçmak istemiyor.
12. **Bozkır destanı** (Hanedanian): Gülgemiş, Enkin, Sidre, Ulu Natip, Rüstem, Alp Er Tunga. Aynı savaşın iki ayrı anlatımı.

**Ağlar arası köprüler:** Şahin Hazar, Pertan'ın rakibidir. Mefisto herkese bir teklif götürür. Şehrazat bütün bu olayları gece radyosunda değiştirerek anlatır; oyuncu radyodan başka mahallenin haberini alır.

---

## 10. Bitti sayılma ölçüsü

Bir oyuna karakter eklemek ancak şunların hepsi olunca biter:

- [ ] Karakter kendi saatinde, kendi yerinde bulunuyor.
- [ ] En az on beş repliği var; art arda aynı söz çıkmıyor.
- [ ] Oyuncunun yaptığı en az bir şeyi sonraki gün hatırlıyor.
- [ ] Görevinin iki çözümü de denendi, iki sonuç da farklı.
- [ ] En az bir başka NPC onun hakkında konuşuyor.
- [ ] Oyunun bütün dillerinde metni tam, karışık dil yok.
- [ ] Eski kayıt dosyası açılıyor, eski karakterler yerinde.
- [ ] 390 px telefonda isim ve uzun replik taşmıyor.
- [ ] 3. bölümdeki on kural tek tek denetlendi.
- [ ] Oyun hızında gözle görülür düşüş yok.
- [ ] Değişiklik tek gönderimde GitHub'a çıktı, `main`e izin alınmadan birleştirilmedi.
