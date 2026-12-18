// FETRET testleri için ortak yardımcılar: durum değişmezleri, tohumlu rastgele oyuncu, sahte depo.
import { isDeepStrictEqual } from "node:util";
import { M, veri } from "./fetret-veri.mjs";

/**
 * Oyun durumunun her an sağlaması gereken değişmezler. İhlal listesini döndürür (boşsa durum tutarlıdır).
 * turSiniri=true verilirse yalnız mevsim sınırında geçerli olan ek kurallar da denetlenir.
 */
export function degismezler(durum, { turSiniri = false } = {}) {
  const s = [];
  const hata = (m) => s.push(m);
  for (const m of M.durumSorunlari(durum, veri)) hata(`biçim: ${m}`);
  if (s.length) return s;
  // Durum düz JSON'dur: tanımsız alan, NaN, işlev ya da sınıf örneği taşımaz.
  if (!isDeepStrictEqual(JSON.parse(JSON.stringify(durum)), durum)) hata("durum düz JSON değil (JSON gidiş dönüşünde değişiyor)");
  const yasayan = new Set(M.yasayanlar(durum));

  for (const p of veri.sehzadeSirasi) {
    const x = durum.sehzadeler[p];
    const iller = M.bolgeleri(durum, p);
    for (const m of M.MESRUIYET) if (x.mesruiyet[m] < 0 || x.mesruiyet[m] > 100) hata(`${p}: ${m} meşruiyeti sınır dışı (${x.mesruiyet[m]})`);
    if (x.asker < 0 || x.asker > 200) hata(`${p}: asker sınır dışı (${x.asker})`);
    // Mevsim içinde hazine eksiye düşebilir (borç); hesap mevsim kapanırken görülür ve hazine sıfırın altında kalmaz.
    if (turSiniri && x.akce < -0.001) hata(`${p}: hazine mevsim kapanışında ekside (${x.akce})`);
    if (!Number.isFinite(x.akce)) hata(`${p}: hazine sayı değil`);
    // Yürüyüş emri: biçimi tam, varışı gelecekte (günü gelen emir o gün sonuçlanır) ve bir ile dönük.
    if (x.yuruyus !== null) {
      const y = x.yuruyus;
      if (!["sefer", "intikal"].includes(y?.tip) || !veri.bolge[y.hedef] || !Number.isInteger(y.varis) || y.varis <= durum.gun || y.cikis > durum.gun) hata(`${p}: yürüyüş emri bozuk (${JSON.stringify(y)})`);
      if (!x.hayatta) hata(`${p}: ölü şehzadenin yürüyüş emri var`);
    }
    if (x.bezginlik < 0 || x.bezginlik > 20) hata(`${p}: bezginlik sınır dışı`);
    if (x.tedbir < 0 || x.tedbir > 5) hata(`${p}: tedbir sınır dışı`);
    if (x.siyasetler.length > veri.sabit.enCokSiyaset) hata(`${p}: fazla siyaset`);
    if (new Set(x.siyasetler).size !== x.siyasetler.length) hata(`${p}: yinelenen siyaset`);
    for (const id of x.siyasetler) for (const d of veri.siyaset[id].dislar) if (x.siyasetler.includes(d)) hata(`${p}: birbirini dışlayan siyasetler (${id}, ${d})`);
    if (!x.hayatta) {
      if (x.durum !== "olu") hata(`${p}: ölü ama durumu ${x.durum}`);
      if (x.asker !== 0 || x.konum !== null || x.saray !== null || x.tutan !== null) hata(`${p}: ölünün ordusu ya da yeri var`);
      if (iller.length) hata(`${p}: ölü şehzadenin ili var (${iller})`);
      if (M.taraftarlar(durum, p).length) hata(`${p}: ölü şehzadenin taraftarı var`);
      if (!x.olum) hata(`${p}: ölüm kaydı yok`);
      continue;
    }
    if (x.durum === "olu") hata(`${p}: yaşıyor ama durumu ölü`);
    // Ücretli asker: yalnız toprak tutan hükümdarın olur, üst sınırı aşmaz, sözleşmesiz ücretli olmaz.
    if (!Number.isInteger(x.ucretli) || x.ucretli < 0 || x.ucretli > M.UCRETLI.enCok) hata(`${p}: ücretli asker sınır dışı (${x.ucretli})`);
    if (x.ucretli > 0 && x.durum !== "hukumdar") hata(`${p}: ${x.durum} ama ücretli askeri var`);
    if (x.ucretli > 0 && !Number.isInteger(x.ucretliBitis)) hata(`${p}: ücretli askerin sözleşme bitişi yok`);
    if (turSiniri && x.ucretli > x.asker) hata(`${p}: ücretli asker ordudan büyük (${x.ucretli} > ${x.asker})`);
    if (turSiniri && x.ucretli > 0 && x.ucretliBitis <= durum.tur) hata(`${p}: süresi dolmuş ücretli asker hâlâ orduda`);
    if (turSiniri && x.ucretli === 0 && x.ucretliBitis !== null) hata(`${p}: ücretlisi yok ama sözleşme kaydı duruyor`);
    if (x.durum === "hukumdar") {
      if (x.saray !== null || x.tutan !== null) hata(`${p}: hükümdarın sarayı ya da tutanı var`);
      if (!x.konum) hata(`${p}: hükümdarın ordusu hiçbir yerde değil`);
      else {
        const kendiIli = durum.bolgeler[x.konum].sahip === p;
        const kusatiyor = durum.kusatmalar[x.konum]?.kim === p;
        if (turSiniri && !kendiIli && !kusatiyor && iller.length) hata(`${p}: ordu ne kendi ilinde ne kuşatmada (${x.konum})`);
      }
      if (turSiniri && iller.length === 0 && !M.kusatmasi(durum, p)) hata(`${p}: topraksız hükümdar`);
    } else if (x.durum === "surgun") {
      if (!x.saray || !veri.saray[x.saray]) hata(`${p}: sürgünün sarayı yok`);
      if (x.konum !== null || x.tutan !== null) hata(`${p}: sürgünün konumu ya da tutanı var`);
      if (iller.length) hata(`${p}: sürgünün ili var`);
    } else if (x.durum === "tutsak") {
      if (!x.tutan || x.tutan === p || !yasayan.has(x.tutan)) hata(`${p}: tutsağın tutanı geçersiz (${x.tutan})`);
      if (x.konum !== null || x.saray !== null) hata(`${p}: tutsağın konumu ya da sarayı var`);
      if (iller.length) hata(`${p}: tutsağın ili var`);
      if (x.asker !== 0) hata(`${p}: tutsağın ordusu var`);
    }
    for (const m of veri.makamSirasi) {
      const a = x.makamlar[m];
      if (!a) continue;
      const k = durum.aktorler[a];
      if (!k.hayatta || k.taraf !== p || k.makam !== m) hata(`${p}: ${m} makamındaki ${a} artık onun adamı değil`);
    }
  }

  for (const id of veri.bolgeSirasi) {
    const b = durum.bolgeler[id];
    if (b.sahip !== null && !yasayan.has(b.sahip) && !veri.aktor[b.sahip]) hata(`${id}: sahibi yaşamıyor (${b.sahip})`);
    if (b.sahip !== null && veri.aktor[b.sahip] && veri.aktor[b.sahip].tur !== "disguc") hata(`${id}: sahibi dış güç değil (${b.sahip})`);
    if (b.asi && b.sahip !== null) hata(`${id}: hem asi hem sahipli`);
    if (b.kale < 0 || b.kale > 4) hata(`${id}: kale sınır dışı (${b.kale})`);
    if (b.huzursuzluk < 0 || b.huzursuzluk > 10) hata(`${id}: huzursuzluk sınır dışı (${b.huzursuzluk})`);
    if (b.yikim < 0 || b.yikim > 5) hata(`${id}: yıkım sınır dışı (${b.yikim})`);
  }

  for (const id of veri.aktorSirasi) {
    const k = durum.aktorler[id];
    if (k.taraf !== null && !yasayan.has(k.taraf)) hata(`${id}: tarafı yaşamıyor (${k.taraf})`);
    if (!k.hayatta && (k.taraf !== null || k.makam !== null)) hata(`${id}: ölü aktörün tarafı ya da makamı var`);
    if (k.makam && (!k.taraf || durum.sehzadeler[k.taraf].makamlar[k.makam] !== id)) hata(`${id}: makam kaydı tutarsız (${k.makam})`);
    for (const p of veri.sehzadeSirasi) {
      if (k.sadakat[p] < 0 || k.sadakat[p] > 100) hata(`${id}: ${p} sadakati sınır dışı`);
      if (k.lutuf[p] < -40.001 || k.lutuf[p] > 40.001) hata(`${id}: ${p} teveccühü sınır dışı`);
      if (k.hafiza[p] < -60.001 || k.hafiza[p] > 45.001) hata(`${id}: ${p} hatırı sınır dışı`);
    }
  }

  for (const [bolge, k] of Object.entries(durum.kusatmalar)) {
    const b = durum.bolgeler[bolge];
    const kim = durum.sehzadeler[k.kim];
    if (!kim.hayatta || kim.durum !== "hukumdar") hata(`kuşatma ${bolge}: kuşatan sahada değil`);
    if (kim.konum !== bolge) hata(`kuşatma ${bolge}: kuşatan ordu başka yerde (${kim.konum})`);
    if (!b.sahip || !yasayan.has(b.sahip) || b.sahip === k.kim) hata(`kuşatma ${bolge}: kuşatılan ilin sahibi geçersiz (${b.sahip})`);
    if (k.icerde && (k.icerde !== b.sahip || !yasayan.has(k.icerde))) hata(`kuşatma ${bolge}: içerdeki şehzade geçersiz`);
  }
  const ciftler = new Set();
  for (const x of durum.ahitler) {
    if (!yasayan.has(x.a) || !yasayan.has(x.b) || x.a === x.b) hata(`ahit ${x.a}-${x.b}: taraflar geçersiz`);
    const anahtar = [x.a, x.b].sort().join("-");
    if (ciftler.has(anahtar)) hata(`ahit ${anahtar}: yinelenen kayıt`);
    ciftler.add(anahtar);
    if (durum.sehzadeler[x.a].emanet || durum.sehzadeler[x.b].emanet) hata(`ahit ${anahtar}: rehine şehzade ahit yapamaz`);
    for (const [bolge, k] of Object.entries(durum.kusatmalar)) {
      const sahip = durum.bolgeler[bolge].sahip;
      if ((k.kim === x.a && sahip === x.b) || (k.kim === x.b && sahip === x.a)) hata(`ahit ${anahtar}: ahit sürerken ${bolge} kuşatması duruyor (ahit ile kuşatma bir arada olmaz)`);
    }
  }
  // Bir ittifak ötekini dışlar: hiçbir şehzadenin aynı anda iki ittifak ahdi olmaz.
  for (const p of veri.sehzadeSirasi) {
    const n = durum.ahitler.filter((x) => x.tur === "ittifak" && (x.a === p || x.b === p)).length;
    if (n > 1) hata(`${p}: aynı anda ${n} ittifak ahdi (ittifak tektir)`);
  }
  for (const t of durum.tertipler) {
    if (!yasayan.has(t.kim) || !yasayan.has(t.hedef)) hata(`tertip ${t.id}: taraflardan biri yaşamıyor`);
    if (t.guc < 0 || t.guc > 100) hata(`tertip ${t.id}: güç sınır dışı`);
  }
  for (const p of veri.sehzadeSirasi) {
    if (durum.tertipler.filter((t) => t.kim === p).length > veri.sabit.enCokTertip) hata(`${p}: fazla tertip`);
  }
  if (durum.sonuc) {
    if (durum.bekleyen.length) hata("oyun bitti ama bekleyen karar var");
    if (durum.sonuc.durum === "zafer" && durum.sonuc.alt !== "hedef" && (yasayan.size !== 1 || !yasayan.has(durum.oyuncu))) hata("zafer yazıldı ama tek yaşayan oyuncu değil");
    if (durum.sonuc.durum === "olum" && yasayan.has(durum.oyuncu)) hata("ölüm yazıldı ama oyuncu yaşıyor");
    if (durum.sonuc.durum === "fetret" && (durum.tur < veri.sabit.turSayisi || !yasayan.has(durum.oyuncu))) hata("fetret sonucu erken ya da oyuncu ölü");
  } else if (!yasayan.has(durum.oyuncu)) hata("oyuncu öldü ama sonuç yazılmadı");
  return s;
}

