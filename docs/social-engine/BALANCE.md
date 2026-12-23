# Denge ölçümü (23 Aralık 2026)

Beş yol, her biri 57 hayat ve 180 gün, toplam 285 hayat. Hayatları `src/games/social-engine/tests/lives.ts`'teki
botlar yaşar: insanın kullandığı kapılardan geçer, telefonu, tezgâhları ve konuşma seçeneklerini kullanırlar; dünyayı elle
değiştirmezler. Aynı tohumda beş yol aynı kişi olarak, aynı günde ve aynı parayla başlar.

- **Dürüst iş:** emanet, paket, kurye, vardiya, balık, Salı pazarı.
- **Ticaret:** Elden'den alıp onarıp satma, bir de pazar tezgâhı.
- **Suç:** cüzdan, gece yarısı dükkân kasası, haraç, tayfa, gece paketi; aranınca saklanır, avukat tutar.
- **Kumar:** gündüz iş; kazandığının üçte birini gece masaya götürür, öğlen at yarışına oynar.
- **Karışık:** gündüz dürüst iş; mahalle unuttuğunda gece yarısı bir kasa.

## Altı ay

Varlık = cep, hesap, yatırım, araç, ev ve dükkândaki mal; borçlar düşülür. Sütunlar ortanca hayattır.

| Yol | Hayat | 30. gün | 60. gün | 90. gün | 120. gün | 150. gün | 180. gün | En kötü onda biri | En iyi onda biri | İlk kira ödendi | Vaktinde | İçeride geçen gün | Tutuklanma | Moral | Sağlık |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dürüst iş | 57 | ₺3.276 | ₺6.152 | ₺11.702 | ₺16.639 | ₺21.851 | ₺27.379 | ₺21.720 | ₺32.480 | %100 | %100 | 0 | 0,0 | 93 | 100 |
| Ticaret | 57 | ₺3.755 | ₺6.227 | ₺13.074 | ₺20.376 | ₺28.054 | ₺35.892 | ₺28.811 | ₺41.908 | %100 | %100 | 0 | 0,0 | 89 | 100 |
| Suç | 57 | ₺3.132 | ₺1.749 | ₺4.021 | ₺6.871 | ₺9.030 | ₺12.032 | ₺6.280 | ₺24.887 | %95 | %75 | 89 | 4,2 | 28 | 51 |
| Kumar | 57 | −₺653 | −₺540 | −₺757 | −₺1.100 | −₺960 | −₺1.100 | −₺2.686 | ₺663 | %53 | %14 | 42 | 2,1 | 1 | 83 |
| Karışık | 57 | ₺4.639 | ₺10.053 | ₺12.242 | ₺17.289 | ₺20.919 | ₺26.056 | ₺17.075 | ₺34.252 | %98 | %89 | 66 | 3,0 | 42 | 70 |

- Dürüst oyuncunun ilk kirasını ödediği hayatlar: %100 (istenen en az %80).
- 180. günde en çok kazandıran yol Ticaret, ikinci Dürüst iş: 1,31 kat (istenen en çok 2).

## İlk beş hafta

Aynı botlar, 60'ar hayat. Bu tabloda varlık değil, **ilk sabahtan beri kazanılan** yazar.

| Yol | Hayat | 7. gün | 14. gün | 21. gün | 28. gün | 35. gün | En kötü onda biri | En iyi onda biri | İlk kira ödendi | Vaktinde | İçeride geçen gün | Tutuklanma | Moral | Sağlık |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dürüst iş | 60 | ₺1.022 | ₺962 | ₺2.060 | ₺2.333 | ₺3.427 | ₺902 | ₺3.753 | %100 | %100 | 0 | 0,0 | 93 | 100 |
| Ticaret | 60 | ₺1.027 | ₺982 | ₺2.122 | ₺2.623 | ₺3.948 | ₺1.560 | ₺4.351 | %100 | %100 | 0 | 0,0 | 89 | 100 |
| Suç | 60 | ₺1.831 | ₺2.043 | ₺1.670 | ₺1.591 | ₺1.379 | −₺866 | ₺4.455 | %88 | %77 | 11 | 0,9 | 24 | 88 |
| Kumar | 60 | −₺267 | −₺1.422 | −₺1.392 | −₺1.309 | −₺1.115 | −₺4.905 | ₺827 | %40 | %13 | 0 | 0,1 | 28 | 67 |
| Karışık | 60 | ₺3.050 | ₺2.498 | ₺3.198 | ₺3.488 | ₺3.953 | ₺884 | ₺7.866 | %95 | %88 | 6 | 0,5 | 78 | 62 |

- Suçun kazandırdığı, dürüst işin kaç katı: 1. hafta 1,8, 2. hafta 2,1, 3. hafta 0,8, 4. hafta 0,7, 5. hafta 0,4.

## İstenenler ve sonuç

| İstenen | Sonuç |
|---|---|
| Dürüst oyuncu ilk ay kirasını tohumların en az %80'inde öder | %100'ünde öder |
| Hiçbir yol ötekilerin hepsini iki kattan fazla ezmez | En çok kazandıran Ticaret, ikincinin (Dürüst iş) 1,31 katı |
| Suç hızlı ama bedelli | İlk iki hafta dürüst işin iki katı kadar kazandırır, üçüncü haftada geride kalır; yarım yılın 89 günü içeride geçer |
| Sonsuz para döngüsü yok | `tests/loops.test.ts` bütün tezgâhlarda ikişerli bütün basışları dener; hiçbiri zaman ya da emek harcamadan para bırakmaz |

## Yeniden ölçmek

```
node scripts/social-engine/balance.mjs all 200 180    # altı aylık tablo; saatler sürer, yarıda kalırsa kaldığı yerden sürer
node scripts/social-engine/balance.mjs all 60 35      # ilk beş hafta, hafta hafta
```
