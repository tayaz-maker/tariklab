import { tarihtenTura, TUR_SAYISI } from "./takvim.js";
import { SON_GUN, metindenGune } from "./cekirdek/gun.js";

export const MESRUIYET = ["hanedan", "ulema", "gazi", "halk"];
/** Motorun tanıdığı tertip (entrika) türleri; sayıları veridedir (oyun_verisi.json > kararlar > tertip > turler). */
export const TERTIP_TURLERI = ["casusluk", "suikast", "ayartma", "isyan", "hizip", "iftira", "kacirma"];
export const MESRUIYET_ADI = { hanedan: "Hanedan", ulema: "Ulema", gazi: "Gaziler", halk: "Halk" };
export const SEHZADELER = ["suleyman", "mehmed", "musa", "isa"];
export const ETIKETLER = ["tarihte_olan", "alternatif"];
export const BECERILER = ["savas", "yonetim", "entrika", "ilim"];
export const BECERI_ADI = { savas: "Savaş", yonetim: "Yönetim", entrika: "Entrika", ilim: "İlim" };
export const AKTOR_TURLERI = ["vezir", "bey", "ucbeyi", "ulema", "tuccar", "disguc"];
export const AKTOR_TUR_ADI = { vezir: "Vezir", bey: "Bey", ucbeyi: "Uç beyi", ulema: "Ulema", tuccar: "Tüccar", disguc: "Dış güç" };
export const ARAZILER = ["ova", "dag", "kiyi"];
export const TEMALAR = ["savas", "saray", "diplomasi", "din", "ekonomi", "halk", "kisi", "tarih"];
export const DURUMLAR = ["hukumdar", "surgun", "tutsak"];

/** Kart, seçenek ve hedef koşullarında kullanılabilen anahtarlar. Bilinmeyen anahtar veri hatasıdır. */
export const KOSUL_ANAHTARLARI = [
  "tur", "sehzade", "mod", "durum", "ilan", "sahip", "sahipHerhangi", "sahipDegil", "yaka", "sahipSayisi", "konum",
  "hayatta", "olu", "rakipEnCok", "rakipEnAz", "aktorHayatta", "aktorOlu", "aktorBende", "aktorSayisi", "aktorKimde",
  "saray", "bayrak", "enAz", "enCok", "mesruiyetEnAz", "mesruiyetEnCok", "siyaset", "siyasetYok", "makam", "makamDolu",
  "ittifakSayisi", "ittifakVar", "ittifakYok", "gemi", "kusatmada", "kusatiliyor", "tutsakVar", "kan", "zafer",
  "bezginlik", "ahit", "mevsim", "ilSahibi", "rakip", "tarih", "evli", "aileVar",
];

/**
 * Rastgele olay kümeleri (docs/fetret/04-icerik-plani.md §6). Rastgele olay: `olay: true` olup `zorunlu` olmayan kart.
 * Her rastgele olay bir kümeye aittir; küme sayım ve denge içindir, oyun kuralı değildir.
 */
/** İçerik planındaki sayı hedefleri (küme başına en az kaç rastgele olay). Denetim betiği sayımı bununla karşılaştırır. */
export const OLAY_KUME_HEDEFI = { il_halk: 18, ordu: 14, saray: 14, uc: 10, ulema: 10, ticaret: 10, dis_saray: 8, hazine: 6, kisisel: 40 };
export const OLAY_KUMELERI = ["il_halk", "ordu", "saray", "uc", "ulema", "ticaret", "dis_saray", "hazine", "kisisel"];

/** Hedef ağacının dalları: tarihî yol, sağlamlaştırma (iç düzen), alt tarih. */
export const HEDEF_DALLARI = ["tarihi", "saglam", "alt"];
/** Tarihî Senaryo'da şehzadenin zorluk rozeti; bot zafer oranından türetilir (rozetHesapla). */
export const ROZETLER = ["kolay", "orta", "zor", "cok_zor"];
/** Bot zafer oranı (yüzde) -> rozet: %30 ve üstü kolay, %20-30 orta, %10-20 zor, altı çok zor. */
export function rozetHesapla(zaferYuzdesi) {
  return zaferYuzdesi >= 30 ? "kolay" : zaferYuzdesi >= 20 ? "orta" : zaferYuzdesi >= 10 ? "zor" : "cok_zor";
}

/** `rakip` koşulunun bir kardeş için sorabildiği alanlar. */
export const RAKIP_KOSUL_ANAHTARLARI = ["durum", "yaka", "saray", "sahip", "sahipHerhangi", "konum", "ilan", "il", "tutan"];

/** Kart seçeneklerinin ve hedef ödüllerinin etkilerinde kullanılabilen anahtarlar. */
export const ETKI_ANAHTARLARI = [
  "akce", "asker", "mesruiyet", "sadakat", "hafiza", "bayrak", "bolge", "kin", "ittifak", "ittifakBoz", "huzursuzluk",
  "yikim", "kale", "bezginlik", "tedbir", "aktorOl", "aktorTaraf", "tertip", "kart", "rakip", "saray", "kacis", "tutsakSal",
  "makam", "ahit", "etken", "gecikme", "evlilik", "rehine", "aileEkle", "aileOlum",
];

/** Karar (eylem) sınıfları: "ordu" mevsimde bir kez emir alır, "divan" Divan Gücü harcar, "serbest" bedelsizdir. */
export const KARAR_SINIFLARI = ["ordu", "divan", "serbest"];

/**
 * Kurgu içeriğin kaynak anahtarı. Gerçek bir kaynak değildir: sahnesi oyun için yazılmış kartlar bunu taşır,
 * böylece kurgu bir ansiklopedi maddesine dayanıyormuş gibi görünmez.
 */
export const KURGU_KAYNAK = "KURGU";

/** Etkenin (süreli değiştirici) dokunabildiği alanlar: gelir, bakim, muharebe oran (0.1 = %10); divan aylık puan. */
export const ETKEN_ALANLARI = ["gelir", "bakim", "muharebe", "divan"];
/** Rastgele olayın en kısa ortalama gerçekleşme süresi (gün). */
export const EN_AZ_MTTH = 30;

export const AKTOR_JOKERLERI = ["@bey", "@vezir", "@ulema", "@saray"];
export const BOLGE_JOKERLERI = ["@konum", "@hepsi", "@rastgele", "@kusatilan", "@kusatma", "@taht"];
export const KIN_JOKERLERI = ["@tutsak", "@tutan", "@enGuclu"];
const IL_SAHIBI_JOKERLERI = ["@oyuncu", "@oyuncuDegil", "@rakip", "@sahipsiz", "@disguc"];

/**
 * Ham JSON dosyalarını (tarih, oyun, kartlar) motorun kullandığı dizinli yapıya çevirir
 * ve tutarsızlıkları hata olarak fırlatır. Çıktı değiştirilmez (dondurulur).
 */
