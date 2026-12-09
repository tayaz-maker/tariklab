# FETRET: kart–sahne eşleşmesi (sürüm 2)

Tarih: 7 Aralık 2026 (son güncelleme 9 Aralık: sürüm 3, faz B) · Dal: `fetret/surum-2`, `fetret/surum-3` · Kapsam: `veri/kartlar.json` içindeki 391 kartın `gorsel` alanı.
Kartlarda yalnız `gorsel` alanı değişti; metin, seçenek, etki ve `tarihRef` alanlarına dokunulmadı.

## 1. Ne değişti

| | Sürüm 1 (canlı) | Sürüm 2 |
|---|---|---|
| Dönüştürülmüş olay sahnesi (`varlik/olay/`) | 31 | 119 |
| Kartlarda görünen farklı sahne | 30 | 114 |
| Görseli olmayan kart | 45 | 0 |
| Dosyası olmayan sahneyi gösteren kart (tema sahnesine düşüyordu) | 28 | 0 |
| En çok yinelenen sahne | `genel.elci`, 60 kart | `genel.elci`, 19 kart |
| İkinci ve üçüncü | `genel.divan` 38, `genel.ordugah` 38 | `genel.ulak` 10, `genel.divan` 9 |

Sürüm 1 sütunundaki yineleme sayıları kartın `gorsel` alanına göredir; görseli ya da dosyası olmayan 73 kart ekranda
temasının genel sahnesine düştüğü için oyuncunun gördüğü yineleme daha da fazlaydı.

Yeni sahnelerin kaynağı ve denetim kararları: `docs/fetret/gorsel/surum-2/SAHNE-DENETIM.md`.

## 2. Kurallar (sırasıyla)

1. **Kendi tarih kaydı.** Kartın `tarihRef` listesindeki bir kaydın sahnesi varsa kart onu alır. Bu aynı zamanda
   motorun kuralıdır: `kr.*` görseli yalnız kartın kendi kaydı olabilir (`motor/veri.js`). Bir kartın birkaç kaydı
   varsa metne en yakın olan seçildi; kartın sürüm 1'deki geçerli seçimi korunmaya çalışıldı.
2. **Konu.** Tarih kaydı sahnesi olmayan ya da aynı tarih sahnesinin çok yinelendiği yerde (hiçbir `kr.*` sahnesi
   dört karttan fazlasında görünmez), kartın metnindeki somut duruma uyan genel sahne bağlandı (zindan, esir,
   ulak, kadı, vergi, sel, yangın, rüya, doğum gibi). Eşleşme önce anahtar sözcükle tarandı, sonra kartlar metni
   okunarak gözden geçirildi ve 172 kartta elle düzeltildi; sözcük taraması tek başına güvenilir değildi
   ("sipahi" içindeki "ahi", "dağıt" içindeki "ağıt" gibi).
3. **Tema.** Somut bir durumu olmayan kart temasının genel sahnesini alır: savaş `genel.ordugah`, saray
   `genel.divan`, diplomasi `genel.elci`, din `genel.medrese`, ekonomi `genel.hazine`, halk `genel.pazar`.
   Arayüz de dosya bulunamazsa aynı sahnelere düşer (`arayuz/v2/olay.js`).
4. **İçerik kolunun önerisi.** Katalogdaki eski `kartEslemesi` önerileri (görselsiz 45 kart için) sahnesi gelen
   her yerde uygulandı. Sapılan yerler: `a_mustafa_semerkantta` (haberi getiren kervancı olduğu için `genel.hac`),
   `d_alt_sahte_isa` (`genel.hamam`: iddia hamamdaki ölümün üstüne kurulu), kendi tarih kaydının sahnesi artık
   bulunan kartlar (`emanet_sehzade`, `a_i_muhurlu_kardes`, `b_saruca_pasa`, `a_m_beypazari_kislagi`,
   `c_musa_ordugahtaki_sirp`, `c_meh_beylerbeyi_kapinda`).

## 3. Açık kalanlar

- **Yeniden çizim bekleyen sahne kalmadı (8 Aralık, PARTİ 19 / ham11).** Geçici eşleşmeler kaldırıldı; kartlar
  kendi sahnesini aldı: `vezirsiz_divan` → `kr.ali_pasa_halefi`, `t1_izmir_dustu` → `kr.izmirin_alinmasi`,
  `t1_bursada_tahta_cikis` → `kr.mehmed_bursaya_girer`, `b_kirsehir_yemini`, `b_musayi_salmak`,
  `c_meh_musa_ahdini_bozdu` → `kr.mehmed_musa_anlasmasi`, `a_s_kasim_ile_fatma` → `kr.rehineler`,
  `t3_son_gecis` → `kr.son_gecis`, `b_lapseki_kulesi`, `b_ankara_bursa_geri`, `b_suleymanin_ardi` →
  `kr.suleyman_rumeliye_doner`. İki yeni genel sahne konuya göre bağlandı: `genel.kusatma`
  (`a_m_ankara_onunde_isfendiyar`, `b_misivri_kusatmasi`, `d_aman_dileyenler`; üçü de `genel.ordugah` taşıyordu),
  `genel.liman_yukleme` (`d_gelibolu_gumrugu`, `olay_latin_tuccar`; ikisi de `genel.liman` taşıyordu).
- **Karta bağlanamayan dört tarih sahnesi** (`kartBekleyen`): `kr.ankaranin_alinmasi`, `kr.bayezid_olum_sebebi`,
  `kr.timur_ayrilir`, `kr.timur_guzergahi` (tek kartı `t1_izmir_dustu` kendi sahnesini aldı). Dosyaları var; ama bu kayıtları `tarihRef` listesinde taşıyan tek kart daha uygun bir sahne
  aldı. İçerik kolu `a_ankara_kapisi` kartına `kr.ankaranin_alinmasi`, `a_olum_sebebi_soylentisi` kartına
  `kr.bayezid_olum_sebebi` kaydını eklerse ikisi hemen bağlanır.
- **`genel.deprem`** artık boşta değil: sürüm 3'ün `olay_yer_sarsintisi` kartı bu sahneyi taşır.
- **Sürüm 3, faz B (85 yeni rastgele olay):** her olay konusuna en yakın genel sahneyi taşır (tablo aşağıda). Hekim
  sahnesi yok: `olay_atesli_hastalik` ve `olay_hatunun_rahatsizligi` yatakta yatan hastayı gösteren
  `genel.hasta_cocuk`, `olay_yabanci_hekim` `genel.elci` taşır; `genel.hekim` katalogda "istenen" listesinde.
- Hâlâ 19 kartta `genel.elci` var: diplomasi teması 78 kart ve çoğu doğrudan bir elçi kabulü anlatıyor.
  Yeni elçi sahneleri (farklı saraylar: Bizans, Sırp, Venedik, Karaman) gelirse bu sayı düşer.

## 4. Tablo

Tablo `node scripts/fetret-kart-gorsel-tablo.mjs --yaz` ile kart dosyasından üretilir; `--denetle` güncelliğini
sınar. "Dayanak" sütunu: **tarih kaydı** (kartın kendi kronoloji sahnesi), **konu** (metindeki duruma uyan genel
sahne), **tema** (temanın genel sahnesi).

<!-- tablo:bas (elle düzenlemeyin; scripts/fetret-kart-gorsel-tablo.mjs --yaz) -->

Kart: 391 · sahne: 119 (kr 65, genel 54) · kullanılan sahne: 115 · boşta: 4 (`kr.ankaranin_alinmasi`, `kr.bayezid_olum_sebebi`, `kr.timur_ayrilir`, `kr.timur_guzergahi`)

Dayanak: tarih kaydı 109 kart · konu 230 kart · tema 52 kart. Yalnız bir kartta görünen sahne: 33. En çok yinelenen: `genel.elci` 20, `genel.ulak` 14, `genel.divan` 13, `genel.ogut` 11, `genel.casus` 9.

### Karta göre

