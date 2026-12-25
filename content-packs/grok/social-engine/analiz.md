# SOCIAL ENGINE — analiz

Tarih: 25 Aralık 2026. Kaynak: `main` @ `52cff51` (D8b). Açık PR #550 (D8c, mahalle hayatı) bu dalda yok; aşağıdaki metinler ona göre yazıldı.

## Ne okundu

- `AGENTS.md`, `docs/README.md`, `src/lib/games.ts`
- `docs/social-engine/README.md`, `GAME_DESIGN.md` (tam), `YOL_HARITASI.md` (0–1 ve D9 sırası), `PAKETLER.md` (D9, D10, W1–W8)
- `src/games/social-engine/world/people.ts` (tam), `world/lines.ts` (tam), `world/voice.ts` (tam), `world/semt.ts` (tam)
- `world/moments.ts` yalnız ilk 80 satır (lokanta, fırın, nalbur, büronun başı)
- `sim/player.ts` içinde konuşmanın nasıl kurulduğu (`talkStart`, `fill`, `BUY_OK` / `BUY_POOR`)
- `core/time.ts` `partOfDay`: sabah 05:00–11:00, öğle 11:00–15:00, akşamüstü 15:00–18:30, akşam 18:30–22:30, gece 22:30–05:00
- PR #550 yama özeti (defter, denge, devir, paket, yol). **D8c kaynak kodu okunmadı.**

## Okunmayan — hüküm yok

`HANDOFF.md` gövdesi, `BALANCE.md` tabloları, `sim/` ve `ui/`nin konuşma dışı büyük kısmı, `world/` altında `lines.ts` dışındaki diyalog dosyalarının geri kalanı (`fate`, `capers`, `kids`, `habits`, `days`…). Zayıf metin iddiası yalnız okunan satırlardan.

## Ton

2017 İstanbul, hayalî Kadıköy mahallesi Daramcık. Para kuruş. Ders yok; bedel oyunun içinde. Küfür varsayılan kapalı. Semt adları (Sokhane, Amhane, Amcıklı…) düz yüzle söylenir; oyun göz kırpmaz (`semt.ts` başı).

İyi ağız zaten var: `voice.ts`, `lines.ts` içindeki `OWN`, okunan `moments.ts` örnekleri, `semt.ts` `SOZ`. Kısa cümle, eşya, sonuç. Slogan ve özgeçmiş cümlesi bunların yanında zayıf.

## Karakter ağızları (okunan kadro)

| Kim | Ağız |
|---|---|
| Rıza, Hatice, Şükran, Müzeyyen, Feride, Gülsüm | İşin adabı, ev, veresiye. Küfür yok. |
| Tuncay, Emre, Tolga, Elif, Barış | Genç; heves somut (sınav, akor, vapur). Elif 22, Emre ve Tolga 19; hepsi yetişkin. |
| Kaan | "Kanka" ve küfür bu kadroda onda. Başkasına yayma. |
| Cemo, Sedat | Az kelime, gece, racon. Cemo işini söylemez. |
| Nurettin | Emekli edebiyat öğretmeni. Kitap düzeltir; vaaz etmez. Kamuya mal dize onda durur, başkasında değil. |
| Kenan, Derya | Kısa, görev. |
| Yıldız | Gece, sahne. |
| Hasan | Tamir ve perşembe. Bağırmaz. On bir yıldır temiz (`lines.ts`). |
| Ozan | Şapka, şarkı, Emre'nin parmakları. |
| İsmet, Halil | Tavla, gazete, deniz. |
| Ev sahibi | `LANDLORD = "sukran"`. Kira ayın 1'i 20:00, Martı giriş kat ₺1.100 (`RENT`). |

Ortak havuz (`FIRST_MEET`, `GREET_*`, `SMALL`, `SEASON_TALK`, `AMBIENT`, `BYE`, `BUY_OK`) her komşunun ağzından çıkar. Bu yüzden yeni metinde Mahmut, Rıza, Yusuf, Şükran, İlyas, Cemal kendi adını üçüncü kişi söylemez. İş etiketleri küçük harftir (`çaycı`); `{job}` cümleye ona göre oturur.

`fill()` şunları değiştirir: `{p}` `{t}` `{n}` `{job}`. Başka süslü parantez konmadı. `talkStart` ve `choose` metni ekrana basmadan `fill` eder.

## Zayıf metin (okunan)

Hepsi `world/lines.ts`.

- `FIRST_MEET`, `GREET_*`, `BYE`, `INTRO`, `INTRO_FREE`: kartpostal, herkes aynı.
- `BUY_OK` içinde "Güle güle kullan" ve "Hayırlı olsun": çay ve simide de düşüyor. "Hayırlı olsun." alt dizgesi `sedatHeir` cümlesinin içinde de var; yalnız dizi elemanı değişmeli.
- `SEASON_TALK`: "insanın içi kıpır kıpır".
- `REMARK` övgüleri: "senin gibi komşu bulunmaz", "evlilik yakıştı".
- `SMALL` saat cümleleri: "zaman su gibi", "gece sessizliği iyi geliyor".
- `NEWS_LEAD`: "Haberin olsun". Sondaki boşluk kodda birleşiyor; duruyor.
- `LORE`: "Rıhtımda akşamüstü oturmayan Daramcıklı sayılmaz." `SMALL.sit` cümlesinden ayrı.
- Biyografi, `OWN`'dan zayıf: Burak "kalbim burada", Ferhat "havası başka".

`voice.ts` ve `OWN`'un çoğuna dokunulmadı.

## Eksik

Sıradaki paket **D9 beden ve boş zaman**. Main'de salon, hobi basamağı, birlikte çıkış, bilek güreşi, yumruk gecesi, sinema, tiyatro, pasaport, tarif basamağı yok. Sokhane, Tırtıl Metin, Avcı Kemal, Sikkale (doksan altı basamak), Amağacı, Rıfkı, Kaptan Niyazi **var**. İkinci gece kulübü yok.

Balık fiyatı kodda `FISH_PRICE = 1`. `GAME_DESIGN.md` ₺2,50 der. İçerik, rakamı kilitlemez; kod esas.

## Açık PR

[#550](https://github.com/tayaz-maker/tariklab/pull/550) D8c: kedi, köpek (Tarçın, Kömür, Boncuk), kulüp, muhtarlık seçimi, meclis, ihale, apartman aidatı, ev partisi, sokakta söz (Q), hediye kuryesi, taş-kâğıt-makas, rozet. **Bu pakette bunların kopyası yok.** Claude, #550 merge olduktan sonra D9'a eklemeli.

## Telif

İstenen söz listesinden yalnız kamuya mal olan ve kaynakta aynı kelimelerle duranlar girdi. Süs değiller; bir seçeneğin bedeli. Girmeyenler ve gerekçe: [telif.md](telif.md).

Nabokov / Lolita satırı konmadı. Telif sürüyor; ayrıca reşit olmayanı konu alan cinsel satır. Metni bu dosyaya da yazılmadı.

## Karar

Ortak havuz, kişiye bölünmeden, boş selam olmaktan çıktı. Yeni sahneler D9 ile mevcut iş, kira, hukuk ve bedene bağlandı. Kaynakta görmediğim fiyat yok; bant ve "kilitleme" notu var. Uydurma takvim (çöp günü salı gibi) silindi.