export function veriHazirla({ tarih, oyun, kartlar }) {
  const sorun = veriDenetle({ tarih, oyun, kartlar });
  if (sorun.length) throw new Error("Veri tutarsız:\n- " + sorun.slice(0, 40).join("\n- "));

  // İL PAYI VE KONAK (harita genişletmesi). Büyük bir eski ilden kesilen iller (`ana`) bir "aile"dir. `pay`: ilin, ailesinin
  // toplam gelir ve insan gücündeki payı (bölünmemiş ilde 1). Ülkenin büyüklüğüne bakan kurallar il sayısını değil pay
  // toplamını sayar; il almanın bedelleri payla ölçeklenir: harita inceldi diye ülke yönetmek ve fethetmek pahalanmaz.
  // `konak`: ordunun o ile yürüyüşünün yol payı (bölünmüş ilde yarım konak: 0,5; bölünmemişte 1).
  const aile = {};
  for (const b of oyun.bolgeler) (aile[b.ana ?? b.id] ??= []).push(b);
  const bolge = Object.fromEntries(
    oyun.bolgeler.map((b) => {
      const kardesler = aile[b.ana ?? b.id];
      const toplam = kardesler.reduce((t, x) => t + x.gelir + x.insan, 0);
      const pay = kardesler.length > 1 && toplam > 0 ? Math.round(((b.gelir + b.insan) / toplam) * 1000) / 1000 : 1;
      return [b.id, { ...b, pay, konak: kardesler.length > 1 ? 0.5 : 1, kok: b.ana ?? b.id }];
    }),
  );
  const komsu = Object.fromEntries(oyun.bolgeler.map((b) => [b.id, []]));
  for (const [a, b] of oyun.komsuluk) {
    komsu[a].push({ id: b, bogaz: null });
    komsu[b].push({ id: a, bogaz: null });
  }
  for (const g of oyun.bogazlar) {
    const [a, b] = g.uclar;
    komsu[a].push({ id: b, bogaz: g });
    komsu[b].push({ id: a, bogaz: g });
  }
  const aktor = Object.fromEntries(oyun.aktorler.map((a) => [a.id, a]));
  // Yurt, kök ilin bütün ailesidir: Edirne yurt ise ondan kesilen Dimetoka, Vize, Çorlu, Yanbolu da yurttur (taht şehri baştaki il kalır).
  const sehzade = Object.fromEntries(
    oyun.sehzadeler.map((s) => {
      const yurt = Array.isArray(s.yurt) ? s.yurt : [];
      const cevre = oyun.bolgeler.filter((b) => b.ana && yurt.includes(b.ana) && !yurt.includes(b.id)).map((b) => b.id);
      return [s.id, cevre.length ? { ...s, yurt: [...yurt, ...cevre] } : s];
    }),
  );
  const kisi = Object.fromEntries(tarih.kisiler.map((k) => [k.id, k]));
  const guc = Object.fromEntries(tarih.gucler.map((g) => [g.id, g]));
  const olay = Object.fromEntries(tarih.olaylar.map((o) => [o.id, { ...o, tur: tarihtenTura(o.tarih) }]));
  const akis = tarih.tarihiAkis.map((a) => ({ ...a, tur: tarihtenTura(a.tarih) })).sort((x, y) => x.tur - y.tur);
  const kart = Object.fromEntries((kartlar?.kartlar ?? []).map((k) => [k.id, k]));
  const beyBolgesi = {};
  for (const a of oyun.aktorler) if (a.bolge) beyBolgesi[a.bolge] = a.id;
  // Dış güçlerin sınır illeri: sarayı olanların komşuları, olmayanların akın sınırı.
  const sinir = {};
  for (const a of oyun.aktorler) {
    if (a.tur !== "disguc") continue;
    sinir[a.id] = oyun.saraylar[a.id]?.komsu ?? oyun.akinSiniri?.[a.id] ?? [];
  }

  return dondur({
    tarih,
    oyun,
    sabit: oyun.sabitler,
    bolge,
    bolgeSirasi: oyun.bolgeler.map((b) => b.id),
    komsu,
    saray: oyun.saraylar,
    sinir,
    aktor,
    aktorSirasi: oyun.aktorler.map((a) => a.id),
    beyBolgesi,
    sehzade,
    sehzadeSirasi: oyun.sehzadeler.map((s) => s.id),
    makam: Object.fromEntries(oyun.makamlar.map((m) => [m.id, m])),
    makamSirasi: oyun.makamlar.map((m) => m.id),
    siyaset: Object.fromEntries(oyun.siyasetler.map((s) => [s.id, s])),
    siyasetSirasi: oyun.siyasetler.map((s) => s.id),
    // Kararlar: her eylem türünün adı, sınıfı, Divan Gücü bedeli ve bekleme kuralı (eylemler.js bunu okur).
    karar: Object.fromEntries(oyun.kararlar.map((k) => [k.id, k])),
    kararSirasi: oyun.kararlar.map((k) => k.id),
    // Tertip türleri (entrika): bedel, bekleme, başarı ve ifşa sayıları `kararlar > tertip > turler` altındadır.
    tertipTuru: oyun.kararlar.find((k) => k.id === "tertip")?.turler ?? {},
    tertipSirasi: Object.keys(oyun.kararlar.find((k) => k.id === "tertip")?.turler ?? {}),
    hizip: Object.fromEntries(
      (oyun.hizipler ?? []).map((h) => [h.id, { ...h, talep: Object.fromEntries(h.talepler.map((t) => [t.id, t])), talepSirasi: h.talepler.map((t) => t.id) }]),
    ),
    hizipSirasi: (oyun.hizipler ?? []).map((h) => h.id),
    aile: Object.fromEntries((oyun.aile ?? []).map((u) => [u.id, u])),
    aileSirasi: (oyun.aile ?? []).map((u) => u.id),
    ozellik: oyun.ozellikler,
    zorluk: oyun.zorluklar,
    // Senaryolar (durum.js yeniOyun): Tarihî Senaryo ve Alternatif Tarih; başlangıç paketi, kip ve zorluk kuralı.
    senaryo: Object.fromEntries((oyun.senaryolar ?? []).map((x) => [x.id, x])),
    senaryoSirasi: (oyun.senaryolar ?? []).map((x) => x.id),
    // Epilog: 1413'ten sonra gerçekte olanlar (docs/fetret/data/kronoloji.json, kapsam: epilog).
    epilog: tarih.epilog ?? [],
    // Kronoloji dizini: kartların `tarihRef` ile bağlandığı araştırma kayıtları (scripts/fetret-sema-kronoloji.mjs üretir).
    kronoloji: Object.fromEntries((tarih.kronoloji ?? []).map((k) => [k.id, k])),
    // Kişi dizini: araştırmadaki 74 kişi (kisi.*); `karakterOyun` oyundaki kimlikten kişiye götürür.
    karakter: Object.fromEntries((tarih.karakterler ?? []).map((k) => [k.id, k])),
    karakterOyun: Object.fromEntries((tarih.karakterler ?? []).filter((k) => k.oyun).map((k) => [k.oyun, k.id])),
    // Kişilerin saray dili tanıtım satırı (kisi.* -> tek cümle; arayüz kişi penceresinde gösterir). "Tarihte" notu değildir.
    kisiSozu: oyun.kisiSozleri ?? {},
    hedef: Object.fromEntries(oyun.hedefler.map((h) => [h.id, h])),
    hedefSirasi: oyun.hedefler.map((h) => h.id),
    kisi,
    guc,
    olay,
    akis,
    kart,
    kartSirasi: (kartlar?.kartlar ?? []).map((k) => k.id),
    // Olay motoru: `olay: true` kartlar (rastgele ve gecikmeli olaylar) ve etken tanımları.
    olaySirasi: (kartlar?.kartlar ?? []).filter((k) => k.olay).map((k) => k.id),
    etken: Object.fromEntries((kartlar?.etkenler ?? []).map((e) => [e.id, e])),
    etkenSirasi: (kartlar?.etkenler ?? []).map((e) => e.id),
    kaynak: tarih.kaynaklar,
  });
}

function dondur(o) {
  if (o && typeof o === "object" && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) dondur(v);
  }
  return o;
}

