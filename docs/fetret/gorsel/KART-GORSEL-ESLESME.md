# FETRET: kart–sahne eşleşmesi (sürüm 2)

Tarih: 7 Aralık 2026 (son güncelleme 8 Aralık: PARTİ 19) · Dal: `fetret/surum-2` · Kapsam: `veri/kartlar.json` içindeki 306 kartın `gorsel` alanı.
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
- **`genel.deprem`** boşta: deprem anlatan kart yok. Yıkık köy sahnesi başka bir karta yakıştırılmadı.
- Hâlâ 19 kartta `genel.elci` var: diplomasi teması 78 kart ve çoğu doğrudan bir elçi kabulü anlatıyor.
  Yeni elçi sahneleri (farklı saraylar: Bizans, Sırp, Venedik, Karaman) gelirse bu sayı düşer.

## 4. Tablo

Tablo `node scripts/fetret-kart-gorsel-tablo.mjs --yaz` ile kart dosyasından üretilir; `--denetle` güncelliğini
sınar. "Dayanak" sütunu: **tarih kaydı** (kartın kendi kronoloji sahnesi), **konu** (metindeki duruma uyan genel
sahne), **tema** (temanın genel sahnesi).

<!-- tablo:bas (elle düzenlemeyin; scripts/fetret-kart-gorsel-tablo.mjs --yaz) -->

Kart: 306 · sahne: 119 (kr 65, genel 54) · kullanılan sahne: 114 · boşta: 5 (`kr.ankaranin_alinmasi`, `kr.bayezid_olum_sebebi`, `kr.timur_ayrilir`, `kr.timur_guzergahi`, `genel.deprem`)

Dayanak: tarih kaydı 109 kart · konu 153 kart · tema 44 kart. Yalnız bir kartta görünen sahne: 41. En çok yinelenen: `genel.elci` 19, `genel.ulak` 10, `genel.divan` 9, `genel.casus` 8, `genel.esir` 8.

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

### Sahneye göre