| Kart | Başlık | Tema | Sahne | Dayanak |
|---|---|---|---|---|
| `timur_elcisi` | Timur'un Elçisi | diplomasi | `kr.timur_yarliklari` | tarih kaydı |
| `gelibolu_masasi` | Gelibolu'da Masa | diplomasi | `kr.gelibolu_antlasmasi` | tarih kaydı |
| `babanin_cenazesi` | Yıldırım'ın Cenazesi | tarih | `kr.bayezid_defni` | tarih kaydı |
| `manuel_dondu` | İmparator Döndü | diplomasi | `kr.manuel_doner` | tarih kaydı |
| `uc_beyleri_homurdaniyor` | Uçlarda Homurtu | saray | `kr.gelibolu_hukumleri` | tarih kaydı |
| `candarli_ogudu` | Çandarlı'nın Öğüdü | kişi | `genel.ogut` | konu |
| `vezirsiz_divan` | Vezirsiz Divan | saray | `kr.ali_pasa_halefi` | tarih kaydı |
| `rum_beyleri` | Rum'un Türkmen Beyleri | savaş | `kr.mehmed_ruma_cekilir` | tarih kaydı |
| `dulkadir_dunuru` | Dulkadır'dan Dünür | diplomasi | `kr.mehmed_dulkadir_nisani` | tarih kaydı |
| `otagda_rehine` | Otağda Rehine | kişi | `kr.ankara_esirler` | tarih kaydı |
| `emanet_sehzade` | Emanet Şehzade | kişi | `kr.musa_serbest` | tarih kaydı |
| `mircea_teklifi` | Tuna'nın Ötesinden | diplomasi | `kr.musa_eflaka_gecer` | tarih kaydı |
| `bedreddin_kazasker` | Kazaskerlik Makamı | din | `kr.musa_culus` | tarih kaydı |
| `bati_beyleri` | Batı Anadolu Beyleri | diplomasi | `kr.beyliklerin_ihyasi` | tarih kaydı |
| `agabeyin_eli` | Ağabeyin Eli | diplomasi | `kr.isa_donusu` | tarih kaydı |
| `timur_oldu` | Timur Öldü | tarih | `kr.timur_olumu` | tarih kaydı |
| `venedik_yenileme` | Venedik Ahdi | diplomasi | `genel.elci` | tema |
| `ibrahim_elci` | İstanbul'a Elçi | kişi | `genel.ogut` | konu |
| `ulufe_gecikti` | Geciken Ulufe | ekonomi | `genel.hazine` | tema |
| `kadiya_sikayet` | Kadıya Şikâyet | halk | `genel.kadi` | konu |
| `kitlik` | Kıtlık | halk | `genel.kitlik` | konu |
| `a_dagilan_sipahiler` | Dönenler | savaş | `genel.ordugah` | tema |
| `a_izmir_dustu` | İzmir Düştü | tarih | `genel.ulak` | konu |
| `a_timurun_tahsildarlari` | Timur'un Tahsildarları | ekonomi | `genel.vergi` | konu |
| `a_olum_sebebi_soylentisi` | Akşehir'den Gelen Söz | halk | `genel.pazar` | tema |
| `a_mustafa_semerkantta` | Semerkant'taki Kardeş | kişi | `genel.hac` | konu |
| `a_mustafa_haberi` | Fidyenin Karşılığı | kişi | `genel.ulak` | konu |
| `a_germiyan_yakub` | Germiyan'ın Dönen Beyi | diplomasi | `kr.beyliklerin_ihyasi` | tarih kaydı |
| `a_ankara_kapisi` | Ankara'nın Anahtarı | diplomasi | `genel.elci` | tema |
| `a_bursa_carsisi` | Çarşının Şartı | ekonomi | `genel.pazar` | konu |
| `a_ceneviz_anadoluda` | Ceneviz Elçileri | diplomasi | `genel.elci` | tema |
| `a_s_esirlerin_donusu` | Esirlerin Dönüşü | diplomasi | `kr.gelibolu_hukumleri` | tarih kaydı |
| `a_s_despotun_yukumlulugu` | Despotun Borcu | diplomasi | `kr.gelibolu_hukumleri` | tarih kaydı |
| `a_s_donanmanin_zinciri` | Donanmanın Zinciri | savaş | `kr.gelibolu_hukumleri` | tarih kaydı |
| `a_s_kasim_ile_fatma` | Kasım ile Fatma | saray | `kr.rehineler` | tarih kaydı |
| `a_s_haziran_ahdi` | Ticaret Ahdi | ekonomi | `kr.gelibolu_antlasmasi` | tarih kaydı |
| `a_s_isanin_kefili` | İsa'nın Kefili | kişi | `genel.ulak` | konu |
| `a_s_bursadan_sonra_ankara` | Bursa'dan Sonra | savaş | `kr.suleyman_bursayi_alir` | tarih kaydı |
| `a_s_kastilyali_elciler` | Kastilyalı Elçiler | diplomasi | `genel.elci` | tema |
| `a_s_izmirden_biat` | İzmir'den Gelen Biat | diplomasi | `kr.cuneyd_aydin` | tarih kaydı |
| `a_m_kutahyaya_cagri` | Kütahya'ya Çağrı | diplomasi | `kr.timur_yarliklari` | tarih kaydı |
| `a_m_tac_kemer_hilat` | Taç, Kemer ve Hırka | saray | `kr.timur_yarliklari` | tarih kaydı |
| `a_m_darphanede_iki_ad` | Darphanede İki Ad | ekonomi | `kr.sikke_unvanlar` | tarih kaydı |
| `a_m_sivasta_mezid` | Sivas'ta Mezid Bey | savaş | `kr.mehmed_ruma_cekilir` | tarih kaydı |
| `a_m_sultan_mescidi` | Mescide Kapanan Bey | din | `kr.mehmed_ruma_cekilir` | tarih kaydı |
| `a_m_mezidin_akibeti` | Mezid Bey'in Sonu | kişi | `genel.esir` | konu |
| `a_m_aksehirden_kara_haber` | Akşehir'den Kara Haber | kişi | `kr.bayezid_olumu` | tarih kaydı |
| `a_m_derbent_mi_domanic_mi` | İki Yol | savaş | `kr.mehmed_germiyan` | tarih kaydı |
| `a_m_timurtasin_basi` | Timurtaş Paşa | kişi | `genel.esir` | konu |
| `a_m_anadoluyu_bolmek` | Anadolu'yu Bölmek | diplomasi | `kr.ulubat` | tarih kaydı |
| `a_m_beypazari_kislagi` | Beypazarı'nda Kışlak | kişi | `kr.isa_donusu` | tarih kaydı |
| `a_m_ankara_onunde_isfendiyar` | Ankara Önünde İsfendiyar | savaş | `genel.kusatma` | konu |
| `a_m_eskisehirde_gizlenen` | Eskişehir'de Gizlenen | kişi | `kr.isa_olumu` | tarih kaydı |
| `a_m_agabeyin_elcisi` | Ağabeyin Büyüklüğü | diplomasi | `genel.armagan` | konu |
| `a_i_ayasuluka_elci` | Ayasuluk'a Giden Elçi | diplomasi | `genel.armagan` | konu |
| `a_i_venedik_ve_tonteres` | Ahit ve Düğün | diplomasi | `genel.dugun` | konu |
| `a_i_muhurlu_kardes` | Mühürlü Kardeş | kişi | `kr.musa_serbest` | tarih kaydı |
| `a_i_buyuk_kardesin_hakki` | Büyük Kardeşin Hakkı | diplomasi | `genel.elci` | tema |
| `a_i_ulubat_kiyisinda` | Ulubat Kıyısında | savaş | `kr.ulubat` | tarih kaydı |
| `a_i_yalovadan_kalkan_gemi` | Yalova'dan Kalkan Gemi | kişi | `kr.ulubat` | tarih kaydı |
| `a_i_imparatorun_misafiri` | İmparatorun Misafiri | saray | `genel.surgun` | konu |
| `a_i_bursa_kapilarini_kapatti` | Bursa Kapılarını Kapattı | halk | `kr.isa_donusu` | tarih kaydı |
| `a_i_kastamonuda_isfendiyar` | Kastamonu'da Misafir | diplomasi | `genel.surgun` | konu |
| `a_i_karamanin_kapisi` | Karaman'ın Kapalı Kapısı | kişi | `genel.ulak` | konu |
| `a_i_eskisehir_hamami` | Eskişehir'de Hamam | kişi | `kr.isa_olumu` | tarih kaydı |
| `a_u_timurun_armagani` | Timur'un Armağanı | kişi | `genel.armagan` | konu |
| `a_u_tabutun_ardinda` | Tabutun Ardında | kişi | `kr.bayezid_defni` | tarih kaydı |
| `a_u_karesi_kovalamacasi` | Karesi'de Kovalamaca | savaş | `genel.akin` | konu |
| `a_u_karaman_mi_amasya_mi` | Karaman mı, Amasya mı? | kişi | `genel.ogut` | konu |
| `a_u_agabeyin_sofrasinda` | Ağabeyin Sofrasında | saray | `genel.surgun` | konu |
| `b_ayasuluk_yuruyusu` | Ayasuluk Yolunda | savaş | `kr.suleyman_bati_anadolu` | tarih kaydı |
| `b_cuneyd_ipi` | Boynunda İp | kişi | `genel.esir` | konu |
| `b_ohri_sancagi` | Cüneyd'e Ohri | kişi | `genel.ogut` | konu |
| `b_cakirpinari` | Çakırpınarı'nda Bir Mektup | savaş | `kr.yenisehir` | tarih kaydı |
| `b_ali_pasa_vefat` | Ali Paşa'nın Ölümü | saray | `kr.ali_pasa_olumu` | tarih kaydı |
| `b_ahmedi_iskendername` | Şairin Armağanı | saray | `genel.sair` | konu |
| `b_zevk_u_sefa` | Edirne'de Zafer Şöleni | saray | `genel.bayram` | konu |
| `b_yanbolu_haberi` | Yanbolu'dan Kara Haber | savaş | `kr.yanbolu` | tarih kaydı |
| `b_lapseki_kulesi` | Lapseki'de Bir Kule | diplomasi | `kr.suleyman_rumeliye_doner` | tarih kaydı |
| `b_kosmidion_suleyman` | Kosmidion Önünde | savaş | `kr.kosmidion` | tarih kaydı |
| `b_vuk_gorevi` | Vuk'un Ödülü | diplomasi | `genel.elci` | tema |
| `b_edirne_onunde` | Edirne Önünde İkinci Savaş | savaş | `kr.edirne_1410` | tarih kaydı |
| `b_durad_intikami` | Đurađ'ın Öcü | kişi | `genel.ogut` | konu |
| `b_evrenos_karaman` | Evrenos'u Karaman'a | savaş | `genel.sinir` | konu |
| `b_musayi_birakmayin` | Gezgin Şehzade | diplomasi | `kr.musa_eflaka_gecer` | tarih kaydı |
| `b_kirsehir_yemini` | Kırşehir'de Yemin | diplomasi | `kr.mehmed_musa_anlasmasi` | tarih kaydı |
| `b_kastamonu_kapisi` | İsfendiyar'ın Kapısı | diplomasi | `kr.musa_eflaka_gecer` | tarih kaydı |
| `b_karaman_sofrasi` | Larende'de Sofra | diplomasi | `genel.bayram` | konu |
| `b_sinop_gemisi` | Sinop'ta Bekleyen Gemi | tarih | `kr.musa_eflaka_gecer` | tarih kaydı |
| `b_tuna_akincilari` | Tuna Boyunun Akıncıları | savaş | `kr.musa_ilk_destekciler` | tarih kaydı |
| `b_misivri_kusatmasi` | Misivri Surları | savaş | `genel.kusatma` | konu |
| `b_saruca_pasa` | Yanbolu'da Bir Esir | kişi | `kr.yanbolu` | tarih kaydı |
| `b_vitko_sozu` | Herkese Aynı Söz | diplomasi | `genel.elci` | tema |
| `b_gelibolu_baskini` | Gelibolu Yakınında | savaş | `genel.akin` | konu |
| `b_kosmidion_musa` | Kıyıdaki Gemiler | savaş | `kr.kosmidion` | tarih kaydı |
| `b_vuk_hukmu` | Filibe'de Yakalanan Vuk | kişi | `genel.esir` | konu |
| `b_lazar_rehine` | Lazar'ın Mektubu | kişi | `genel.ulak` | konu |
| `b_edirne_musa` | Kosmidion'dan Sonra | savaş | `kr.edirne_1410` | tarih kaydı |
| `b_filibe_yagmasi` | Filibe'nin Metropoliti | halk | `genel.manastir` | konu |
| `b_yenisehir_ovasi` | Bursa'ya Son Hamle | savaş | `kr.yenisehir` | tarih kaydı |
| `b_rum_kaleleri` | Rum'un Kaleleri | savaş | `genel.sinir` | konu |
| `b_karaman_ittifaki` | Karamanoğlu'ndan Ahit | diplomasi | `kr.mehmed_karaman_germiyan` | tarih kaydı |
| `b_cuneyd_sikkesi` | İzmir'den Gelen Sikke | diplomasi | `genel.elci` | tema |
| `b_musayi_salmak` | Musa'nın Yolu | tarih | `kr.mehmed_musa_anlasmasi` | tarih kaydı |
| `b_isfendiyar_araciligi` | İsfendiyar'a Mektup | diplomasi | `genel.ulak` | konu |
| `b_ankara_bursa_geri` | Süleyman Gitti | savaş | `kr.suleyman_rumeliye_doner` | tarih kaydı |
| `b_813_sikkesi` | Bursa'da Sikke | saray | `kr.sikke_unvanlar` | tarih kaydı |
| `b_venedik_nabzi` | Venedik'ten Gizli Nabız | diplomasi | `genel.casus` | konu |
| `b_suleymanin_ardi` | Kıyıda Bekleyen Ağabey | savaş | `kr.suleyman_rumeliye_doner` | tarih kaydı |
| `b_mevlid_bursa` | Ulucami'de Bir Mevlid | din | `genel.medrese` | tema |
| `b_sivrihisar` | Sivrihisar'da Karaman Sancağı | savaş | `kr.suleyman_bati_anadolu` | tarih kaydı |
| `b_turklerin_imparatoru` | Türklerin İmparatoru | saray | `genel.divan` | tema |
| `b_dobruca_akincilari` | Mircea'nın Şikâyeti | diplomasi | `genel.akin` | konu |
| `b_vuk_ricasi` | Vuk'un Ricası | diplomasi | `genel.elci` | tema |
| `b_kadi_harci` | Kadıların Harcı | ekonomi | `genel.kadi` | konu |
| `b_ali_pasa_haberi` | Rakibin Veziri Öldü | saray | `genel.ulak` | konu |
| `b_sigismund_golgesi` | Belgrad'ın Yeni Efendisi | diplomasi | `kr.stefan_belgrad` | tarih kaydı |
| `b_manuel_tarafsiz` | İmparatorun Sessizliği | diplomasi | `genel.elci` | tema |
| `c_sule_musa_kapida` | Musa Edirne'ye Yürüyor | savaş | `kr.suleyman_olumu` | tarih kaydı |
| `c_sule_duguncu` | Düğüncü Köyünde Gece | kişi | `kr.suleyman_olumu` | tarih kaydı |
| `c_sule_uctan_mektup` | Heybedeki Mektuplar | saray | `genel.ulak` | konu |
| `c_sule_oglun_orhan` | Oğlunuz Orhan | kişi | `genel.ogut` | konu |
| `c_musa_edirne_kapisi` | Edirne'nin Kapısı Aralık | savaş | `kr.suleyman_olumu` | tarih kaydı |
| `c_musa_agabeyin_naasi` | Ağabeyin Naaşı | kişi | `kr.suleyman_olumu` | tarih kaydı |
| `c_musa_sikke` | Akçenin Üstündeki Ad | saray | `kr.sikke_unvanlar` | tarih kaydı |
| `c_musa_beylerbeyi` | Rumeli Beylerbeyiliği | saray | `kr.musa_culus` | tarih kaydı |
| `c_musa_eski_divan` | Süleyman'ın Adamları | saray | `kr.musa_siyaseti` | tarih kaydı |
| `c_musa_1403_ahdi` | Ahit Kimin Ahdi? | diplomasi | `kr.istanbul_kusatmasi_1411` | tarih kaydı |
| `c_musa_surlarin_onunde` | Surların Önünde | savaş | `kr.istanbul_kusatmasi_1411` | tarih kaydı |
| `c_musa_venedik_keseleri` | Venedik Elçisinin Keseleri | diplomasi | `kr.silivri_antlasmasi` | tarih kaydı |
| `c_musa_ordugahtaki_sirp` | Ordugâhtaki Sırp | kişi | `kr.sirbistan_seferleri` | tarih kaydı |
| `c_musa_secme_bolukler` | Seçme Bölükler | saray | `kr.musa_siyaseti` | tarih kaydı |
| `c_musa_manuelin_sehzadesi` | Manuel'in Şehzadesi | savaş | `kr.orhan_meselesi` | tarih kaydı |
| `c_musa_selanik_surlari` | Selanik Surları | savaş | `kr.orhan_meselesi` | tarih kaydı |
| `c_musa_morava_yolu` | Morava Yolu | savaş | `kr.sirbistan_seferleri` | tarih kaydı |
| `c_musa_koklu_beyler` | Köklü Beylerin Homurtusu | saray | `kr.musa_siyaseti` | tarih kaydı |
| `c_musa_mehmed_geldi` | Mehmed Karşı Yakada | savaş | `kr.incegiz` | tarih kaydı |
| `c_musa_hasan_aga` | Karşı Saftan Bir Ses | savaş | `kr.camurlu` | tarih kaydı |
| `c_musa_tuna_yolu` | Tuna'ya Giden Yol | savaş | `kr.camurlu` | tarih kaydı |
| `c_meh_musa_ahdini_bozdu` | Musa Ahdini Unuttu | diplomasi | `kr.mehmed_musa_anlasmasi` | tarih kaydı |
| `c_meh_uskudar_yemini` | Üsküdar'da Yemin | diplomasi | `kr.fazlullah` | tarih kaydı |
| `c_meh_oncu` | Öncüde Kim Yürüsün? | savaş | `kr.incegiz` | tarih kaydı |
| `c_meh_imparatorun_kapisi` | İmparatorun Kapısı | diplomasi | `kr.fazlullah` | tarih kaydı |
| `c_meh_beylerbeyi_kapinda` | Kapıdaki Beylerbeyi | kişi | `kr.musa_adamlari` | tarih kaydı |
| `c_meh_istanbulda_kalan_kadi` | İstanbul'da Kalan Kadı | saray | `kr.fazlullah` | tarih kaydı |
| `c_meh_tasan_meric` | Taşkın Meriç | savaş | `kr.incegiz_sonrasi` | tarih kaydı |
| `c_meh_evrenos_ulagi` | Evrenos'tan Gizli Ulak | diplomasi | `kr.ittifak_1413` | tarih kaydı |
| `c_meh_sirp_elcisi` | Despotun Elçisi | diplomasi | `kr.ittifak_1413` | tarih kaydı |
| `c_meh_camurlu_saflari` | Çamurlu'da Saflar | savaş | `kr.camurlu` | tarih kaydı |
| `c_meh_tokat_zindani` | Tokat Zindanı | saray | `kr.musa_adamlari` | tarih kaydı |
| `c_meh_musanin_kazaskeri` | Musa'nın Kazaskeri | din | `kr.musa_adamlari` | tarih kaydı |
| `c_dis_bizans_iki_eli` | İmparatorun İki Eli | diplomasi | `genel.casus` | konu |
| `c_dis_bizans_rehin_sehzade` | Saraydaki Şehzade | diplomasi | `genel.elci` | tema |
| `c_dis_sirp_buda` | Despot Buda'dan Döndü | diplomasi | `genel.elci` | tema |
| `c_dis_sirp_prensleri` | Amca ile Yeğen | diplomasi | `genel.elci` | tema |
| `c_dis_eflak_dobruca` | Mircea'nın Dobruca Hesabı | diplomasi | `genel.sinir` | konu |
| `c_dis_eflak_akrabalik` | Voyvodanın Teklifi | diplomasi | `genel.dugun` | konu |
| `c_dis_venedik_gemileri` | El Konan Gemiler | ekonomi | `kr.silivri_antlasmasi` | tarih kaydı |
| `c_dis_venedik_talimati` | Elçinin Cebindeki Kâğıt | diplomasi | `genel.casus` | konu |
| `c_dis_ceneviz_kadirgalari` | Kadırgaların Kirası | ekonomi | `genel.liman` | konu |
| `c_dis_galata_tarafsizligi` | Galata'nın Tarafsızlığı | ekonomi | `genel.hazine` | tema |
| `c_dis_karaman_bursa` | Karaman Bursa Önünde | savaş | `kr.karaman_bursa` | tarih kaydı |
| `c_dis_karaman_teklifi` | Karaman'dan Teklif | diplomasi | `genel.armagan` | konu |
| `c_dis_germiyan_kutahya` | Kütahya'dan Kaçan Bey | diplomasi | `genel.gocmen` | konu |
| `c_dis_germiyan_safi` | Germiyan'ın Safı | diplomasi | `genel.sinir` | konu |
| `c_dis_candar_kasim` | İsfendiyar'ın Oğlu | diplomasi | `genel.surgun` | konu |
| `c_dis_candar_hesabi` | İsfendiyar'ın Hesabı | diplomasi | `genel.ordugah` | konu |
| `c_dis_cuneyd_yemini` | Cüneyd'in Yemini | diplomasi | `genel.elci` | tema |
| `c_dis_cuneyd_donuyor` | Cüneyd Yine Dönüyor | savaş | `genel.ordugah` | tema |
| `c_dis_manisa_hizirsah` | Manisa'daki Hızır Şah | savaş | `genel.ordugah` | tema |
| `c_dis_dulkadir_atlilari` | Elbistan'ın Atlıları | diplomasi | `genel.talim` | konu |
| `d_vergi_itirazi` | Defterdeki Fazla Haneler | ekonomi | `genel.vergi` | konu |
| `d_timar_kavgasi` | Bir Köye İki Sipahi | ekonomi | `genel.kadi` | konu |
| `d_vakif_arazisi` | Zaviyenin Tarlası | din | `genel.tekke` | konu |
| `d_ankara_ahileri` | Ankara Ahileri | halk | `genel.esnaf` | konu |
| `d_kervan_soygunu` | Bolu Yolunda Kervan | ekonomi | `genel.kopru` | konu |
| `d_gocer_turkmenler` | Kışlak Arayan Oba | halk | `genel.yayla` | konu |
| `d_turkmen_beyi` | Obanın Beyi Yine Kapıda | halk | `genel.yayla` | konu |
| `d_sikke_ayari` | Darphanenin Teklifi | ekonomi | `genel.demirci` | konu |
| `d_kalp_akce` | Çarşıda Hafif Akçe | ekonomi | `genel.pazar` | konu |
| `d_gelibolu_gumrugu` | Gelibolu İskelesi | ekonomi | `genel.liman_yukleme` | konu |
| `d_sel_baskini` | Sel Köprüyü Aldı | halk | `genel.sel` | konu |
| `d_carsi_yangini` | Çarşı Yandı | halk | `genel.yangin` | konu |
| `d_bugday_ihraci` | Venedik Buğday İster | ekonomi | `genel.hasat` | konu |
| `d_akin_elci` | Elçinin Şikâyeti | diplomasi | `genel.akin` | konu |
| `d_ahde_vefa_sinir` | Sınırda Yanan Köy | diplomasi | `genel.sinir` | konu |
| `d_ek_vergi_isyani` | Kovulan Tahsildar | halk | `genel.isyan` | konu |
| `d_kapikulu_kiskanclik` | Uçların Sitemi | saray | `genel.talim` | konu |
| `d_timar_hazine` | Hazinenin Dibi | ekonomi | `genel.hazine` | tema |
| `d_borc_vadesi` | Borcun Vadesi | ekonomi | `genel.hazine` | tema |
| `d_sahte_vakif` | Vakıf Kılığında Çiftlik | din | `genel.vergi` | konu |
| `d_gocmen_dokumacilar` | Göçmen Dokumacılar | ekonomi | `genel.esnaf` | konu |
| `d_divan_koylu` | Her Köylü Divan'da | saray | `genel.divan` | tema |
| `d_bos_vezirlik` | Mühür Kimde? | saray | `genel.divan` | tema |
| `d_beylerbeyi_cekisme` | İki Bey, Bir Makam | saray | `genel.divan` | tema |
| `d_kazasker_hukmu` | Kazaskerin Sert Hükmü | din | `genel.kadi` | konu |
| `d_subasi_casus` | Gece Yakalanan Adam | saray | `genel.casus` | konu |
| `d_cift_casus` | İki Kapılı Haberci | saray | `genel.casus` | konu |
| `d_casus_son` | Casusun Son Mektubu | diplomasi | `genel.casus` | konu |
| `d_divanda_kavga` | Vezir ile Kazasker | saray | `genel.divan` | tema |
| `d_bedreddin_medrese` | Şeyh ile Medrese | din | `genel.dervis` | konu |
| `d_uc_rekabeti` | Bir Vadi, İki Bey | savaş | `genel.akin` | konu |
| `d_akinci_tuccar` | Akıncı ile Tüccar | ekonomi | `genel.kopru` | konu |
| `d_ahmedi_kaside` | Şairin Kasidesi | kişi | `genel.sair` | konu |
| `d_ahmedi_destan` | Destan Okunacak | kişi | `genel.sair` | konu |
| `d_nedim_laf` | Laf Taşıyan Nedim | saray | `genel.divan` | tema |
| `d_lagim` | Surun Altı | savaş | `genel.ordugah` | tema |
| `d_ordugah_salgini` | Bataklığın Nefesi | savaş | `genel.salgin` | konu |
| `d_aman_dileyenler` | Surdan Gelen Heyet | savaş | `genel.kusatma` | konu |
| `d_erzak_azaldi` | Ambarın Dibi | savaş | `genel.kitlik` | konu |
| `d_ganimet_paylasimi` | Ganimetin Payı | savaş | `genel.esir` | konu |
| `d_hasat_vakti` | Hasat Vakti | savaş | `genel.hasat` | konu |
| `d_ordugah_dervisi` | Ordugâhta Bir Derviş | din | `genel.dervis` | konu |
| `d_firari_bolugu` | Dere Boyunda Yakalananlar | savaş | `genel.esir` | konu |
| `d_kis_ordugahi` | Kış Ordugâhı | savaş | `genel.kis` | konu |
| `d_kabus` | Rüyadaki Kardeş | kişi | `genel.ruya` | konu |
| `d_fetva_arayisi` | Fetva Arayışı | din | `genel.medrese` | tema |
| `d_pazar_agiti` | Pazarda Ağıt | halk | `genel.asik` | konu |
| `d_beylerin_korkusu` | Sıra Kimde? | saray | `genel.divan` | tema |
| `d_tutsak_mektubu` | Zindandan Mektup | kişi | `genel.zindan` | konu |
| `d_kacirma_soylentisi` | Kaçırma Söylentisi | saray | `genel.zindan` | konu |
| `d_tuzak_kapandi` | Tuzak Kapandı | saray | `genel.esir` | konu |
| `d_ananin_ricasi` | Sütannenin Ricası | kişi | `genel.zindan` | konu |
| `d_germiyan_kizi` | Ev Sahibinin Kızı | diplomasi | `genel.dugun` | konu |
| `d_karaman_daveti` | Başka Kapıdan Davet | diplomasi | `genel.casus` | konu |
| `d_gizli_taraftar` | Kılık Değiştiren Adam | saray | `genel.casus` | konu |
| `d_adam_dondu` | Uçtan Dönen Adam | saray | `genel.ulak` | konu |
| `d_surgun_yoksullugu` | Kesenin Dibi | kişi | `genel.surgun` | konu |
| `d_bizans_misafirligi` | Kaleler Karşılığında | diplomasi | `genel.surgun` | konu |
| `d_gardiyan` | Konuşkan Gardiyan | kişi | `genel.zindan` | konu |
| `d_zindandan_haber` | Sepetteki Mektup | kişi | `genel.zindan` | konu |
| `d_feragatname` | Vazgeçme Kâğıdı | kişi | `genel.zindan` | konu |
| `d_alt_mustafa_mektup` | Mühürsüz Mektup | kişi | `genel.ulak` | konu |
| `d_alt_mustafa_geliyor` | Mustafa Yolda | kişi | `genel.iddiaci` | konu |
| `d_alt_mustafa_sinirda` | Sınırdaki Adam | kişi | `genel.iddiaci` | konu |
| `d_alt_timur_donecek` | Timur Dönecekmiş | diplomasi | `genel.hac` | konu |
| `d_alt_kasim_koz` | İmparatorun Yanındaki Kardeş | diplomasi | `genel.elci` | tema |
| `d_alt_sahte_bayezid` | Ölmeyen Yıldırım | kişi | `genel.iddiaci` | konu |
| `d_alt_ejderha` | Ejderha Tarikatı | savaş | `genel.sinir` | konu |
| `d_alt_hacli_cagrisi` | Yeni Bir Haçlı Çağrısı | diplomasi | `genel.elci` | tema |
| `d_alt_venedik_gelibolu` | Venedik'in Gözü Gelibolu'da | savaş | `genel.liman` | konu |
| `d_alt_karakoyunlu` | Doğudan Kara Yusuf | diplomasi | `genel.elci` | tema |
| `d_alt_boucicaut` | Mareşalin Donanması | savaş | `genel.liman` | konu |
| `d_alt_rodos_izmir` | Şövalyeler İzmir'i İster | diplomasi | `genel.elci` | tema |
| `d_alt_sahte_isa` | Hamamdan Sağ Çıkan | kişi | `genel.hamam` | konu |
| `d_alt_timurlu_elci` | Semerkant'tan Elçi | diplomasi | `genel.armagan` | konu |
| `olay_bereketli_hasat` | Bereketli hasat | ekonomi | `genel.hasat` | konu |
| `olay_kuraklik` | Kurak Yaz | halk | `genel.kuraklik` | konu |
| `olay_koylu_sikayeti` | Köylüler Kapıda | halk | `genel.vergi` | konu |
| `olay_kervan_eskiyasi` | Kervan Yolunda Eşkıya | ekonomi | `genel.kopru` | konu |
| `olay_ordugahta_hastalik` | Boşalan Çadırlar | savaş | `genel.salgin` | konu |
| `olay_usta_katip` | Usta Bir Kâtip | saray | `genel.divan` | tema |
| `olay_gazilerin_coskusu` | Gazilerin Coşkusu | savaş | `genel.cirit` | konu |
| `olay_divanda_cekisme` | Divan'da Çekişme | saray | `genel.tahta_cikis_hazirlik` | konu |
| `olay_surgunde_dedikodu` | Sarayda Fısıltılar | diplomasi | `genel.surgun` | konu |
| `aile_murad_dogumu` | Bir Oğul: Murad | saray | `genel.dogum` | konu |
| `olay_bir_evlat` | Hanede Bir Doğum | saray | `genel.dogum` | konu |
| `olay_cocuk_hastaligi` | Ateşler İçinde | saray | `genel.hasta_cocuk` | konu |
| `t1_ankaradan_haber` | Ankara'dan Haber | tarih | `kr.ankara_savasi` | tarih kaydı |
| `t1_kacis_yolu` | Kaçış Yolu | savaş | `kr.sehzadelerin_kacisi` | tarih kaydı |
| `t1_bursa_hazinesi` | Bursa Hazinesi | ekonomi | `kr.suleyman_bursada` | tarih kaydı |
| `t1_bursa_yagmasi` | Bursa Yağmalandı | halk | `kr.bursa_yagmasi` | tarih kaydı |
| `t1_bogazi_gecmek` | Boğaz'ı Geçmek | diplomasi | `kr.suleyman_rumeliye_gecer` | tarih kaydı |
| `t1_elciler_geliboluda` | Elçiler Yolda | diplomasi | `kr.suleyman_rumeli_diplomasisi` | tarih kaydı |
| `t1_isa_bursada` | Bursa'da İsa | saray | `kr.isa_bursaya_yerlesir` | tarih kaydı |
| `t1_izmir_dustu` | Timur İzmir'i Aldı | tarih | `kr.izmirin_alinmasi` | tarih kaydı |
| `t1_bursada_tahta_cikis` | Bursa'da Tahta Çıkış | saray | `kr.mehmed_bursaya_girer` | tarih kaydı |
| `t2_vezirin_vakfi` | Vezirin Vakfı | din | `kr.ali_pasa_vakfiyesi` | tarih kaydı |
| `t3_aga_uyariyor` | Ağa Uyarıyor | saray | `kr.hasan_aga` | tarih kaydı |
| `t3_son_gecis` | Son Geçiş | savaş | `kr.son_gecis` | tarih kaydı |
| `t3_musanin_naasi` | Musa'nın Naaşı | kişi | `kr.musa_defni` | tarih kaydı |
| `t3_tek_taht` | Tek Taht | diplomasi | `kr.mehmed_edirne_culus` | tarih kaydı |
| `olay_pazar_yangini` | Çarşının Külü | halk | `genel.yangin` | konu |
| `olay_sehirde_salgin` | Kapı Kapı Gezen Ateş | halk | `genel.salgin` | konu |
| `olay_firar` | Gece Eksilen Bölük | savaş | `genel.gece_nobet` | konu |
| `olay_erzak_darligi` | Yarım Tayın | savaş | `genel.kitlik` | konu |
| `olay_ganimet_kavgasi` | Beşte Bir Meselesi | savaş | `genel.ordugah` | tema |
| `olay_iftira` | Divanda Fısıltı | saray | `genel.divan` | tema |
| `olay_bayram_hediyesi` | Bayram Arifesi | saray | `genel.tahta_cikis_hazirlik` | konu |
| `olay_av_meclisi` | Av Daveti | saray | `genel.av` | konu |
| `olay_izinsiz_akin` | Buyruksuz Akın | savaş | `genel.akin` | konu |
| `olay_esir_pazarligi` | Esirlerin Pazarlığı | savaş | `genel.esir` | konu |
| `olay_uc_dugunu` | Uçta Düğün | savaş | `genel.dugun` | konu |
| `olay_sinirda_casus` | Tüccar Kılığında Bir Adam | savaş | `genel.sinir` | konu |
| `olay_akinci_yetimleri` | Dönmeyenlerin Evi | savaş | `genel.cenaze` | konu |
| `olay_fetva_istegi` | Kadıların Şartı | din | `genel.kadi` | konu |
| `olay_seyhin_unu` | Tekkenin Kalabalığı | din | `genel.tekke` | konu |
| `olay_medrese_onarimi` | Medresenin Damı | din | `genel.medrese` | tema |
| `olay_kadi_sikayeti` | Kadıdan Şikâyet | din | `genel.kadi` | konu |
| `olay_kis_sadakasi` | Kışın Sadakası | din | `genel.kis` | konu |
| `olay_latin_tuccar` | Venedikli Misafir | ekonomi | `genel.liman_yukleme` | konu |
| `olay_korsan` | Kıyıda Korsan | ekonomi | `genel.liman` | konu |
| `olay_gumruk_kavgasi` | Gümrük Kapısında | ekonomi | `genel.kopru` | konu |
| `olay_narh` | Ekmeğin Fiyatı | ekonomi | `genel.pazar` | konu |
| `olay_elcinin_hediyesi` | Elçinin Hediyesi | diplomasi | `genel.armagan` | konu |
| `olay_siginan_bey` | Kapıya Sığınan | diplomasi | `genel.gocmen` | konu |
| `olay_sinir_pazari` | Tuna'da Pazar | diplomasi | `genel.panayir` | konu |
| `olay_bekleyen_elci` | Kapıda Bekleyen Elçi | diplomasi | `genel.elci` | tema |
| `olay_sikke_ayari` | Akçenin Ayarı | ekonomi | `genel.hazine` | tema |
| `olay_tuccardan_borc` | Tüccarın Kesesi | ekonomi | `genel.hazine` | tema |
| `olay_kayip_defter` | Kayıp Defter | ekonomi | `genel.vergi` | konu |
| `olay_muafiyet_dilekcesi` | Sel Basan Köyler | ekonomi | `genel.sel` | konu |
| `olay_gomu` | Duvardaki Küp | ekonomi | `genel.hazine` | tema |
| `olay_ruya` | Karanlık Su | kişi | `genel.ruya` | konu |
| `olay_eski_hoca` | Eski Hoca | kişi | `genel.ogut` | konu |
| `olay_uykusuz_gece` | Uykusuz Gece | kişi | `genel.gece_nobet` | konu |
| `olay_kopru_yikildi` | Yıkılan köprü | halk | `genel.kopru` | konu |
| `olay_ahi_toreni` | Ahilerin şed kuşanması | halk | `genel.esnaf` | konu |
| `olay_kurt_baskini` | Ağıla dadanan kurtlar | halk | `genel.av` | konu |
| `olay_cesme_kavgasi` | Çeşme başında kavga | halk | `genel.kadi` | konu |
| `olay_goc_kafilesi` | Göçmen kafilesi | halk | `genel.gocmen` | konu |
| `olay_hamam_kubbesi` | Çöken hamam kubbesi | halk | `genel.hamam` | konu |
| `olay_bayram_sofrasi` | Bayram sofrası | halk | `genel.bayram` | konu |
| `olay_cekirge` | Çekirge bulutu | halk | `genel.kitlik` | konu |
| `olay_dag_eskiyasi` | Dağdaki eşkıya | halk | `genel.isyan` | konu |
| `olay_gece_seli` | Gece gelen sel | halk | `genel.sel` | konu |
| `olay_yayla_kavgasi` | Yayla kavgası | halk | `genel.yayla` | konu |
| `olay_degirmen_hakki` | Değirmen hakkı | halk | `genel.hasat` | konu |
| `olay_yer_sarsintisi` | Yer sarsıntısı | halk | `genel.deprem` | konu |
| `olay_ulufe_gecikti` | Ulufe gecikti | savaş | `genel.ordugah` | tema |
| `olay_talim_kazasi` | Talimde kaza | savaş | `genel.talim` | konu |
| `olay_at_salgini` | Atlarda salgın | savaş | `genel.ordugah` | tema |
| `olay_kislak_meselesi` | Kışlak meselesi | savaş | `genel.kis` | konu |
| `olay_nalbant_demirci` | Nalbant ve demirci | savaş | `genel.demirci` | konu |
| `olay_yasli_gazi` | Yaşlı gazi | savaş | `genel.ogut` | konu |
| `olay_yakalanan_kacaklar` | Yakalanan kaçaklar | savaş | `genel.zindan` | konu |
| `olay_zafer_soleni` | Zafer şöleni | savaş | `genel.cirit` | konu |
| `olay_uyuyan_nobetci` | Uyuyan nöbetçi | savaş | `genel.gece_nobet` | konu |
| `olay_kayip_muhur` | Kayıp mühür | saray | `genel.divan` | tema |
| `olay_sofrada_suphe` | Sofrada şüphe | saray | `genel.zindan` | konu |
| `olay_sairin_hicvi` | Şairin hicvi | saray | `genel.sair` | konu |
| `olay_yeni_nedim` | Yeni nedim | saray | `genel.asik` | konu |
| `olay_kapidaki_fisilti` | Kapıdaki fısıltı | saray | `genel.casus` | konu |
| `olay_biriken_dilekceler` | Biriken dilekçeler | saray | `genel.divan` | tema |
| `olay_mutfak_yangini` | Saray mutfağında yangın | saray | `genel.yangin` | konu |
| `olay_beyin_mirasi` | Ölen beyin mirası | saray | `genel.cenaze` | konu |
| `olay_vezirin_dugunu` | Vezirin düğünü | saray | `genel.dugun` | konu |
| `olay_yipranmis_uc_kalesi` | Yıpranmış uç kalesi | savaş | `genel.sinir` | konu |
| `olay_hukumdar_payi` | Ganimette hükümdar payı | savaş | `genel.akin` | konu |
| `olay_kacip_gelenler` | Karşı yakadan kaçıp gelenler | savaş | `genel.gocmen` | konu |
| `olay_donmeyen_devriye` | Dönmeyen devriye | savaş | `genel.sinir` | konu |
| `olay_uc_at_pazari` | Uçta at pazarı | savaş | `genel.pazar` | konu |
| `olay_vakif_davasi` | Vakıf davası | din | `genel.kadi` | konu |
| `olay_mescit_istegi` | Mescit isteği | din | `genel.medrese` | tema |
| `olay_alimler_tartisiyor` | Âlimler tartışıyor | din | `genel.medrese` | tema |
| `olay_zikir_sikayeti` | Zikir şikâyeti | din | `genel.tekke` | konu |
| `olay_hac_kafilesi` | Hac kafilesi | din | `genel.hac` | konu |
| `olay_ipek_kervani` | İpek kervanı | ekonomi | `genel.pazar` | konu |
| `olay_tuz_tekeli` | Tuz tekeli | ekonomi | `genel.pazar` | konu |
| `olay_kiyiya_vuran_gemi` | Kıyıya vuran gemi | ekonomi | `genel.liman` | konu |
| `olay_panayir_hakki` | Panayır hakkı | ekonomi | `genel.panayir` | konu |
| `olay_maden_kirasi` | Maden kirası | ekonomi | `genel.liman_yukleme` | konu |
| `olay_yabanci_hekim` | Yabancı hekim | diplomasi | `genel.elci` | tema |
| `olay_esir_mubadelesi` | Esir mübadelesi | diplomasi | `genel.esir` | konu |
| `olay_muhursuz_mektup` | Sahibi belirsiz mektup | diplomasi | `genel.ulak` | konu |
| `olay_kalp_akce` | Kalp akçe | ekonomi | `genel.hazine` | tema |
| `olay_atesli_hastalik` | Ateşli hastalık | kişi | `genel.hasta_cocuk` | konu |
| `olay_cocukluk_arkadasi` | Çocukluk arkadaşı | kişi | `genel.ulak` | konu |
| `olay_hattat_hoca` | Hattat hoca | kişi | `genel.medrese` | konu |
| `olay_muneccimin_uyarisi` | Müneccimin uyarısı | kişi | `genel.ruya` | konu |
| `olay_av_kazasi` | Av kazası | kişi | `genel.av` | konu |
| `olay_sut_kardes` | Süt kardeş | kişi | `genel.ulak` | konu |
| `olay_kiliccinin_armagani` | Kılıççının armağanı | kişi | `genel.demirci` | konu |
| `olay_ilk_adimlar` | Çocuğun ilk adımları | kişi | `genel.dogum` | konu |
| `olay_saraya_mujde` | Saraya müjde | kişi | `genel.dogum` | konu |
| `olay_hatunun_rahatsizligi` | Hatunun rahatsızlığı | kişi | `genel.hasta_cocuk` | konu |
| `olay_lala_secimi` | Lala seçimi | kişi | `genel.ogut` | konu |
| `olay_gece_ziyaretcisi` | Gece gelen ziyaretçi | kişi | `genel.gece_nobet` | konu |
| `olay_kaside_sunan_sair` | Kaside sunan şair | kişi | `genel.sair` | konu |
| `olay_asigin_turkusu` | Âşığın türküsü | kişi | `genel.asik` | konu |
| `olay_hamamda_bir_soz` | Hamamda bir söz | kişi | `genel.hamam` | konu |
| `olay_gezgin_dervis` | Gezgin derviş | kişi | `genel.dervis` | konu |
| `olay_satranc_daveti` | Satranç daveti | kişi | `genel.divan` | konu |
| `olay_lalanin_vedasi` | Lalanın vedası | kişi | `genel.ogut` | konu |
| `olay_hizmetkarin_olumu` | Eski hizmetkârın ölümü | kişi | `genel.cenaze` | konu |
| `olay_hacca_vekil` | Hacca vekil | kişi | `genel.hac` | konu |
| `olay_kitap_armagani` | Bir kitap armağanı | kişi | `genel.medrese` | konu |
| `olay_koy_dugunu_daveti` | Köy düğününe davet | kişi | `genel.dugun` | konu |
| `olay_cirit_meydaninda` | Cirit meydanında | kişi | `genel.cirit` | konu |
| `olay_gurbet_aksami` | Gurbet akşamı | kişi | `genel.surgun` | konu |
| `olay_surgunde_darlik` | Sürgünde darlık | kişi | `genel.surgun` | konu |
| `olay_dogan_armagani` | Doğan armağanı | kişi | `genel.armagan` | konu |
| `olay_bahar_gezintisi` | Bahar gezintisi | kişi | `genel.pazar` | konu |
| `olay_kis_gecesi_meclisi` | Kış gecesi meclisi | kişi | `genel.asik` | konu |
| `olay_kapidaki_yetim` | Kapıdaki yetim | kişi | `genel.ogut` | konu |
| `olay_kendi_gazelin` | Kendi gazelin | kişi | `genel.sair` | konu |
| `olay_yolda_dilekce` | Yolda bir dilekçe | kişi | `genel.ulak` | konu |
| `olay_vasiyetname` | Vasiyetname | kişi | `genel.divan` | konu |
| `olay_besmele_toreni` | Besmele töreni | kişi | `genel.medrese` | konu |
| `olay_kaftan_provasi` | Kaftan provası | kişi | `genel.tahta_cikis_hazirlik` | konu |
| `olay_zindandan_bir_ses` | Zindandan bir ses | kişi | `genel.zindan` | konu |