/** Tohumlu, motordan bağımsız küçük rastgele sayı üreteci (testlerin kendi seçimleri için). */
export function rastgele(tohum) {
  const d = { rng: [...String(tohum)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) };
  return () => {
    d.rng = (d.rng + 0x6d2b79f5) >>> 0;
    let t = d.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** localStorage yerine geçen bellek içi depo. */
export function sahteDepo() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    get boyut() {
      return m.size;
    },
    ham: m,
  };
}

/** Bekleyen kararları ilk seçenekle (ya da verilen seçiciyle) kapatır. */
/**
 * Oyuncuya rastgele olay gelmez: bütün rastgele olaylar (`mtth` taşıyanlar) bugün görülmüş sayılır, tekrar kuralı
 * kapar. Tarihî tetikli olaylar etkilenmez. Gelir, ulufe, tur sonu ve kart zinciri gibi mekanik ölçen testler için:
 * tohum şansına bağlı kalmasınlar (oyuncunun olay tavanı sıklaştı, K-126).
 */
export function olaysiz(durum) {
  const kayit = (durum.olayGunleri[durum.oyuncu] ??= {}); // tetikli olayların kaydı korunur (yeniden tetiklenmesinler)
  for (const id of veri.olaySirasi) if (veri.kart[id].mtth) kayit[id] = durum.gun;
  return durum;
}