/** Sorun listesini döndürür; boş liste veri temiz demektir. Testler, yükleme ve kart denetimi bunu kullanır. */
export function veriDenetle({ tarih, oyun, kartlar }) {
  const s = [];
  const kaynaklar = tarih?.kaynaklar ?? {};
  const kaynakVar = (k) => Object.prototype.hasOwnProperty.call(kaynaklar, k);
  const dizi = (x) => (Array.isArray(x) ? x : []);

  for (const [anahtar, k] of Object.entries(kaynaklar)) {
    // KURGU gerçek bir kaynak değildir: adresi olmaz, türü "kurgu"dur ve başka hiçbir kayıt bu türü taşıyamaz.
    if (anahtar === KURGU_KAYNAK) {
      if (!k.kunye || k.tur !== "kurgu" || k.url) s.push(`kaynak ${anahtar}: künye zorunlu, tür "kurgu" olmalı, url olmamalı`);
      continue;
    }
    if (k.tur === "kurgu") s.push(`kaynak ${anahtar}: "kurgu" türü yalnız ${KURGU_KAYNAK} anahtarına aittir`);
    // Basılı kitap ve kronik (monografi, kronik) çevrimiçi adres taşımayabilir; ötekilerde url zorunludur.
    const basili = k.tur === "monografi" || k.tur === "kronik";
    if (!k.kunye || !k.tur || (!k.url && !basili)) s.push(`kaynak ${anahtar}: künye, url ve tür zorunlu`);
    if (k.url && !/^https?:\/\//.test(k.url)) s.push(`kaynak ${anahtar}: url http(s) ile başlamalı`);
  }
  if (dizi(kartlar?.kartlar).some((k) => dizi(k.kaynak).includes(KURGU_KAYNAK)) && !kaynakVar(KURGU_KAYNAK)) s.push(`kaynak ${KURGU_KAYNAK}: tanımlı değil`);
  const kaynakListesi = (ad, liste) => {
    if (!Array.isArray(liste) || liste.length === 0) s.push(`${ad}: kaynak yok`);
    for (const anahtar of dizi(liste)) if (!kaynakVar(anahtar)) s.push(`${ad}: bilinmeyen kaynak ${anahtar}`);
  };
  const kayitDenetle = (tur, k) => {
    const ad = `${tur} ${k.id ?? "?"}`;
    if (!k.id) s.push(`${tur}: id yok`);
    kaynakListesi(ad, k.kaynak);
    if (dizi(k.kaynak).includes(KURGU_KAYNAK)) s.push(`${ad}: tarih kaydı ${KURGU_KAYNAK} anahtarı taşıyamaz`);
    if (typeof k.not !== "string" || k.not.trim().length < 5) s.push(`${ad}: kaynak notu yok`);
    if (tur !== "akış" && !["yuksek", "orta", "dusuk"].includes(k.guven)) s.push(`${ad}: güven düzeyi yok`);
    if (k.celiski) {
      if (!k.celiski.konu) s.push(`${ad}: çelişki konusu yok`);
      const v = dizi(k.celiski.versiyonlar);
      if (v.length < 2) s.push(`${ad}: çelişki en az iki versiyon içermeli`);
      for (const x of v) {
        if (!x.iddia) s.push(`${ad}: çelişki versiyonunda iddia yok`);
        kaynakListesi(`${ad} çelişki`, x.kaynak);
        if (dizi(x.kaynak).includes(KURGU_KAYNAK)) s.push(`${ad}: çelişki versiyonu ${KURGU_KAYNAK} anahtarı taşıyamaz`);
      }
    }
  };
  const benzersiz = (tur, liste) => {
    const gorulen = new Set();
    for (const k of liste) {
      if (gorulen.has(k.id)) s.push(`${tur} ${k.id}: yinelenen id`);
      gorulen.add(k.id);
    }
  };
  for (const k of dizi(tarih?.kisiler)) kayitDenetle("kişi", k);
  for (const k of dizi(tarih?.gucler)) kayitDenetle("güç", k);
  for (const k of dizi(tarih?.olaylar)) {
    kayitDenetle("olay", k);
    if (!k.tarih || !Number.isInteger(k.tarih.yil)) s.push(`olay ${k.id}: tarih yok`);
    else if (tarihtenTura(k.tarih) === null) s.push(`olay ${k.id}: ay bilgisi yok, tura yerleştirilemez`);
    else if (!k.oyunOncesi && (tarihtenTura(k.tarih) < 0 || tarihtenTura(k.tarih) >= TUR_SAYISI)) s.push(`olay ${k.id}: oyun takviminin dışında`);
    if (k.mevsimPayi !== undefined && ![1, 2].includes(k.mevsimPayi)) s.push(`olay ${k.id}: mevsimPayi 1 ya da 2 olmalı (kaynak mevsimi vermiyorsa)`);
  }
  for (const k of dizi(tarih?.tarihiAkis)) {
    kayitDenetle("akış", { ...k, id: `${k.tarih?.yil}-${k.tarih?.ay}` });
    if (tarihtenTura(k.tarih) === null) s.push("akış: tarih tura çevrilemiyor");
  }
  // Epilog kayıtları: araştırma verisinden gelir; güven etiketi ve en az bir atıf taşır.
  if (!dizi(tarih?.epilog).length) s.push("epilog: liste yok ya da boş");
  for (const e of dizi(tarih?.epilog)) {
    const ead = `epilog ${e.id ?? "?"}`;
    if (!/^kr\.[a-z0-9_]+$/.test(e.id ?? "")) s.push(`${ead}: id 'kr.' ile başlamalı`);
    if (!/^14\d\d/.test(e.tarih ?? "") || !["gun", "ay", "yil", "aralik"].includes(e.kesinlik)) s.push(`${ead}: tarih ya da kesinlik hatalı`);
    if (Number(String(e.tarih).slice(0, 4)) < 1413) s.push(`${ead}: epilog 1413'ten önce olamaz`);
    if (typeof e.baslik?.tr !== "string" || typeof e.ozet !== "string" || e.ozet.length < 20) s.push(`${ead}: başlık ve özet zorunlu`);
    if (!["A", "B", "C"].includes(e.guven)) s.push(`${ead}: güven A, B ya da C olmalı`);
    if (!Number.isInteger(e.farkliAnlatim) || e.farkliAnlatim < 0) s.push(`${ead}: farkliAnlatim sayı olmalı`);
    if (!dizi(e.atif).length || dizi(e.atif).some((x) => typeof x !== "string" || x.length < 8)) s.push(`${ead}: en az bir atıf zorunlu`);
  }
  benzersiz("epilog", dizi(tarih?.epilog));
  // Kişi dizini (scripts/fetret-sema-kronoloji.mjs üretir): güven etiketi, portre kimliği ve oyun bağı denetlenir.
  if (!dizi(tarih?.karakterler).length) s.push("karakterler: liste yok ya da boş");
  const oyunKimlikleri = new Set([...dizi(oyun?.sehzadeler), ...dizi(oyun?.aktorler), ...dizi(oyun?.aile), ...dizi(tarih?.kisiler)].map((x) => x.id));
  for (const k of dizi(tarih?.karakterler)) {
    const kad = `karakter ${k.id ?? "?"}`;
    if (!/^kisi\.[a-z0-9_]+$/.test(k.id ?? "")) s.push(`${kad}: id 'kisi.' ile başlamalı`);
    if (typeof k.ad?.tr !== "string" || typeof k.rol !== "string" || k.rol.length < 10) s.push(`${kad}: ad ve rol zorunlu`);
    if (!["A", "B", "C"].includes(k.guven)) s.push(`${kad}: güven A, B ya da C olmalı`);
    if (!["tam_metin", "dogrulanamadi"].includes(k.ttk)) s.push(`${kad}: ttk durumu bilinmiyor`);
    if (k.ttk === "tam_metin" && !dizi(k.atif).length) s.push(`${kad}: TTK atfı eksik`);
    for (const a of dizi(k.atif)) if (!kaynaklar[a.kaynak]) s.push(`${kad}: bilinmeyen kaynak (${a.kaynak})`);
    for (const alan of ["portre", "portreYedek", "portreYasli"]) if (k[alan] !== undefined && !/^(kisi\.[a-z0-9_]+(\.yasli)?|tip\.[a-z_]+\.[1-3])$/.test(k[alan])) s.push(`${kad}: ${alan} kimliği hatalı (${k[alan]})`);
    if (!k.portre) s.push(`${kad}: portre kimliği zorunlu`);
    if (k.portre?.startsWith("kisi.") && (k.portre !== k.id || !k.portreYedek?.startsWith("tip."))) s.push(`${kad}: kişi portresi kendi kimliğini ve bir tip yedeğini taşımalı`);
    if (k.oyun && !oyunKimlikleri.has(k.oyun)) s.push(`${kad}: oyun kimliği bulunamadı (${k.oyun})`);
  }
  benzersiz("karakter", dizi(tarih?.karakterler));
  // Saray dili tanıtım satırları: her kişi için bir tane, en çok 140 karakter; bilinmeyen kimlik olmaz.
  const sozKisileri = new Set(dizi(tarih?.karakterler).map((k) => k.id));
  for (const [id, soz] of Object.entries(oyun?.kisiSozleri ?? {})) {
    if (!sozKisileri.has(id)) s.push(`kisiSozleri: bilinmeyen kişi (${id})`);
    if (typeof soz !== "string" || !soz.length || soz.length > 140) s.push(`kisiSozleri ${id}: 1-140 karakter olmalı`);
  }
  if (oyun?.kisiSozleri) for (const id of sozKisileri) if (!oyun.kisiSozleri[id]) s.push(`kisiSozleri: ${id} için satır yok`);
  // Kronoloji dizini: oyun içi ve oyun öncesi kayıtlar. Güven etiketi zorunlu; TTK atfı yoksa durum bunu söylemeli.
  const krIds = new Set(dizi(tarih?.kronoloji).map((k) => k.id));
  for (const k of dizi(tarih?.kronoloji)) {
    const kad = `kronoloji ${k.id ?? "?"}`;
    if (!/^kr\.[a-z0-9_]+$/.test(k.id ?? "")) s.push(`${kad}: id 'kr.' ile başlamalı`);
    if (!/^1[34]\d\d/.test(k.tarih ?? "") || !["gun", "ay", "yil", "aralik"].includes(k.kesinlik)) s.push(`${kad}: tarih ya da kesinlik hatalı`);
    if (!["oyun", "oyun_oncesi"].includes(k.kapsam)) s.push(`${kad}: kapsam 'oyun' ya da 'oyun_oncesi' olmalı`);
    if (typeof k.baslik?.tr !== "string" || typeof k.ozet !== "string" || k.ozet.length < 20) s.push(`${kad}: başlık ve özet zorunlu`);
    if (!["A", "B", "C"].includes(k.guven)) s.push(`${kad}: güven A, B ya da C olmalı`);
    if (!["tam_metin", "kismi", "aktarim", "dogrulanamadi"].includes(k.ttk)) s.push(`${kad}: ttk durumu bilinmiyor (${k.ttk})`);
    if (k.ttk !== "dogrulanamadi" && !dizi(k.atif).length) s.push(`${kad}: TTK durumu '${k.ttk}' ama atıf yok`);
    for (const a of dizi(k.atif)) if (!tarih.kaynaklar?.[a.kaynak] || typeof a.yer !== "string") s.push(`${kad}: atıf kaynağı tanımsız (${a.kaynak})`);
    if (!Number.isInteger(k.farkliAnlatim) || k.farkliAnlatim < 0) s.push(`${kad}: farkliAnlatim sayı olmalı`);
  }
  benzersiz("kronoloji", dizi(tarih?.kronoloji));
  benzersiz("kişi", dizi(tarih?.kisiler));
  benzersiz("güç", dizi(tarih?.gucler));
  benzersiz("olay", dizi(tarih?.olaylar));

  const kisiIds = new Set(dizi(tarih?.kisiler).map((k) => k.id));
  const gucIds = new Set(dizi(tarih?.gucler).map((k) => k.id));
  const bolgeIds = new Set(dizi(oyun?.bolgeler).map((b) => b.id));
  const sehzadeIds = new Set(dizi(oyun?.sehzadeler).map((x) => x.id));
  const aktorIds = new Set(dizi(oyun?.aktorler).map((a) => a.id));
  const aileIds = new Set(dizi(oyun?.aile).map((u) => u.id));
  const disGucIds = new Set(dizi(oyun?.aktorler).filter((a) => a.tur === "disguc").map((a) => a.id));
  const makamIds = new Set(dizi(oyun?.makamlar).map((m) => m.id));
  const siyasetIds = new Set(dizi(oyun?.siyasetler).map((x) => x.id));
  const ozellikIds = new Set(Object.keys(oyun?.ozellikler ?? {}));
  const kartIds = new Set(dizi(kartlar?.kartlar).map((k) => k.id));
  benzersiz("il", dizi(oyun?.bolgeler));
  benzersiz("aktör", dizi(oyun?.aktorler));
  benzersiz("hedef", dizi(oyun?.hedefler));
  benzersiz("siyaset", dizi(oyun?.siyasetler));
  // Zorluk düzeyleri: hile ve gelir çarpanı yok; yalnız rakiplerin oyuncuya ne kadar erken ve hangi üstünlükle yürüdüğü
  // (ilk kaç mevsim yürümedikleri, aradıkları üstünlük) ve oyuncunun illerini ne kadar gözettikleri.
  for (const id of ["celebi", "sehzade", "padisah"]) {
    const z = oyun?.zorluklar?.[id];
    const zad = `zorluk ${id}`;
    if (!z || typeof z.ad !== "string") {
      s.push(`${zad}: tanım yok`);
      continue;
    }
    if (!(Number.isInteger(z.oyuncuyaIlkTur) && z.oyuncuyaIlkTur >= 0 && z.oyuncuyaIlkTur <= 24)) s.push(`${zad}: oyuncuyaIlkTur 0-24 arası tam sayı olmalı`);
    for (const alan of ["rakipEsik", "oyuncuyaEsik"]) if (!(Number.isFinite(z[alan]) && Math.abs(z[alan]) <= 1)) s.push(`${zad}: ${alan} −1..1 olmalı`);
    if (!(Number.isFinite(z.oyuncuHedef) && Math.abs(z.oyuncuHedef) <= 40)) s.push(`${zad}: oyuncuHedef −40..40 olmalı`);
  }
  benzersiz("karar", dizi(oyun?.kararlar));
  if (!dizi(oyun?.kararlar).length) s.push("kararlar: liste yok ya da boş");
  for (const k of dizi(oyun?.kararlar)) {
    const ad = `karar ${k.id ?? "?"}`;
    if (!/^[a-zA-Z]+$/.test(k.id ?? "")) s.push(`${ad}: id yalnız harf içermeli`);
    if (typeof k.ad !== "string" || k.ad.length < 3) s.push(`${ad}: ad zorunlu`);
    if (!KARAR_SINIFLARI.includes(k.sinif)) s.push(`${ad}: sınıf 'ordu', 'divan' ya da 'serbest' olmalı`);
    if (k.sinif === "divan" ? !(Number.isInteger(k.divanGucu) && k.divanGucu >= 1 && k.divanGucu <= 3) : k.divanGucu !== undefined) s.push(`${ad}: Divan Gücü bedeli yalnız divan kararında olur ve 1-3 olmalı`);
    if (k.beklemeGun !== undefined && !(Number.isInteger(k.beklemeGun) && k.beklemeGun >= 30 && k.beklemeGun <= 3600)) s.push(`${ad}: beklemeGun 30-3600 olmalı`);
    if (k.mevsimdeBir !== undefined && k.mevsimdeBir !== true) s.push(`${ad}: mevsimdeBir yalnız true olabilir`);
    if ((k.id === "tertip") !== (k.turler !== undefined)) s.push(`${ad}: 'turler' yalnız tertip kararında olur ve orada zorunludur`);
    for (const [tur, t] of Object.entries(k.turler ?? {})) {
      const tad = `tertip türü ${tur}`;
      if (!TERTIP_TURLERI.includes(tur)) s.push(`${tad}: bilinmeyen tür`);
      if (typeof t.ad !== "string" || t.ad.length < 3 || typeof t.aciklama !== "string" || t.aciklama.length < 10) s.push(`${tad}: ad ve açıklama zorunlu`);
      if (!(Number.isInteger(t.maliyet) && t.maliyet >= 1 && t.maliyet <= 60)) s.push(`${tad}: maliyet 1-60 akçe olmalı`);
      if (!(Number.isInteger(t.divanGucu) && t.divanGucu >= 1 && t.divanGucu <= 3)) s.push(`${tad}: Divan Gücü bedeli 1-3 olmalı`);
      if (!(Number.isInteger(t.beklemeGun) && t.beklemeGun >= 0 && t.beklemeGun <= 3600)) s.push(`${tad}: beklemeGun 0-3600 olmalı`);
      if (!(t.basari > 0 && t.basari < 1)) s.push(`${tad}: başarı olasılığı 0-1 arasında olmalı`);
      if (!(t.ifsa > 0 && t.ifsa <= 0.5)) s.push(`${tad}: ifşa riski 0-0.5 arasında olmalı`);
      for (const alan of ["ifsaBedeli", "bosaBedeli"]) {
        const b = t[alan];
        const m = Object.entries(b?.mesruiyet ?? {});
        if (!m.length || m.some(([a, n]) => !MESRUIYET.includes(a) || !(n < 0)) || !(Number.isInteger(b?.kin) && b.kin > 0)) s.push(`${tad}: ${alan} bir meşruiyet kaybı ve kin (ilişki kaybı) taşımalı`);
      }
      if (t.kendiliginden !== undefined && t.kendiliginden !== true) s.push(`${tad}: kendiliginden yalnız true olabilir`);
    }
    if (k.id === "tertip") for (const tur of TERTIP_TURLERI) if (!k.turler?.[tur]) s.push(`${ad}: ${tur} türü tanımsız`);
  }

  // Aile: kaynaklı hanedan üyeleri. Her üye bir şehzadenin hanesindedir ve karakter kaydına bağlanır.
  benzersiz("aile üyesi", dizi(oyun?.aile));
  for (const u of dizi(oyun?.aile)) {
    const ad = `aile üyesi ${u.id ?? "?"}`;
    if (!/^[a-z0-9_]+$/.test(u.id ?? "") || /^cocuk_/.test(u.id ?? "")) s.push(`${ad}: id küçük harf olmalı ve 'cocuk_' ile başlamamalı`);
    if (typeof u.ad !== "string" || u.ad.length < 3) s.push(`${ad}: ad zorunlu`);
    if (!["kardes", "kizkardes", "ogul", "kiz"].includes(u.bag)) s.push(`${ad}: bağ 'kardes', 'kizkardes', 'ogul' ya da 'kiz' olmalı`);
    if (typeof u.erkek !== "boolean" || typeof u.baslangic !== "boolean") s.push(`${ad}: erkek ve baslangic true/false olmalı`);
    if (!sehzadeIds.has(u.hane)) s.push(`${ad}: bilinmeyen hane ${u.hane}`);
    if (!/^kisi\.[a-z0-9_]+$/.test(u.tarihRef ?? "")) s.push(`${ad}: tarihRef 'kisi.<kimlik>' biçiminde olmalı (kaynaksız üye veriye yazılmaz)`);
    if (typeof u.not !== "string" || u.not.length < 20) s.push(`${ad}: kaynak notu zorunlu`);
  }

  // Hizipler: dört meşruiyet çubuğunun her birine bir hizip düşer; talepleri var olan bir karara bağlanır.
  benzersiz("hizip", dizi(oyun?.hizipler));
  if (dizi(oyun?.hizipler).map((h) => h.id).join() !== MESRUIYET.join()) s.push(`hizipler: sıra ve kimlikler ${MESRUIYET.join(", ")} olmalı`);
  for (const h of dizi(oyun?.hizipler)) {
    const ad = `hizip ${h.id ?? "?"}`;
    if (typeof h.ad !== "string" || h.ad.length < 3 || typeof h.aciklama !== "string" || h.aciklama.length < 20) s.push(`${ad}: ad ve açıklama zorunlu`);
    if (!dizi(h.uyeTurleri).length || dizi(h.uyeTurleri).some((t) => !AKTOR_TURLERI.includes(t) || t === "disguc")) s.push(`${ad}: üye türleri iç kişi türlerinden olmalı`);
    if (dizi(h.talepler).length < 2) s.push(`${ad}: en az iki talep olmalı`);
    benzersiz(`${ad} talebi`, dizi(h.talepler));
    for (const t of dizi(h.talepler)) {
      const tad = `${ad} talebi ${t.id ?? "?"}`;
      if (typeof t.ad !== "string" || t.ad.length < 3 || typeof t.metin !== "string" || t.metin.length < 15) s.push(`${tad}: ad ve metin zorunlu`);
      if (!dizi(oyun?.kararlar).some((k) => k.id === t.eylem?.tip)) s.push(`${tad}: bilinmeyen karar ${t.eylem?.tip}`);
      for (const anahtar of Object.keys(t.eylem ?? {})) if (!["tip", "eser", "aktorTur"].includes(anahtar)) s.push(`${tad}: bilinmeyen eylem alanı ${anahtar}`);
      if (t.eylem?.eser !== undefined && !["vakif", "han", "kale"].includes(t.eylem.eser)) s.push(`${tad}: bilinmeyen eser ${t.eylem.eser}`);
      if (t.eylem?.aktorTur !== undefined && (!dizi(t.eylem.aktorTur).length || dizi(t.eylem.aktorTur).some((x) => !AKTOR_TURLERI.includes(x)))) s.push(`${tad}: bilinmeyen kişi türü`);
    }
  }

  for (const b of dizi(oyun?.bolgeler)) {
    if (!["rumeli", "anadolu"].includes(b.yaka)) s.push(`il ${b.id}: yaka hatalı`);
    if (!ARAZILER.includes(b.arazi)) s.push(`il ${b.id}: arazi hatalı`);
    for (const alan of ["gelir", "insan", "kale"]) if (!Number.isFinite(b[alan])) s.push(`il ${b.id}: ${alan} sayı olmalı`);
    if (!b.ad || !b.kisa) s.push(`il ${b.id}: ad ve kısa ad zorunlu`);
    // Bölünmüş il: `ana` var olan, kendisi bölünmemiş (kök) bir il olmalı ve aynı yakada durmalı.
    if (b.ana !== undefined) {
      const ana = dizi(oyun?.bolgeler).find((x) => x.id === b.ana);
      if (!ana || ana.ana !== undefined || b.ana === b.id) s.push(`il ${b.id}: ana il hatalı`);
      else if (ana.yaka !== b.yaka) s.push(`il ${b.id}: anasıyla aynı yakada değil`);
    }
  }
  for (const [a, b] of dizi(oyun?.komsuluk)) if (!bolgeIds.has(a) || !bolgeIds.has(b)) s.push(`komşuluk ${a}-${b}: bilinmeyen il`);
  for (const g of dizi(oyun?.bogazlar)) for (const u of g.uclar) if (!bolgeIds.has(u)) s.push(`boğaz ${g.ad}: bilinmeyen il ${u}`);
  for (const [id, sr] of Object.entries(oyun?.saraylar ?? {})) {
    if (!disGucIds.has(id)) s.push(`saray ${id}: karşılığı olan dış güç yok`);
    for (const b of sr.komsu) if (!bolgeIds.has(b)) s.push(`saray ${id}: bilinmeyen il ${b}`);
    for (const g of sr.gecis) if (!oyun.saraylar[g]) s.push(`saray ${id}: bilinmeyen geçiş ${g}`);
    for (const b of dizi(sr.denizle)) if (!sr.komsu.includes(b)) s.push(`saray ${id}: denizle listesindeki ${b} komşu listesinde yok`);
  }
  for (const [id, liste] of Object.entries(oyun?.akinSiniri ?? {})) {
    if (!disGucIds.has(id)) s.push(`akın sınırı ${id}: dış güç değil`);
    for (const b of liste) if (!bolgeIds.has(b)) s.push(`akın sınırı ${id}: bilinmeyen il ${b}`);
  }
  for (const m of dizi(oyun?.makamlar)) {
    if (!BECERILER.includes(m.beceri)) s.push(`makam ${m.id}: beceri hatalı`);
    for (const t of dizi(m.uygun)) if (!AKTOR_TURLERI.includes(t)) s.push(`makam ${m.id}: bilinmeyen aktör türü ${t}`);
  }
  for (const x of dizi(oyun?.siyasetler)) {
    for (const d of dizi(x.dislar)) if (!siyasetIds.has(d)) s.push(`siyaset ${x.id}: bilinmeyen dışlanan ${d}`);
    for (const m of Object.keys(x.mevsimlik?.mesruiyet ?? {})) if (!MESRUIYET.includes(m)) s.push(`siyaset ${x.id}: bilinmeyen meşruiyet ${m}`);
    for (const t of Object.keys(x.mevsimlik?.aktorLutuf ?? {})) if (!AKTOR_TURLERI.includes(t)) s.push(`siyaset ${x.id}: bilinmeyen aktör türü ${t}`);
  }
  const beceriDenetle = (ad, b) => {
    for (const k of BECERILER) if (!(b?.[k] >= 0 && b[k] <= 10)) s.push(`${ad}: ${k} becerisi 0-10 olmalı`);
  };
  const ozellikDenetle = (ad, liste) => {
    for (const o of dizi(liste)) if (!ozellikIds.has(o)) s.push(`${ad}: bilinmeyen özellik ${o}`);
  };
  for (const x of dizi(oyun?.sehzadeler)) {
    const ad = `şehzade ${x.id}`;
    if (!kisiIds.has(x.tarihRef)) s.push(`${ad}: tarih kaydı yok`);
    // Seçim ekranı metinleri: sade tarih özeti (2-3 cümle) ve tek satırlık saray dili tanıtımı.
    // Özel eylem: yalnız o şehzadeye açılan karar (bugün tek tanım: "cagri"). Karar listesinde de bulunmalıdır.
    if (x.ozelEylem !== undefined && !(x.ozelEylem === "cagri" && dizi(oyun?.kararlar).some((k) => k.id === x.ozelEylem))) s.push(`${ad}: ozelEylem tanınmıyor (${x.ozelEylem})`);
    if (!x.tarihOzeti || !x.sarayTanitimi) s.push(`${ad}: tarihOzeti ve sarayTanitimi zorunlu`);
    else if (x.sarayTanitimi.length > 140) s.push(`${ad}: sarayTanitimi 140 karakteri aşmamalı`);
    beceriDenetle(ad, x.beceri);
    ozellikDenetle(ad, x.ozellikler);
    for (const b of x.baslangic.bolgeler) if (!bolgeIds.has(b)) s.push(`${ad}: bilinmeyen il ${b}`);
    for (const b of dizi(x.yurt)) if (!bolgeIds.has(b)) s.push(`${ad}: bilinmeyen yurt ili ${b}`);
    if (x.baslangic.konum && !x.baslangic.bolgeler.includes(x.baslangic.konum)) s.push(`${ad}: konumu kendi ili değil`);
    if (!x.baslangic.konum && !oyun.saraylar[x.baslangic.saray]) s.push(`${ad}: ne konumu ne sarayı var`);
    for (const m of MESRUIYET) {
      const v = x.baslangic.mesruiyet?.[m];
      if (!(v >= 0 && v <= 100)) s.push(`${ad}: ${m} meşruiyeti 0-100 dışında`);
    }
    for (const sy of dizi(x.kisilik?.siyasetler)) if (!siyasetIds.has(sy)) s.push(`${ad}: bilinmeyen siyaset ${sy}`);
    // Doğum yılı: kaynaklar kesin değil, aralık [en erken, en geç] ve kaynağı; bilinmiyorsa yil: null.
    if (x.dogum !== undefined) {
      const y = x.dogum?.yil;
      if (y !== null && !(Array.isArray(y) && y.length === 2 && y.every((n) => Number.isInteger(n) && n >= 1350 && n <= 1402) && y[0] <= y[1])) s.push(`${ad}: doğum yılı aralığı hatalı`);
      if (y !== null && !tarih?.kaynaklar?.[x.dogum.kaynak]) s.push(`${ad}: doğum yılının kaynağı yok`);
    }
  }
  const beyIlleri = new Set();
  for (const a of dizi(oyun?.aktorler)) {
    const ad = `aktör ${a.id}`;
    if (!AKTOR_TURLERI.includes(a.tur)) s.push(`${ad}: tür hatalı`);
    if (!a.soyutlama && !kisiIds.has(a.tarihRef) && !gucIds.has(a.tarihRef)) s.push(`${ad}: tarih kaydı yok`);
    if (a.bolge && !bolgeIds.has(a.bolge)) s.push(`${ad}: bilinmeyen il ${a.bolge}`);
    if (a.bolge) {
      if (beyIlleri.has(a.bolge) && a.tur !== "tuccar") s.push(`${ad}: ${a.bolge} ilinin zaten bir beyi var`);
      if (a.tur !== "tuccar") beyIlleri.add(a.bolge);
    }
    if (a.ilkTaraf && !sehzadeIds.has(a.ilkTaraf)) s.push(`${ad}: bilinmeyen ilk taraf`);
    if (a.ilkMakam && !makamIds.has(a.ilkMakam)) s.push(`${ad}: bilinmeyen ilk makam`);
    if (a.ilkMakam && !a.ilkTaraf) s.push(`${ad}: tarafsız aktöre makam verilemez`);
    if (a.tur !== "disguc") beceriDenetle(ad, a.beceri);
    ozellikDenetle(ad, a.ozellikler);
    for (const r of [...dizi(a.rakip), ...dizi(a.dost)]) if (!aktorIds.has(r)) s.push(`${ad}: bilinmeyen rakip/dost ${r}`);
    for (const p of sehzadeIds) if (typeof a.taban?.[p] !== "number") s.push(`${ad}: ${p} için taban sadakat yok`);
    for (const m of [...MESRUIYET, "guc", "servet", "kan"]) if (typeof a.agirlik?.[m] !== "number") s.push(`${ad}: ${m} ağırlığı yok`);
    for (const alan of ["cikar", "korku", "hirs"]) if (typeof a.profil?.[alan] !== "string" || a.profil[alan].length < 5) s.push(`${ad}: profil.${alan} yok`);
  }

  // --- Koşul ve etki dili ---
  const listeDenetle = (ad, alan, liste, kume, joker = []) => {
    if (liste === undefined) return;
    if (!Array.isArray(liste)) return void s.push(`${ad}: ${alan} liste olmalı`);
    for (const x of liste) if (!kume.has(x) && !joker.includes(x)) s.push(`${ad}: ${alan} içinde bilinmeyen ${x}`);
  };
  const aralik = (ad, alan, v) => {
    if (v === undefined) return;
    if (typeof v !== "object" || (v.enAz === undefined && v.enCok === undefined)) s.push(`${ad}: ${alan} {enAz, enCok} olmalı`);
  };
  const kosulDenetle = (ad, k) => {
    if (k === undefined) return;
    if (!k || typeof k !== "object" || Array.isArray(k)) return void s.push(`${ad}: koşul nesne olmalı`);
    for (const anahtar of Object.keys(k)) if (!KOSUL_ANAHTARLARI.includes(anahtar)) s.push(`${ad}: bilinmeyen koşul anahtarı '${anahtar}'`);
    if (k.tur && !(Array.isArray(k.tur) && k.tur.length === 2 && k.tur[0] >= 1 && k.tur[1] <= TUR_SAYISI && k.tur[0] <= k.tur[1]))
      s.push(`${ad}: tur [1..44 arası alt, üst] olmalı`);
    // Tarih aralığı: ["1403-01-01", "1403-02-28"] ya da ay/yıl kısaltmasıyla ["1403-03", "1403-03"]; oyun günleri içinde olmalı.
    if (k.tarih !== undefined) {
      let bas = null;
      let son = null;
      try {
        if (Array.isArray(k.tarih) && k.tarih.length === 2) {
          bas = metindenGune(k.tarih[0]);
          son = metindenGune(k.tarih[1], { son: true });
        }
      } catch {
        bas = null;
      }
      if (bas === null || son === null || bas > son || bas < 0 || son > SON_GUN) s.push(`${ad}: tarih [başlangıç, bitiş] olmalı (YYYY-AA-GG, oyun takvimi içinde)`);
    }
    listeDenetle(ad, "sehzade", k.sehzade, sehzadeIds);
    if (k.mod && !["tarihi", "alternatif"].includes(k.mod)) s.push(`${ad}: mod hatalı`);
    if (k.durum && !DURUMLAR.includes(k.durum)) s.push(`${ad}: durum hatalı`);
    for (const alan of ["sahip", "sahipHerhangi", "sahipDegil", "konum"]) listeDenetle(ad, alan, k[alan], bolgeIds);
    if (k.yaka && !["rumeli", "anadolu"].includes(k.yaka)) s.push(`${ad}: yaka hatalı`);
    if (k.sahipSayisi) {
      aralik(ad, "sahipSayisi", k.sahipSayisi);
      if (k.sahipSayisi.yaka && !["rumeli", "anadolu"].includes(k.sahipSayisi.yaka)) s.push(`${ad}: sahipSayisi.yaka hatalı`);
    }
    for (const alan of ["hayatta", "olu"]) listeDenetle(ad, alan, k[alan], sehzadeIds);
    for (const alan of ["aktorHayatta", "aktorOlu", "aktorBende"]) listeDenetle(ad, alan, k[alan], aktorIds);
    if (k.aktorSayisi) {
      listeDenetle(ad, "aktorSayisi.icinden", k.aktorSayisi.icinden, aktorIds);
      if (!Number.isInteger(k.aktorSayisi.enAz)) s.push(`${ad}: aktorSayisi.enAz gerekli`);
    }
    for (const [a, kim] of Object.entries(k.aktorKimde ?? {})) {
      if (!aktorIds.has(a)) s.push(`${ad}: aktorKimde içinde bilinmeyen aktör ${a}`);
      if (!sehzadeIds.has(kim) && !["@oyuncu", "@rakip", "@kimse", "@bendeDegil"].includes(kim)) s.push(`${ad}: aktorKimde değeri hatalı (${kim})`);
    }
    for (const [b, kim] of Object.entries(k.ilSahibi ?? {})) {
      if (!bolgeIds.has(b)) s.push(`${ad}: ilSahibi içinde bilinmeyen il ${b}`);
      if (!sehzadeIds.has(kim) && !disGucIds.has(kim) && !IL_SAHIBI_JOKERLERI.includes(kim)) s.push(`${ad}: ilSahibi değeri hatalı (${kim})`);
    }
    for (const [q, alt] of Object.entries(k.rakip ?? {})) {
      const rad = `${ad} rakip.${q}`;
      if (!sehzadeIds.has(q) && q !== "@herhangi") s.push(`${rad}: bilinmeyen şehzade`);
      if (!alt || typeof alt !== "object" || Array.isArray(alt)) {
        s.push(`${rad}: nesne olmalı`);
        continue;
      }
      for (const anahtar of Object.keys(alt)) if (!RAKIP_KOSUL_ANAHTARLARI.includes(anahtar)) s.push(`${rad}: bilinmeyen anahtar '${anahtar}'`);
      if (alt.durum && !DURUMLAR.includes(alt.durum)) s.push(`${rad}: durum hatalı`);
      if (alt.yaka && !["rumeli", "anadolu"].includes(alt.yaka)) s.push(`${rad}: yaka hatalı`);
      listeDenetle(rad, "saray", alt.saray, new Set(Object.keys(oyun?.saraylar ?? {})));
      for (const alan of ["sahip", "sahipHerhangi", "konum"]) listeDenetle(rad, alan, alt[alan], bolgeIds);
      if (alt.ilan !== undefined && typeof alt.ilan !== "boolean") s.push(`${rad}: ilan true/false olmalı`);
      aralik(rad, "il", alt.il);
      if (alt.tutan !== undefined && alt.tutan !== "@oyuncu" && !sehzadeIds.has(alt.tutan)) s.push(`${rad}: tutan hatalı`);
    }
    listeDenetle(ad, "saray", k.saray, new Set(Object.keys(oyun?.saraylar ?? {})));
    for (const alan of ["enAz", "enCok"]) for (const x of Object.keys(k[alan] ?? {})) if (!["akce", "asker"].includes(x)) s.push(`${ad}: ${alan} yalnız akce/asker alır`);
    for (const alan of ["mesruiyetEnAz", "mesruiyetEnCok"]) for (const m of Object.keys(k[alan] ?? {})) if (!MESRUIYET.includes(m)) s.push(`${ad}: ${alan} içinde bilinmeyen ${m}`);
    for (const alan of ["siyaset", "siyasetYok"]) listeDenetle(ad, alan, k[alan], siyasetIds);
    for (const [m, a] of Object.entries(k.makam ?? {})) {
      if (!makamIds.has(m)) s.push(`${ad}: bilinmeyen makam ${m}`);
      if (!aktorIds.has(a) && !["@dolu", "@bos"].includes(a)) s.push(`${ad}: makam değeri hatalı (${a})`);
    }
    if (k.ittifakSayisi) {
      listeDenetle(ad, "ittifakSayisi.icinden", k.ittifakSayisi.icinden, disGucIds);
      if (!Number.isInteger(k.ittifakSayisi.enAz)) s.push(`${ad}: ittifakSayisi.enAz gerekli`);
    }
    for (const alan of ["ittifakVar", "ittifakYok"]) listeDenetle(ad, alan, k[alan], disGucIds);
    if (k.evli !== undefined && typeof k.evli !== "boolean") s.push(`${ad}: evli true/false olmalı`);
    listeDenetle(ad, "aileVar", k.aileVar, new Set([...aileIds, "@kurguCocuk"]));
    for (const alan of ["kan", "bezginlik"]) aralik(ad, alan, k[alan]);
    if (k.zafer) {
      if (k.zafer.rakip && !sehzadeIds.has(k.zafer.rakip)) s.push(`${ad}: zafer.rakip hatalı`);
      if (!Number.isInteger(k.zafer.enAz)) s.push(`${ad}: zafer.enAz gerekli`);
    }
    if (k.ahit && !sehzadeIds.has(k.ahit.kardes) && k.ahit.kardes !== "@herhangi") s.push(`${ad}: ahit.kardes hatalı`);
    if (k.mevsim && !(Array.isArray(k.mevsim) && k.mevsim.every((m) => ["Güz", "Kış", "İlkbahar", "Yaz"].includes(m)))) s.push(`${ad}: mevsim listesi hatalı`);
  };
  const sayiHaritasi = (ad, alan, harita, kume, joker, sinirDegeri) => {
    for (const [k, n] of Object.entries(harita ?? {})) {
      if (!kume.has(k) && !joker.includes(k)) s.push(`${ad}: ${alan} içinde bilinmeyen ${k}`);
      if (!Number.isFinite(n)) s.push(`${ad}: ${alan}.${k} sayı olmalı`);
      else if (Math.abs(n) > sinirDegeri) s.push(`${ad}: ${alan}.${k} = ${n} çok büyük (en çok ±${sinirDegeri})`);
    }
  };
  const etkenIds = new Set(dizi(kartlar?.etkenler).map((e) => e.id));
  for (const e of dizi(kartlar?.etkenler)) {
    const ad = `etken ${e.id ?? "?"}`;
    if (!/^[a-z0-9_]+$/.test(e.id ?? "")) s.push(`${ad}: id yalnız küçük harf, rakam ve alt çizgi içermeli`);
    if (typeof e.ad !== "string" || e.ad.length < 3 || e.ad.length > 40) s.push(`${ad}: ad 3-40 karakter olmalı`);
    if (typeof e.aciklama !== "string" || e.aciklama.length < 10) s.push(`${ad}: açıklama zorunlu`);
    const alanlar = Object.keys(e.etki ?? {});
    if (!alanlar.length) s.push(`${ad}: en az bir etki alanı gerekli`);
    for (const alan of alanlar) {
      if (!ETKEN_ALANLARI.includes(alan)) s.push(`${ad}: bilinmeyen etken alanı '${alan}'`);
      else if (!Number.isFinite(e.etki[alan]) || e.etki[alan] === 0 || Math.abs(e.etki[alan]) > (alan === "divan" ? 1 : 0.3)) s.push(`${ad}: ${alan} değeri sınır dışında`);
    }
  }
  if (etkenIds.size !== dizi(kartlar?.etkenler).length) s.push("etkenler: yinelenen id");
  const etkiDenetle = (ad, e, derin = true) => {
    if (e === undefined) return;
    if (!e || typeof e !== "object" || Array.isArray(e)) return void s.push(`${ad}: etki nesne olmalı`);
    for (const anahtar of Object.keys(e)) if (!ETKI_ANAHTARLARI.includes(anahtar)) s.push(`${ad}: bilinmeyen etki anahtarı '${anahtar}'`);
    for (const alan of ["akce", "asker", "bezginlik", "tedbir", "tertip"]) {
      if (e[alan] !== undefined && !Number.isFinite(e[alan])) s.push(`${ad}: ${alan} sayı olmalı`);
    }
    if (Math.abs(e.akce ?? 0) > 30) s.push(`${ad}: akçe etkisi çok büyük (en çok ±30)`);
    if (Math.abs(e.asker ?? 0) > 15) s.push(`${ad}: asker etkisi çok büyük (en çok ±15)`);
    sayiHaritasi(ad, "mesruiyet", e.mesruiyet, new Set(MESRUIYET), [], 12);
    sayiHaritasi(ad, "sadakat", e.sadakat, aktorIds, AKTOR_JOKERLERI, 20);
    sayiHaritasi(ad, "hafiza", e.hafiza, aktorIds, AKTOR_JOKERLERI, 40);
    sayiHaritasi(ad, "kin", e.kin, sehzadeIds, KIN_JOKERLERI, 40);
    sayiHaritasi(ad, "huzursuzluk", e.huzursuzluk, bolgeIds, BOLGE_JOKERLERI, 6);
    sayiHaritasi(ad, "yikim", e.yikim, bolgeIds, BOLGE_JOKERLERI, 3);
    sayiHaritasi(ad, "kale", e.kale, bolgeIds, ["@konum", "@kusatilan", "@kusatma", "@taht"], 2);
    if (e.saray !== undefined && !oyun?.saraylar?.[e.saray]) s.push(`${ad}: bilinmeyen saray ${e.saray}`);
    for (const [m, a] of Object.entries(e.makam ?? {})) {
      const tanim = dizi(oyun?.makamlar).find((x) => x.id === m);
      const aktor = dizi(oyun?.aktorler).find((x) => x.id === a);
      if (!tanim) s.push(`${ad}: makam içinde bilinmeyen makam ${m}`);
      if (a !== null && !aktor) s.push(`${ad}: makam içinde bilinmeyen aktör ${a}`);
      if (tanim && aktor && (!tanim.uygun.includes(aktor.tur) || aktor.beceri[tanim.beceri] < (tanim.enAzBeceri ?? 0))) s.push(`${ad}: ${a} ${m} makamına uygun değil`);
    }
    for (const [q, tur] of Object.entries(e.ahit ?? {})) {
      if (!sehzadeIds.has(q)) s.push(`${ad}: ahit içinde bilinmeyen şehzade ${q}`);
      if (!["saldirmazlik", "ittifak"].includes(tur)) s.push(`${ad}: ahit türü 'saldirmazlik' ya da 'ittifak' olmalı`);
    }
    for (const alan of ["kacis", "tutsakSal"]) if (e[alan] !== undefined && e[alan] !== true) s.push(`${ad}: ${alan} yalnız true olabilir`);
    for (const [b, sahip] of Object.entries(e.bolge ?? {})) {
      if (!bolgeIds.has(b)) s.push(`${ad}: bolge içinde bilinmeyen il ${b}`);
      if (sahip !== null && sahip !== "@oyuncu" && !disGucIds.has(sahip) && !sehzadeIds.has(sahip)) s.push(`${ad}: bilinmeyen sahip ${sahip}`);
    }
    for (const alan of ["ittifak", "ittifakBoz", "evlilik"]) listeDenetle(ad, alan, e[alan], disGucIds);
    for (const [g, uyeler] of Object.entries(e.rehine ?? {})) {
      if (!disGucIds.has(g)) s.push(`${ad}: rehine içinde bilinmeyen güç ${g}`);
      listeDenetle(ad, `rehine.${g}`, uyeler, aileIds);
    }
    listeDenetle(ad, "aileEkle", e.aileEkle, new Set([...aileIds, "@cocuk"]));
    listeDenetle(ad, "aileOlum", e.aileOlum, new Set(["@kurguCocuk"]));
    listeDenetle(ad, "aktorOl", e.aktorOl, aktorIds);
    for (const [a, kim] of Object.entries(e.aktorTaraf ?? {})) {
      if (!aktorIds.has(a)) s.push(`${ad}: aktorTaraf içinde bilinmeyen aktör ${a}`);
      if (kim !== null && kim !== "@oyuncu" && !sehzadeIds.has(kim)) s.push(`${ad}: aktorTaraf değeri hatalı`);
    }
    for (const [id, gun] of Object.entries(e.etken ?? {})) {
      if (!etkenIds.has(id)) s.push(`${ad}: bilinmeyen etken ${id}`);
      if (gun !== null && !(Number.isInteger(gun) && gun >= 10 && gun <= 3650)) s.push(`${ad}: etken süresi 10-3650 gün ya da null olmalı`);
    }
    if (e.gecikme) {
      const g = e.gecikme;
      const hedef = dizi(kartlar?.kartlar).find((x) => x.id === g.kart);
      if (!hedef) s.push(`${ad}: gecikmeli olay bulunamadı (${g.kart})`);
      else if (!hedef.olay) s.push(`${ad}: gecikmeli olay 'olay: true' kart olmalı (${g.kart})`);
      if (!(Number.isInteger(g.gun) && g.gun >= 1 && g.gun <= 1080)) s.push(`${ad}: gecikme.gun 1-1080 olmalı`);
      if (g.olasilik !== undefined && !(g.olasilik > 0 && g.olasilik <= 1)) s.push(`${ad}: gecikme.olasilik 0-1 arası olmalı`);
    }
    if (e.kart) {
      if (!kartIds.has(e.kart.id)) s.push(`${ad}: zincirdeki kart bulunamadı (${e.kart.id})`);
      if (!(Number.isInteger(e.kart.tur) && e.kart.tur >= 1 && e.kart.tur <= 12)) s.push(`${ad}: kart.tur 1-12 olmalı`);
    }
    for (const [kim, alt] of Object.entries(e.rakip ?? {})) {
      if (!sehzadeIds.has(kim) && kim !== "@enGuclu") s.push(`${ad}: rakip anahtarı hatalı (${kim})`);
      if (derin) {
        for (const anahtar of Object.keys(alt ?? {})) if (!["akce", "asker", "mesruiyet"].includes(anahtar)) s.push(`${ad}: rakip etkisi yalnız akce/asker/mesruiyet alır`);
        sayiHaritasi(ad, "rakip.mesruiyet", alt?.mesruiyet, new Set(MESRUIYET), [], 12);
      }
    }
  };

  // Senaryolar: her şehzadenin kısa özeti; Tarihî Senaryo'da zorluk rozeti, Alternatif Tarih'te benzer güçte başlangıç paketi.
  for (const x of dizi(oyun?.senaryolar)) {
    const ad = `senaryo ${x.id}`;
    if (!x.ad || !x.aciklama) s.push(`${ad}: ad ve açıklama zorunlu`);
    if (!dizi(x.akislar).length || !dizi(x.akislar).includes(x.varsayilanAkis)) s.push(`${ad}: akislar ve varsayilanAkis uyuşmuyor`);
    if (typeof x.zorlukSecici !== "boolean") s.push(`${ad}: zorlukSecici true/false olmalı`);
    for (const z of dizi(oyun?.sehzadeler)) {
      const k = x.sehzadeler?.[z.id];
      if (!k?.ozet) s.push(`${ad}: ${z.id} için özet yok`);
      if (!x.zorlukSecici && !ROZETLER.includes(k?.rozet)) s.push(`${ad}: ${z.id} için rozet ${ROZETLER.join(", ")} değerlerinden biri olmalı`);
      const b = k?.baslangic;
      if (!b) continue;
      for (const il of dizi(b.bolgeler)) if (!bolgeIds.has(il)) s.push(`${ad}: ${z.id} bilinmeyen il ${il}`);
      if (!dizi(b.bolgeler).includes(b.konum)) s.push(`${ad}: ${z.id} konumu kendi ili değil`);
      for (const m of MESRUIYET) if (!(b.mesruiyet?.[m] >= 0 && b.mesruiyet?.[m] <= 100)) s.push(`${ad}: ${z.id} ${m} meşruiyeti 0-100 dışında`);
    }
    // Açılış ahitleri: iki ayrı şehzade, bilinen tür, süre (mevsim) ve kaynak.
    for (const h of dizi(x.ahitler)) {
      const idler = dizi(oyun?.sehzadeler).map((z) => z.id);
      if (!idler.includes(h.a) || !idler.includes(h.b) || h.a === h.b) s.push(`${ad}: açılış ahdinin tarafları geçersiz (${h.a}, ${h.b})`);
      if (!["saldirmazlik", "ittifak"].includes(h.tur)) s.push(`${ad}: açılış ahdinin türü bilinmiyor (${h.tur})`);
      if (!(Number.isInteger(h.sure) && h.sure > 0)) s.push(`${ad}: açılış ahdinin süresi pozitif tam sayı olmalı`);
      if (!dizi(h.kaynak).length) s.push(`${ad}: açılış ahdinin kaynağı yok`);
      for (const k of dizi(h.kaynak)) if (!kaynakVar(k)) s.push(`${ad}: açılış ahdinin kaynağı kaynakçada yok (${k})`);
    }
    const iller = dizi(oyun?.sehzadeler).flatMap((z) => dizi(x.sehzadeler?.[z.id]?.baslangic?.bolgeler));
    if (new Set(iller).size !== iller.length) s.push(`${ad}: bir il iki şehzadeye verilmiş`);
  }

  // Ana hedef (oyunsonu.js): şehzade başına bir tane; tamamlanınca oyuncu için zaferdir. Alternatif sondur, kurgu etiketlidir.
  for (const z of dizi(oyun?.sehzadeler)) {
    const ad = `şehzade ${z.id} ana hedef`;
    const a = z.anaHedef;
    if (!a || !a.ad || !a.aciklama) s.push(`${ad}: ad ve açıklama zorunlu`);
    else {
      if (a.etiket !== "alternatif" || !dizi(a.kaynak).includes("KURGU")) s.push(`${ad}: 'alternatif' etiketi ve KURGU kaynağı taşımalı`);
      kaynakListesi(ad, a.kaynak);
      kosulDenetle(ad, a.kosul);
    }
  }

  for (const h of dizi(oyun?.hedefler)) {
    const ad = `hedef ${h.id}`;
    if (!sehzadeIds.has(h.sehzade)) s.push(`${ad}: bilinmeyen şehzade`);
    if (!h.ad || !h.aciklama) s.push(`${ad}: ad ve açıklama zorunlu`);
    if (!ETIKETLER.includes(h.etiket)) s.push(`${ad}: etiket eksik`);
    kaynakListesi(ad, h.kaynak);
    kosulDenetle(ad, h.kosul);
    etkiDenetle(ad, h.odul);
    for (const o of dizi(h.onkosul)) if (!dizi(oyun.hedefler).some((x) => x.id === o && x.sehzade === h.sehzade)) s.push(`${ad}: ön koşul hedef bulunamadı (${o})`);
    // Ağaç: her hedef bir daldadır. Tarihî yol kronoloji kaydına dayanır; alt tarih "tarihte olan" diye etiketlenemez.
    if (!HEDEF_DALLARI.includes(h.dal)) s.push(`${ad}: dal ${HEDEF_DALLARI.join(", ")} değerlerinden biri olmalı`);
    if (h.dal === "tarihi" && (h.etiket !== "tarihte_olan" || !dizi(h.tarihRef).length)) s.push(`${ad}: tarihî yol hedefi 'tarihte_olan' etiketi ve tarihRef taşımalı`);
    if (h.dal === "alt" && h.etiket !== "alternatif") s.push(`${ad}: alt tarih hedefi 'alternatif' etiketi taşımalı`);
    const kayitlar = new Set(dizi(tarih?.kronoloji).map((x) => x.id));
    for (const r of [...dizi(h.tarihRef), ...(h.sapma ? [h.sapma] : [])]) if (!kayitlar.has(r)) s.push(`${ad}: kronoloji kaydı bulunamadı (${r})`);
    if (dizi(h.tarihRef).length && dizi(h.kaynak).includes("KURGU")) s.push(`${ad}: kurgu hedef tarih kaydına bağlanamaz (tarihRef); sapma noktası için 'sapma' kullanılır`);
    if (h.sure !== undefined) {
      try {
        metindenGune(h.sure, { son: true });
      } catch {
        s.push(`${ad}: süre tarih olmalı (${h.sure})`);
      }
    }
  }

  benzersiz("kart", dizi(kartlar?.kartlar));
  for (const k of dizi(kartlar?.kartlar)) {
    const ad = `kart ${k.id}`;
    if (!/^[a-z0-9_]+$/.test(k.id ?? "")) s.push(`${ad}: id yalnız küçük harf, rakam ve alt çizgi içermeli`);
    if (typeof k.baslik !== "string" || k.baslik.length < 3 || k.baslik.length > 60) s.push(`${ad}: başlık 3-60 karakter olmalı`);
    if (typeof k.metin !== "string" || k.metin.length < 40 || k.metin.length > 520) s.push(`${ad}: metin 40-520 karakter olmalı`);
    if (!ETIKETLER.includes(k.etiket)) s.push(`${ad}: etiket 'tarihte_olan' ya da 'alternatif' olmalı`);
    if (k.tema !== undefined && !TEMALAR.includes(k.tema)) s.push(`${ad}: bilinmeyen tema ${k.tema}`);
    kaynakListesi(ad, k.kaynak);
    if (typeof k.kaynakNotu !== "string" || k.kaynakNotu.trim().length < 15) s.push(`${ad}: kaynak notu yok ya da çok kısa`);
    // Kurgu kuralı: sahnesi uydurma olan kart KURGU anahtarını taşır (ilk sırada). Yanındaki anahtarlar yalnız
    // dönemin çerçevesini gösterir; tek başına bir çerçeve kaynağı kurguyu belgeli gibi gösteremez.
    // Not çevrilmiş olabilir (veri/ceviri/en|pl.json): kurgu sözcüğü üç dilde aranır.
    const kurguNot = /^(Kurgusal|Fictional|Fikcyjn)/.test(k.kaynakNotu ?? "");
    const kurguAnahtar = dizi(k.kaynak).includes(KURGU_KAYNAK);
    if (kurguNot && !kurguAnahtar) s.push(`${ad}: kurgu kart ${KURGU_KAYNAK} kaynak anahtarı taşımalı`);
    if (kurguAnahtar) {
      if (k.kaynak[0] !== KURGU_KAYNAK) s.push(`${ad}: ${KURGU_KAYNAK} anahtarı ilk sırada olmalı`);
      if (!/kurgu|fiction|fikcj|fikcy/i.test(k.kaynakNotu ?? "")) s.push(`${ad}: ${KURGU_KAYNAK} anahtarlı kartın notu kurgu olduğunu söylemeli`);
      if (k.etiket !== "alternatif") s.push(`${ad}: ${KURGU_KAYNAK} anahtarlı kart 'tarihte_olan' olamaz`);
      if (dizi(k.secenekler).some((x) => x.etiket === "tarihte_olan")) s.push(`${ad}: ${KURGU_KAYNAK} anahtarlı kartta 'tarihte_olan' seçenek olamaz`);
    }
    if (k.celiski !== undefined && typeof k.celiski !== "boolean") s.push(`${ad}: celiski true/false olmalı`);
    // tarihRef: kartın dayandığı kronoloji kayıtları. Kurgu kart tarih kaydına bağlanamaz.
    if (k.tarihRef !== undefined) {
      if (!Array.isArray(k.tarihRef) || !k.tarihRef.length || new Set(k.tarihRef).size !== k.tarihRef.length) s.push(`${ad}: tarihRef boş olmayan, yinelenmeyen bir liste olmalı`);
      for (const r of dizi(k.tarihRef)) if (!krIds.has(r)) s.push(`${ad}: tarihRef kronolojide yok (${r})`);
      if (kurguAnahtar) s.push(`${ad}: ${KURGU_KAYNAK} anahtarlı kart tarihRef taşıyamaz`);
      if (dizi(k.tarihRef).some((r) => krIds.has(r) && (tarih.kronoloji.find((x) => x.id === r).farkliAnlatim ?? 0) > 0) && k.etiket === "tarihte_olan" && k.celiski !== true)
        s.push(`${ad}: bağlandığı kayıtta kaynaklar farklı anlatıyor; 'celiski: true' olmalı`);
    }
    // Rastgele olay (olay, zorunlu değil): kümesi vardır, kurgudur, tarih iddiası taşımaz. Başka kart küme taşımaz.
    if (k.olay && !k.zorunlu) {
      if (!OLAY_KUMELERI.includes(k.kume)) s.push(`${ad}: rastgele olay 'kume' taşımalı (${OLAY_KUMELERI.join(", ")})`);
      if (!kurguAnahtar || k.etiket !== "alternatif") s.push(`${ad}: rastgele olay ${KURGU_KAYNAK} kaynaklı ve 'alternatif' etiketli olmalı`);
    } else if (k.kume !== undefined) s.push(`${ad}: 'kume' yalnız rastgele olayda olur`);
    // Görsel: bir kronoloji kaydının sahnesi (kr.*) ya da genel sahne (genel.*). Dosya adı <kimlik>.webp.
    if (k.gorsel !== undefined) {
      if (!/^(kr\.[a-z0-9_]+|genel\.[a-z_]+)$/.test(k.gorsel)) s.push(`${ad}: gorsel 'kr.<kayıt>' ya da 'genel.<sahne>' olmalı`);
      else if (k.gorsel.startsWith("kr.") && !krIds.has(k.gorsel)) s.push(`${ad}: gorsel kronolojide yok (${k.gorsel})`);
      else if (k.gorsel.startsWith("kr.") && !dizi(k.tarihRef).includes(k.gorsel)) s.push(`${ad}: kr.* görseli kartın tarihRef kayıtlarından biri olmalı`);
    }
    // Olay motoru alanları: `olay` kartı mevsim çekilişinden çıkarır; `mtth` rastgele olayın ortalama süresidir (gün).
    if (k.olay !== undefined && k.olay !== true) s.push(`${ad}: olay yalnız true olabilir`);
    if (k.mtth !== undefined) {
      if (!k.olay) s.push(`${ad}: mtth yalnız 'olay: true' kartta olur`);
      if (!(Number.isFinite(k.mtth) && k.mtth >= EN_AZ_MTTH)) s.push(`${ad}: mtth en az ${EN_AZ_MTTH} gün olmalı`);
    }
    if (k.tekrarGun !== undefined && !(Number.isInteger(k.tekrarGun) && k.tekrarGun >= 90)) s.push(`${ad}: tekrarGun en az 90 olmalı`);
    if (k.olay && k.agirlik !== undefined) s.push(`${ad}: olay kartında agirlik kullanılmaz (sıklığı mtth belirler)`);
    // Tetikli olay (`olay` + `zorunlu`): koşulu tuttuğu ilk gün kendiliğinden gelir; zar atılmaz, bu yüzden mtth taşımaz ve koşulsuz olamaz.
    if (k.olay && k.zorunlu) {
      if (k.mtth !== undefined) s.push(`${ad}: tetikli olay (zorunlu) mtth taşımaz`);
      if (!k.kosul || !Object.keys(k.kosul).length) s.push(`${ad}: tetikli olay koşulsuz olamaz (tarih aralığı ya da başka koşul gerekli)`);
    }
    kosulDenetle(ad, k.kosul);
    if (!Array.isArray(k.secenekler) || k.secenekler.length < 2 || k.secenekler.length > 4) s.push(`${ad}: 2-4 seçenek gerekli`);
    const secIds = new Set();
    let kosulsuz = 0;
    for (const sec of dizi(k.secenekler)) {
      const sad = `${ad}/${sec.id ?? "?"}`;
      if (!sec.id || typeof sec.metin !== "string" || sec.metin.length < 5 || sec.metin.length > 220) s.push(`${sad}: id ve 5-220 karakterlik metin zorunlu`);
      if (sec.id && !/^[a-z0-9_]+$/.test(sec.id)) s.push(`${sad}: seçenek id'si yalnız küçük harf, rakam ve alt çizgi içermeli`);
      if (secIds.has(sec.id)) s.push(`${sad}: yinelenen seçenek`);
      secIds.add(sec.id);
      if (!ETIKETLER.includes(sec.etiket)) s.push(`${sad}: seçenek etiketi eksik`);
      if (sec.yz !== undefined && !(Number.isFinite(sec.yz) && sec.yz >= 0)) s.push(`${sad}: yz ağırlığı sıfır ya da artı sayı olmalı`);
      if (!sec.kosul) kosulsuz++;
      kosulDenetle(sad, sec.kosul);
      etkiDenetle(sad, sec.etki);
      if (sec.zar) {
        if (!(sec.zar.olasilik > 0 && sec.zar.olasilik < 1)) s.push(`${sad}: zar.olasilik 0-1 arası olmalı`);
        if (typeof sec.zar.metin !== "string" || sec.zar.metin.length < 5) s.push(`${sad}: zar.metin zorunlu`);
        for (const alan of ["etiket", "yoksaEtiket"]) if (sec.zar[alan] !== undefined && !ETIKETLER.includes(sec.zar[alan])) s.push(`${sad}: zar.${alan} geçersiz`);
        etkiDenetle(`${sad} zar`, sec.zar.etki);
        etkiDenetle(`${sad} zar/yoksa`, sec.zar.yoksa);
      }
    }
    if (kosulsuz === 0 && dizi(k.secenekler).length) s.push(`${ad}: en az bir seçenek koşulsuz olmalı (oyuncu kilitlenmesin)`);
    if (k.etiket === "alternatif" && dizi(k.secenekler).some((x) => x.etiket === "tarihte_olan")) s.push(`${ad}: kurgu (alternatif) kartta 'tarihte_olan' seçenek olamaz`);
  }
  return s;
}