| Sahne | Kart sayısı | Kartlar |
|---|---|---|
| `genel.elci` | 19 | `venedik_yenileme`, `a_ankara_kapisi`, `a_ceneviz_anadoluda`, `a_s_kastilyali_elciler`, `a_i_buyuk_kardesin_hakki`, `b_vuk_gorevi`, `b_vitko_sozu`, `b_cuneyd_sikkesi`, `b_vuk_ricasi`, `b_manuel_tarafsiz`, `c_dis_bizans_rehin_sehzade`, `c_dis_sirp_buda`, `c_dis_sirp_prensleri`, `c_dis_cuneyd_yemini`, `d_alt_kasim_koz`, `d_alt_hacli_cagrisi`, `d_alt_karakoyunlu`, `d_alt_rodos_izmir`, `olay_bekleyen_elci` |
| `genel.ulak` | 10 | `a_izmir_dustu`, `a_mustafa_haberi`, `a_s_isanin_kefili`, `a_i_karamanin_kapisi`, `b_lazar_rehine`, `b_isfendiyar_araciligi`, `b_ali_pasa_haberi`, `c_sule_uctan_mektup`, `d_adam_dondu`, `d_alt_mustafa_mektup` |
| `genel.divan` | 9 | `b_turklerin_imparatoru`, `d_divan_koylu`, `d_bos_vezirlik`, `d_beylerbeyi_cekisme`, `d_divanda_kavga`, `d_nedim_laf`, `d_beylerin_korkusu`, `olay_usta_katip`, `olay_iftira` |
| `genel.casus` | 8 | `b_venedik_nabzi`, `c_dis_bizans_iki_eli`, `c_dis_venedik_talimati`, `d_subasi_casus`, `d_cift_casus`, `d_casus_son`, `d_karaman_daveti`, `d_gizli_taraftar` |
| `genel.esir` | 8 | `a_m_mezidin_akibeti`, `a_m_timurtasin_basi`, `b_cuneyd_ipi`, `b_vuk_hukmu`, `d_ganimet_paylasimi`, `d_firari_bolugu`, `d_tuzak_kapandi`, `olay_esir_pazarligi` |
| `genel.hazine` | 7 | `ulufe_gecikti`, `c_dis_galata_tarafsizligi`, `d_timar_hazine`, `d_borc_vadesi`, `olay_sikke_ayari`, `olay_tuccardan_borc`, `olay_gomu` |
| `genel.ogut` | 7 | `candarli_ogudu`, `ibrahim_elci`, `a_u_karaman_mi_amasya_mi`, `b_ohri_sancagi`, `b_durad_intikami`, `c_sule_oglun_orhan`, `olay_eski_hoca` |
| `genel.sinir` | 7 | `b_evrenos_karaman`, `b_rum_kaleleri`, `c_dis_eflak_dobruca`, `c_dis_germiyan_safi`, `d_ahde_vefa_sinir`, `d_alt_ejderha`, `olay_sinirda_casus` |
| `genel.surgun` | 7 | `a_i_imparatorun_misafiri`, `a_i_kastamonuda_isfendiyar`, `a_u_agabeyin_sofrasinda`, `c_dis_candar_kasim`, `d_surgun_yoksullugu`, `d_bizans_misafirligi`, `olay_surgunde_dedikodu` |
| `genel.akin` | 6 | `a_u_karesi_kovalamacasi`, `b_gelibolu_baskini`, `b_dobruca_akincilari`, `d_akin_elci`, `d_uc_rekabeti`, `olay_izinsiz_akin` |
| `genel.armagan` | 6 | `a_m_agabeyin_elcisi`, `a_i_ayasuluka_elci`, `a_u_timurun_armagani`, `c_dis_karaman_teklifi`, `d_alt_timurlu_elci`, `olay_elcinin_hediyesi` |
| `genel.kadi` | 6 | `kadiya_sikayet`, `b_kadi_harci`, `d_timar_kavgasi`, `d_kazasker_hukmu`, `olay_fetva_istegi`, `olay_kadi_sikayeti` |
| `genel.ordugah` | 6 | `a_dagilan_sipahiler`, `c_dis_candar_hesabi`, `c_dis_cuneyd_donuyor`, `c_dis_manisa_hizirsah`, `d_lagim`, `olay_ganimet_kavgasi` |
| `genel.zindan` | 6 | `d_tutsak_mektubu`, `d_kacirma_soylentisi`, `d_ananin_ricasi`, `d_gardiyan`, `d_zindandan_haber`, `d_feragatname` |
| `genel.vergi` | 5 | `a_timurun_tahsildarlari`, `d_vergi_itirazi`, `d_sahte_vakif`, `olay_koylu_sikayeti`, `olay_kayip_defter` |
| `genel.dugun` | 4 | `a_i_venedik_ve_tonteres`, `c_dis_eflak_akrabalik`, `d_germiyan_kizi`, `olay_uc_dugunu` |
| `genel.kopru` | 4 | `d_kervan_soygunu`, `d_akinci_tuccar`, `olay_kervan_eskiyasi`, `olay_gumruk_kavgasi` |
| `genel.liman` | 4 | `c_dis_ceneviz_kadirgalari`, `d_alt_venedik_gelibolu`, `d_alt_boucicaut`, `olay_korsan` |
| `genel.pazar` | 4 | `a_olum_sebebi_soylentisi`, `a_bursa_carsisi`, `d_kalp_akce`, `olay_narh` |
| `kr.gelibolu_hukumleri` | 4 | `uc_beyleri_homurdaniyor`, `a_s_esirlerin_donusu`, `a_s_despotun_yukumlulugu`, `a_s_donanmanin_zinciri` |
| `kr.musa_eflaka_gecer` | 4 | `mircea_teklifi`, `b_musayi_birakmayin`, `b_kastamonu_kapisi`, `b_sinop_gemisi` |
| `kr.suleyman_olumu` | 4 | `c_sule_musa_kapida`, `c_sule_duguncu`, `c_musa_edirne_kapisi`, `c_musa_agabeyin_naasi` |
| `genel.hasat` | 3 | `d_bugday_ihraci`, `d_hasat_vakti`, `olay_bereketli_hasat` |
| `genel.iddiaci` | 3 | `d_alt_mustafa_geliyor`, `d_alt_mustafa_sinirda`, `d_alt_sahte_bayezid` |
| `genel.kitlik` | 3 | `kitlik`, `d_erzak_azaldi`, `olay_erzak_darligi` |
| `genel.kusatma` | 3 | `a_m_ankara_onunde_isfendiyar`, `b_misivri_kusatmasi`, `d_aman_dileyenler` |
| `genel.medrese` | 3 | `b_mevlid_bursa`, `d_fetva_arayisi`, `olay_medrese_onarimi` |
| `genel.sair` | 3 | `b_ahmedi_iskendername`, `d_ahmedi_kaside`, `d_ahmedi_destan` |
| `genel.salgin` | 3 | `d_ordugah_salgini`, `olay_ordugahta_hastalik`, `olay_sehirde_salgin` |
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
| `genel.bayram` | 2 | `b_zevk_u_sefa`, `b_karaman_sofrasi` |
| `genel.dervis` | 2 | `d_bedreddin_medrese`, `d_ordugah_dervisi` |
| `genel.dogum` | 2 | `aile_murad_dogumu`, `olay_bir_evlat` |
| `genel.esnaf` | 2 | `d_ankara_ahileri`, `d_gocmen_dokumacilar` |
| `genel.gece_nobet` | 2 | `olay_firar`, `olay_uykusuz_gece` |
| `genel.gocmen` | 2 | `c_dis_germiyan_kutahya`, `olay_siginan_bey` |
| `genel.hac` | 2 | `a_mustafa_semerkantta`, `d_alt_timur_donecek` |
| `genel.kis` | 2 | `d_kis_ordugahi`, `olay_kis_sadakasi` |
| `genel.liman_yukleme` | 2 | `d_gelibolu_gumrugu`, `olay_latin_tuccar` |
| `genel.ruya` | 2 | `d_kabus`, `olay_ruya` |
| `genel.sel` | 2 | `d_sel_baskini`, `olay_muafiyet_dilekcesi` |
| `genel.tahta_cikis_hazirlik` | 2 | `olay_divanda_cekisme`, `olay_bayram_hediyesi` |
| `genel.talim` | 2 | `c_dis_dulkadir_atlilari`, `d_kapikulu_kiskanclik` |
| `genel.tekke` | 2 | `d_vakif_arazisi`, `olay_seyhin_unu` |
| `genel.yangin` | 2 | `d_carsi_yangini`, `olay_pazar_yangini` |
| `genel.yayla` | 2 | `d_gocer_turkmenler`, `d_turkmen_beyi` |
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
| `genel.asik` | 1 | `d_pazar_agiti` |
| `genel.av` | 1 | `olay_av_meclisi` |
| `genel.cenaze` | 1 | `olay_akinci_yetimleri` |
| `genel.cirit` | 1 | `olay_gazilerin_coskusu` |
| `genel.demirci` | 1 | `d_sikke_ayari` |
| `genel.hamam` | 1 | `d_alt_sahte_isa` |
| `genel.hasta_cocuk` | 1 | `olay_cocuk_hastaligi` |
| `genel.isyan` | 1 | `d_ek_vergi_isyani` |
| `genel.kuraklik` | 1 | `olay_kuraklik` |
| `genel.manastir` | 1 | `b_filibe_yagmasi` |
| `genel.panayir` | 1 | `olay_sinir_pazari` |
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