export function kararlariKapat(durum, sec = (b) => b.secenekler[0]) {
  let d = durum;
  let guvenlik = 0;
  while (d.bekleyen.length && !d.sonuc && guvenlik++ < 30) {
    const r = M.kararVer(d, veri, sec(d.bekleyen[0]));
    if (!r.sonuc.tamam) throw new Error(`Karar uygulanamadı: ${r.sonuc.hata}`);
    d = r.durum;
  }
  return d;
}

/** Oyuncunun hiçbir şey yapmadığı n mevsim (kararlar ilk seçenekle kapanır). */
export function mevsimGecir(durum, n = 1) {
  let d = kararlariKapat(durum);
  for (let i = 0; i < n && !d.sonuc; i++) {
    // Mevsimin ortasında karar çıkarsa `turuBitir` o gün durur: karar kapanır, kalan günler işlenir.
    const hedef = d.tur + 1;
    let guvenlik = 0;
    while (!d.sonuc && d.tur < hedef && guvenlik++ < 100) {
      d = M.turuBitir(d, veri).durum;
      d = kararlariKapat(d);
    }
  }
  return d;
}

/** Yeni oyun açar ve açılış kartlarını kapatır. */
/**
 * Tarih tetikli zincir halkalarını (kimliği `t1_`, `t2_`... ile başlayan olaylar) görülmüş sayar.
 * Birim testleri denetimli bir sahne kurar; oyunun ilk aylarında araya giren tarihî kararlar o sahneyi bozmasın diye
 * `hazirOyun` bunu varsayılan olarak uygular. Zincirin kendisi fetret-motor-tarihref testlerinde, bot oyunlarında,
 * rastgele oyunlarda ve tarayıcı testlerinde sınanır.
 */
