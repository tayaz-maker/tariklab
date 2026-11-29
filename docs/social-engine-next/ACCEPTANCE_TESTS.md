# ACCEPTANCE_TESTS — aşamalar ve kabul kriterleri

Bir aşama, aşağıdaki ölçüler otomatik testte geçmeden "bitti" sayılmaz.

## 1. aşama — Canlı sokak (bu teslim)
| Kriter | Sınır | Nerede ölçülür |
|---|---|---|
| 30 oyun gününde en yüksek açlık | ≤ 80 | `tests/sim.test.ts` (iki tohum) |
| 02:00–05:00 arası sokakta yürüyen | < %10 | aynı |
| Gündüz ortalama dışarıdaki kişi | ≥ 12 | aynı |
| Günlük komşu sohbeti | ≥ 20 | aynı |
| Hafta içi vapurla karşıya geçişler | ≥ %90 | aynı |
| Herkes hemen her gün dışarıda görülür, en az 5 farklı iş yapar | evet | aynı |
| Aynı tohum aynı dünyayı üretir; kayıt kaldığı yerden aynen sürer | birebir | aynı |
| Oyuncu duvardan geçemez; 4 mekâna kapıdan girip çıkar | 4/4 | aynı + `bot.mjs` |
| Sokak akarken konuşma | 10/10 | aynı + `bot.mjs` |
| 1280, 1440, 1920 genişlikte konsol hatası | 0 | `bot.mjs` |
| D sağa, A sola götürür (gerçek tuşla) | evet | `bot.mjs` |
| Kaydet, sayfayı yenile, devam et | konum ve saat aynı | `bot.mjs` |
| Testler üst üste | 20/20 | iş akışı |
| Yayındaki derleme kaynakla aynı | evet | `build.mjs --check` |

## 1. aşamaya ek — Geçimin ilk adımı
| Kriter | Sınır | Nerede ölçülür |
|---|---|---|
| Esnaf iş verir, emanet teslim edilir, söylenen para ödenir | birebir | `tests/sim.test.ts` + `bot.mjs` |
| Teslim edilmeyen iş 2 saat sonra geri alınır, hatır düşer | evet | `tests/sim.test.ts` |
| 4 saat balık tutunca kova tam 8 balıkla dolar; tezgâhta 8 × ₺2,50 eder | birebir | aynı |
| Gerçek tuşla olta atılır, en az 1 balık tutulur, E ile toplanır | evet | `bot.mjs` |
| 1 Mayıs 2017 20:00'de ₺1.100 kira borç yazılır, sıradaki 1 Haziran'dır; para yetmezse ödenmez, yetince borç sıfırlanır ve itibar artar | birebir | `tests/sim.test.ts` |
| 2017 öncesi (1. ve 2. sürüm) kayıt açık bir mesajla reddedilir | evet | aynı |
| 18 Nisan 2017 Salı'dır; 1 Mayıs 2017 Pazartesi, 29 Şubat 2020 vardır | birebir | aynı |
| Para ₺1,50 / ₺1.100 biçiminde yazılır; her fiyat 25 kuruşun katıdır | birebir | aynı |
| Seçilen geçmiş, inanç, yaş aynen uygulanır; seçilmeyen zarla gelir (24 tohumda ≥ 12 farklı başlangıç) | evet | aynı |
| Ahbap esnaf yüzde on indirim yapar | ₺8 → ₺7,25 | aynı |

## Para dünyası
| Kriter | Sınır | Nerede ölçülür |
|---|---|---|
| Alım-satımdan sonra net varlık yalnız makas ve komisyon kadar azalır | < binde 4 | `tests/sim.test.ts` |
| 32 günlük mevduat vadesinde anapara + stopaj sonrası faizle döner | kuruşu kuruşuna | aynı |
| ₺2.000 kredi 12 ayda yaklaşık yüzde 9 fazlasıyla geri ödenir; taksit gününde hesaptan çekilir | birebir | aynı |
| Üç geciken taksit → icra (borç × 1,15), hesap süpürme, 14 gün sonra haciz, kazançtan dörtte bir kesinti, ödeyince dosya kapanır | adım adım | aynı |
| Piyasa 6 tohumda 5 yıl boyunca bozulmaz; dolar ve endeks makul aralıkta kalır | evet | aynı |
| 3. sürüm kayıt açılır, boş hesap ve Nisan 2017 tahtasıyla sürer | evet | aynı |
| Gerçek tuşla ATM açılır, para yatırılır ve virgüllü tutar çekilir | evet | `bot.mjs` |

## 2. aşama — Yaşayan toplum
180 gün aç kalan yok · oyuncusuz günde ≥ 15 karakter-karakter olayı · süresi dolan görev
< %20 · 14 mekânın 14'ü farklı içerik.

## 3. aşama — Geçim ve şehir
Bot iş bulup 7 gün geçinir · 365 günlük simülasyon hatasız, para toplamı tutar ·
bu aşama sonunda yeni oyun eskisinin yerine geçer.

## 4. aşama — Suç ve adalet
Oyuncusuz 30 günde suç olur ve her birinin tanık-ihbar zinciri testte izlenir.

## 5. aşama — Cila ve 1.0
Gerçek bilgisayarda kare hızı ölçümü · üç tarayıcıda otomatik oyuncu · son denge.