### Sahneye göre

| Sahne | Kart sayısı | Kartlar |
|---|---|---|
| `genel.elci` | 20 | `venedik_yenileme`, `a_ankara_kapisi`, `a_ceneviz_anadoluda`, `a_s_kastilyali_elciler`, `a_i_buyuk_kardesin_hakki`, `b_vuk_gorevi`, `b_vitko_sozu`, `b_cuneyd_sikkesi`, `b_vuk_ricasi`, `b_manuel_tarafsiz`, `c_dis_bizans_rehin_sehzade`, `c_dis_sirp_buda`, `c_dis_sirp_prensleri`, `c_dis_cuneyd_yemini`, `d_alt_kasim_koz`, `d_alt_hacli_cagrisi`, `d_alt_karakoyunlu`, `d_alt_rodos_izmir`, `olay_bekleyen_elci`, `olay_yabanci_hekim` |
| `genel.ulak` | 14 | `a_izmir_dustu`, `a_mustafa_haberi`, `a_s_isanin_kefili`, `a_i_karamanin_kapisi`, `b_lazar_rehine`, `b_isfendiyar_araciligi`, `b_ali_pasa_haberi`, `c_sule_uctan_mektup`, `d_adam_dondu`, `d_alt_mustafa_mektup`, `olay_muhursuz_mektup`, `olay_cocukluk_arkadasi`, `olay_sut_kardes`, `olay_yolda_dilekce` |
| `genel.divan` | 13 | `b_turklerin_imparatoru`, `d_divan_koylu`, `d_bos_vezirlik`, `d_beylerbeyi_cekisme`, `d_divanda_kavga`, `d_nedim_laf`, `d_beylerin_korkusu`, `olay_usta_katip`, `olay_iftira`, `olay_kayip_muhur`, `olay_biriken_dilekceler`, `olay_satranc_daveti`, `olay_vasiyetname` |
| `genel.ogut` | 11 | `candarli_ogudu`, `ibrahim_elci`, `a_u_karaman_mi_amasya_mi`, `b_ohri_sancagi`, `b_durad_intikami`, `c_sule_oglun_orhan`, `olay_eski_hoca`, `olay_yasli_gazi`, `olay_lala_secimi`, `olay_lalanin_vedasi`, `olay_kapidaki_yetim` |
| `genel.casus` | 9 | `b_venedik_nabzi`, `c_dis_bizans_iki_eli`, `c_dis_venedik_talimati`, `d_subasi_casus`, `d_cift_casus`, `d_casus_son`, `d_karaman_daveti`, `d_gizli_taraftar`, `olay_kapidaki_fisilti` |
| `genel.esir` | 9 | `a_m_mezidin_akibeti`, `a_m_timurtasin_basi`, `b_cuneyd_ipi`, `b_vuk_hukmu`, `d_ganimet_paylasimi`, `d_firari_bolugu`, `d_tuzak_kapandi`, `olay_esir_pazarligi`, `olay_esir_mubadelesi` |
| `genel.sinir` | 9 | `b_evrenos_karaman`, `b_rum_kaleleri`, `c_dis_eflak_dobruca`, `c_dis_germiyan_safi`, `d_ahde_vefa_sinir`, `d_alt_ejderha`, `olay_sinirda_casus`, `olay_yipranmis_uc_kalesi`, `olay_donmeyen_devriye` |
| `genel.surgun` | 9 | `a_i_imparatorun_misafiri`, `a_i_kastamonuda_isfendiyar`, `a_u_agabeyin_sofrasinda`, `c_dis_candar_kasim`, `d_surgun_yoksullugu`, `d_bizans_misafirligi`, `olay_surgunde_dedikodu`, `olay_gurbet_aksami`, `olay_surgunde_darlik` |
| `genel.zindan` | 9 | `d_tutsak_mektubu`, `d_kacirma_soylentisi`, `d_ananin_ricasi`, `d_gardiyan`, `d_zindandan_haber`, `d_feragatname`, `olay_yakalanan_kacaklar`, `olay_sofrada_suphe`, `olay_zindandan_bir_ses` |
| `genel.hazine` | 8 | `ulufe_gecikti`, `c_dis_galata_tarafsizligi`, `d_timar_hazine`, `d_borc_vadesi`, `olay_sikke_ayari`, `olay_tuccardan_borc`, `olay_gomu`, `olay_kalp_akce` |
| `genel.kadi` | 8 | `kadiya_sikayet`, `b_kadi_harci`, `d_timar_kavgasi`, `d_kazasker_hukmu`, `olay_fetva_istegi`, `olay_kadi_sikayeti`, `olay_cesme_kavgasi`, `olay_vakif_davasi` |
| `genel.medrese` | 8 | `b_mevlid_bursa`, `d_fetva_arayisi`, `olay_medrese_onarimi`, `olay_mescit_istegi`, `olay_alimler_tartisiyor`, `olay_hattat_hoca`, `olay_kitap_armagani`, `olay_besmele_toreni` |
| `genel.ordugah` | 8 | `a_dagilan_sipahiler`, `c_dis_candar_hesabi`, `c_dis_cuneyd_donuyor`, `c_dis_manisa_hizirsah`, `d_lagim`, `olay_ganimet_kavgasi`, `olay_ulufe_gecikti`, `olay_at_salgini` |
| `genel.pazar` | 8 | `a_olum_sebebi_soylentisi`, `a_bursa_carsisi`, `d_kalp_akce`, `olay_narh`, `olay_uc_at_pazari`, `olay_ipek_kervani`, `olay_tuz_tekeli`, `olay_bahar_gezintisi` |
| `genel.akin` | 7 | `a_u_karesi_kovalamacasi`, `b_gelibolu_baskini`, `b_dobruca_akincilari`, `d_akin_elci`, `d_uc_rekabeti`, `olay_izinsiz_akin`, `olay_hukumdar_payi` |
| `genel.armagan` | 7 | `a_m_agabeyin_elcisi`, `a_i_ayasuluka_elci`, `a_u_timurun_armagani`, `c_dis_karaman_teklifi`, `d_alt_timurlu_elci`, `olay_elcinin_hediyesi`, `olay_dogan_armagani` |
| `genel.dugun` | 6 | `a_i_venedik_ve_tonteres`, `c_dis_eflak_akrabalik`, `d_germiyan_kizi`, `olay_uc_dugunu`, `olay_vezirin_dugunu`, `olay_koy_dugunu_daveti` |
| `genel.sair` | 6 | `b_ahmedi_iskendername`, `d_ahmedi_kaside`, `d_ahmedi_destan`, `olay_sairin_hicvi`, `olay_kaside_sunan_sair`, `olay_kendi_gazelin` |
| `genel.kopru` | 5 | `d_kervan_soygunu`, `d_akinci_tuccar`, `olay_kervan_eskiyasi`, `olay_gumruk_kavgasi`, `olay_kopru_yikildi` |
| `genel.liman` | 5 | `c_dis_ceneviz_kadirgalari`, `d_alt_venedik_gelibolu`, `d_alt_boucicaut`, `olay_korsan`, `olay_kiyiya_vuran_gemi` |
| `genel.vergi` | 5 | `a_timurun_tahsildarlari`, `d_vergi_itirazi`, `d_sahte_vakif`, `olay_koylu_sikayeti`, `olay_kayip_defter` |
| `genel.asik` | 4 | `d_pazar_agiti`, `olay_yeni_nedim`, `olay_asigin_turkusu`, `olay_kis_gecesi_meclisi` |
| `genel.dogum` | 4 | `aile_murad_dogumu`, `olay_bir_evlat`, `olay_ilk_adimlar`, `olay_saraya_mujde` |
| `genel.gece_nobet` | 4 | `olay_firar`, `olay_uykusuz_gece`, `olay_uyuyan_nobetci`, `olay_gece_ziyaretcisi` |
| `genel.gocmen` | 4 | `c_dis_germiyan_kutahya`, `olay_siginan_bey`, `olay_goc_kafilesi`, `olay_kacip_gelenler` |
| `genel.hac` | 4 | `a_mustafa_semerkantta`, `d_alt_timur_donecek`, `olay_hac_kafilesi`, `olay_hacca_vekil` |
| `genel.hasat` | 4 | `d_bugday_ihraci`, `d_hasat_vakti`, `olay_bereketli_hasat`, `olay_degirmen_hakki` |
| `genel.kitlik` | 4 | `kitlik`, `d_erzak_azaldi`, `olay_erzak_darligi`, `olay_cekirge` |
| `kr.gelibolu_hukumleri` | 4 | `uc_beyleri_homurdaniyor`, `a_s_esirlerin_donusu`, `a_s_despotun_yukumlulugu`, `a_s_donanmanin_zinciri` |
| `kr.musa_eflaka_gecer` | 4 | `mircea_teklifi`, `b_musayi_birakmayin`, `b_kastamonu_kapisi`, `b_sinop_gemisi` |
| `kr.suleyman_olumu` | 4 | `c_sule_musa_kapida`, `c_sule_duguncu`, `c_musa_edirne_kapisi`, `c_musa_agabeyin_naasi` |
| `genel.av` | 3 | `olay_av_meclisi`, `olay_kurt_baskini`, `olay_av_kazasi` |
| `genel.bayram` | 3 | `b_zevk_u_sefa`, `b_karaman_sofrasi`, `olay_bayram_sofrasi` |
| `genel.cenaze` | 3 | `olay_akinci_yetimleri`, `olay_beyin_mirasi`, `olay_hizmetkarin_olumu` |
| `genel.cirit` | 3 | `olay_gazilerin_coskusu`, `olay_zafer_soleni`, `olay_cirit_meydaninda` |
| `genel.demirci` | 3 | `d_sikke_ayari`, `olay_nalbant_demirci`, `olay_kiliccinin_armagani` |
| `genel.dervis` | 3 | `d_bedreddin_medrese`, `d_ordugah_dervisi`, `olay_gezgin_dervis` |
| `genel.esnaf` | 3 | `d_ankara_ahileri`, `d_gocmen_dokumacilar`, `olay_ahi_toreni` |
| `genel.hamam` | 3 | `d_alt_sahte_isa`, `olay_hamam_kubbesi`, `olay_hamamda_bir_soz` |
| `genel.hasta_cocuk` | 3 | `olay_cocuk_hastaligi`, `olay_atesli_hastalik`, `olay_hatunun_rahatsizligi` |
| `genel.iddiaci` | 3 | `d_alt_mustafa_geliyor`, `d_alt_mustafa_sinirda`, `d_alt_sahte_bayezid` |
| `genel.kis` | 3 | `d_kis_ordugahi`, `olay_kis_sadakasi`, `olay_kislak_meselesi` |
| `genel.kusatma` | 3 | `a_m_ankara_onunde_isfendiyar`, `b_misivri_kusatmasi`, `d_aman_dileyenler` |
| `genel.liman_yukleme` | 3 | `d_gelibolu_gumrugu`, `olay_latin_tuccar`, `olay_maden_kirasi` |
| `genel.ruya` | 3 | `d_kabus`, `olay_ruya`, `olay_muneccimin_uyarisi` |
| `genel.salgin` | 3 | `d_ordugah_salgini`, `olay_ordugahta_hastalik`, `olay_sehirde_salgin` |
| `genel.sel` | 3 | `d_sel_baskini`, `olay_muafiyet_dilekcesi`, `olay_gece_seli` |
| `genel.tahta_cikis_hazirlik` | 3 | `olay_divanda_cekisme`, `olay_bayram_hediyesi`, `olay_kaftan_provasi` |
| `genel.talim` | 3 | `c_dis_dulkadir_atlilari`, `d_kapikulu_kiskanclik`, `olay_talim_kazasi` |
| `genel.tekke` | 3 | `d_vakif_arazisi`, `olay_seyhin_unu`, `olay_zikir_sikayeti` |
| `genel.yangin` | 3 | `d_carsi_yangini`, `olay_pazar_yangini`, `olay_mutfak_yangini` |
| `genel.yayla` | 3 | `d_gocer_turkmenler`, `d_turkmen_beyi`, `olay_yayla_kavgasi` |
| `kr.camurlu` | 3 | `c_musa_hasan_aga`, `c_musa_tuna_yolu`, `c_meh_camurlu_saflari` |
| `kr.fazlullah` | 3 | `c_meh_uskudar_yemini`, `c_meh_imparatorun_kapisi`, `c_meh_istanbulda_kalan_kadi` |
| `kr.isa_donusu` | 3 | `agabeyin_eli`, `a_m_beypazari_kislagi`, `a_i_bursa_kapilarini_kapatti` |
| `kr.mehmed_musa_anlasmasi` | 3 | `b_kirsehir_yemini`, `b_musayi_salmak`, `c_meh_musa_ahdini_bozdu` |
| `kr.mehmed_ruma_cekilir` | 3 | `rum_beyleri`, `a_m_sivasta_mezid`, `a_m_sultan_mescidi` |
| `kr.musa_adamlari` | 3 | `c_meh_beylerbeyi_kapinda`, `c_meh_tokat_zindani`, `c_meh_musanin_kazaskeri` |
| `kr.musa_siyaseti` | 3 | `c_musa_eski_divan`, `c_musa_secme_bolukler`, `c_musa_koklu_beyler` |
| `kr.sikke_unvanlar` | 3 | `a_m_darphanede_iki_ad`, `b_813_sikkesi`, `c_musa_sikke` |
| `kr.suleyman_rumeliye_doner` | 3 | `b_lapseki_kulesi`, `b_ankara_bursa_geri`, `b_suleymanin_ardi` |
| `kr.timur_yarliklari` | 3 | `timur_elcisi`, `a_m_kutahyaya_cagri`, `a_m_tac_kemer_hilat` |
| `kr.ulubat` | 3 | `a_m_anadoluyu_bolmek`, `a_i_ulubat_kiyisinda`, `a_i_yalovadan_kalkan_gemi` |
| `genel.isyan` | 2 | `d_ek_vergi_isyani`, `olay_dag_eskiyasi` |
| `genel.panayir` | 2 | `olay_sinir_pazari`, `olay_panayir_hakki` |
| `kr.bayezid_defni` | 2 | `babanin_cenazesi`, `a_u_tabutun_ardinda` |
| `kr.beyliklerin_ihyasi` | 2 | `bati_beyleri`, `a_germiyan_yakub` |
| `kr.edirne_1410` | 2 | `b_edirne_onunde`, `b_edirne_musa` |
| `kr.gelibolu_antlasmasi` | 2 | `gelibolu_masasi`, `a_s_haziran_ahdi` |
| `kr.incegiz` | 2 | `c_musa_mehmed_geldi`, `c_meh_oncu` |
| `kr.isa_olumu` | 2 | `a_m_eskisehirde_gizlenen`, `a_i_eskisehir_hamami` |
| `kr.istanbul_kusatmasi_1411` | 2 | `c_musa_1403_ahdi`, `c_musa_surlarin_onunde` |
| `kr.ittifak_1413` | 2 | `c_meh_evrenos_ulagi`, `c_meh_sirp_elcisi` |
| `kr.kosmidion` | 2 | `b_kosmidion_suleyman`, `b_kosmidion_musa` |
| `kr.musa_culus` | 2 | `bedreddin_kazasker`, `c_musa_beylerbeyi` |
| `kr.musa_serbest` | 2 | `emanet_sehzade`, `a_i_muhurlu_kardes` |
| `kr.orhan_meselesi` | 2 | `c_musa_manuelin_sehzadesi`, `c_musa_selanik_surlari` |
| `kr.silivri_antlasmasi` | 2 | `c_musa_venedik_keseleri`, `c_dis_venedik_gemileri` |
| `kr.sirbistan_seferleri` | 2 | `c_musa_ordugahtaki_sirp`, `c_musa_morava_yolu` |
| `kr.suleyman_bati_anadolu` | 2 | `b_ayasuluk_yuruyusu`, `b_sivrihisar` |
| `kr.yanbolu` | 2 | `b_yanbolu_haberi`, `b_saruca_pasa` |
| `kr.yenisehir` | 2 | `b_cakirpinari`, `b_yenisehir_ovasi` |
| `genel.deprem` | 1 | `olay_yer_sarsintisi` |
| `genel.kuraklik` | 1 | `olay_kuraklik` |
| `genel.manastir` | 1 | `b_filibe_yagmasi` |
| `kr.ali_pasa_halefi` | 1 | `vezirsiz_divan` |
| `kr.ali_pasa_olumu` | 1 | `b_ali_pasa_vefat` |
| `kr.ali_pasa_vakfiyesi` | 1 | `t2_vezirin_vakfi` |
| `kr.ankara_esirler` | 1 | `otagda_rehine` |
| `kr.ankara_savasi` | 1 | `t1_ankaradan_haber` |
| `kr.bayezid_olumu` | 1 | `a_m_aksehirden_kara_haber` |
| `kr.bursa_yagmasi` | 1 | `t1_bursa_yagmasi` |
| `kr.cuneyd_aydin` | 1 | `a_s_izmirden_biat` |
| `kr.hasan_aga` | 1 | `t3_aga_uyariyor` |
| `kr.incegiz_sonrasi` | 1 | `c_meh_tasan_meric` |
| `kr.isa_bursaya_yerlesir` | 1 | `t1_isa_bursada` |
| `kr.izmirin_alinmasi` | 1 | `t1_izmir_dustu` |
| `kr.karaman_bursa` | 1 | `c_dis_karaman_bursa` |
| `kr.manuel_doner` | 1 | `manuel_dondu` |
| `kr.mehmed_bursaya_girer` | 1 | `t1_bursada_tahta_cikis` |
| `kr.mehmed_dulkadir_nisani` | 1 | `dulkadir_dunuru` |
| `kr.mehmed_edirne_culus` | 1 | `t3_tek_taht` |
| `kr.mehmed_germiyan` | 1 | `a_m_derbent_mi_domanic_mi` |
| `kr.mehmed_karaman_germiyan` | 1 | `b_karaman_ittifaki` |
| `kr.musa_defni` | 1 | `t3_musanin_naasi` |
| `kr.musa_ilk_destekciler` | 1 | `b_tuna_akincilari` |
| `kr.rehineler` | 1 | `a_s_kasim_ile_fatma` |
| `kr.sehzadelerin_kacisi` | 1 | `t1_kacis_yolu` |
| `kr.son_gecis` | 1 | `t3_son_gecis` |
| `kr.stefan_belgrad` | 1 | `b_sigismund_golgesi` |
| `kr.suleyman_bursada` | 1 | `t1_bursa_hazinesi` |
| `kr.suleyman_bursayi_alir` | 1 | `a_s_bursadan_sonra_ankara` |
| `kr.suleyman_rumeli_diplomasisi` | 1 | `t1_elciler_geliboluda` |
| `kr.suleyman_rumeliye_gecer` | 1 | `t1_bogazi_gecmek` |
| `kr.timur_olumu` | 1 | `timur_oldu` |

<!-- tablo:son -->