export function zincirsiz(durum) {
  for (const p of veri.sehzadeSirasi) {
    durum.olayGunleri[p] ??= {};
    for (const id of veri.olaySirasi) if (/^t\d+_/.test(id)) durum.olayGunleri[p][id] = durum.gun;
  }
  durum.bekleyen = durum.bekleyen.filter((b) => !(b.tip === "kart" && /^t\d+_/.test(b.kart)));
  return durum;
}

/** Açılış kararları kapatılmış oyun. `zincir: true` verilirse tarih tetikli zincir halkaları da gelir. */
export function hazirOyun({ zincir = false, ...ayar }) {
  const d = M.yeniOyun(veri, ayar);
  return kararlariKapat(zincir ? d : zincirsiz(d));
}

/**
 * Rastgele ama geçerli oynayan oyuncu: kararları ve eylemleri tohumlu zarla seçer.
 * `kurali`: true ise hamleleri motorun botu yapar, yalnız kart/esir/ahit kararları rastgele verilir
 * (oyun uzar, geç dönem kartları da görülür). Her adımdan sonra `kontrol(durum, turSiniri)` çağrılır.
 * Listelenen bir eylem ya da karar reddedilirse `reddedilen` listesine yazılır (boş kalmalıdır).
 * `denenecek` (Set): bu türlerden biri sunulunca rastgele seçim yerine o seçilir (her tür bir kez).
 */
export function rastgeleOyun(ayar, { tohum, kurali = false, eylemSiniri = 7, kontrol = () => {}, denenecek = null } = {}) {
  const zar = rastgele(tohum ?? `${ayar.sehzade}-${ayar.mod}-${ayar.tohum}`);
  const sec = (liste) => liste[Math.floor(zar() * liste.length)];
  const sayac = { eylem: 0, karar: 0, mevsim: 0, tipler: {} };
  const reddedilen = [];
  let d = M.yeniOyun(veri, ayar);
  kontrol(d, true);
  const kararlar = () => {
    let guvenlik = 0;
    while (d.bekleyen.length && !d.sonuc && guvenlik++ < 40) {
      const secim = sec(d.bekleyen[0].secenekler);
      const r = M.kararVer(d, veri, secim);
      if (!r.sonuc.tamam) reddedilen.push({ karar: d.bekleyen[0], secim, hata: r.sonuc.hata });
      d = r.durum;
      sayac.karar++;
      kontrol(d, false);
    }
  };
  while (!d.sonuc) {
    kararlar();
    if (d.sonuc) break;
    // `turuBitir` bir karar çıkınca mevsimin ortasında durur: mevsim kapanışına özgü denetim o adımda yapılmaz
    // (hazine mevsim içinde eksiye düşebilir; hesabı kapanışta görülür).
    let kapandi = true;
    if (kurali) {
      d = M.botAdimi(d, veri);
    } else {
      const n = Math.floor(zar() * (eylemSiniri + 1));
      for (let i = 0; i < n && !d.sonuc; i++) {
        kararlar();
        const liste = M.eylemler(d, veri).filter((e) => e.tip !== "bekle");
        if (!liste.length) break;
        // `denenecek`: seyrek sunulan eylem türleri. Sunulduğu ilk anda seçilir ve kümeden düşer; tarama şansa kalmaz.
        const e = (denenecek && liste.find((x) => denenecek.has(x.tip))) ?? sec(liste);
        denenecek?.delete(e.tip);
        const r = M.oyna(d, veri, e);
        if (!r.sonuc.tamam) reddedilen.push({ eylem: e, hata: r.sonuc.hata });
        d = r.durum;
        sayac.eylem++;
        sayac.tipler[e.tip] = (sayac.tipler[e.tip] ?? 0) + 1;
        kontrol(d, false);
      }
      kararlar();
      if (d.sonuc) break;
      const r = M.turuBitir(d, veri);
      if (!r.sonuc.tamam) throw new Error(`Mevsim bitirilemedi: ${r.sonuc.hata}`);
      kapandi = Boolean(r.sonuc.mevsimBitti);
      d = r.durum;
    }
    sayac.mevsim++;
    kontrol(d, kapandi);
  }
  return { durum: d, sayac, reddedilen };
}

/** Başka bir kartın seçeneğiyle sıraya konabilen kartlar (zincir halkaları). */
export function zincirHalkalari() {
  const halkalar = new Set();
  for (const id of veri.kartSirasi) {
    for (const sec of veri.kart[id].secenekler) {
      for (const etki of [sec.etki, sec.zar?.etki, sec.zar?.yoksa]) if (etki?.kart) halkalar.add(etki.kart.id);
    }
  }
  return halkalar;
}

/**
 * Kart tekrarı kuralı: yinelenmeyen kart bir oyunda ikinci kez gelmez. Tek istisna zincir halkasıdır:
 * oyuncunun bilerek yaptığı bir seçimin sonucu olarak sıraya konan kart, o seçim her yinelendiğinde yeniden gelir.
 */
export function tekrarSorunlari(durum) {
  const halkalar = zincirHalkalari();
  const sayi = {};
  for (const id of durum.gorulenKartlar) sayi[id] = (sayi[id] ?? 0) + 1;
  return Object.entries(sayi)
    .filter(([id, n]) => n > 1 && !veri.kart[id].tekrar && !halkalar.has(id))
    .map(([id, n]) => `${id} ${n} kez geldi`);
}
