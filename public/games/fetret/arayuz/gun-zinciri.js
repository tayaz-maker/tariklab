// FETRET arayüzü: gün zinciri. Saat akarken sıradaki oyun günleri ayrı bir iş parçacığında (gun-isci.js) önden
// hesaplanır; ana iş parçacığı hazır günü yalnız durumuna koyar. Motorun ağır günleri (haftalık olay denetimi,
// kardeşlerin hamleleri, mevsim kapanışı) artık haritanın ve düğmelerin karesini bekletmez.
//
// Oyun kuralı değişmez: rastgelelik durumun içinde olduğu için aynı durumdan aynı motorla hesaplanan gün, nerede
// hesaplanırsa hesaplansın aynıdır (scripts/fetret-gun-zinciri.test.mjs sınar). Oyuncu bir iş yapınca önden hesaplanan
// günler atılır, zincir yeni durumdan baştan kurulur.

/** İşçinin ana iş parçacığının önünde gidebileceği en çok gün. */
export const ONDEN_GUN = 8;
/** Ana iş parçacığı tükettiği günleri tek tek değil, bu kadarı birikince bildirir. */
const BILDIRIM_GUN = 4;
/** Üst üste bu kadar gün zamanında gelmezse işçiden vazgeçilir, günler ana iş parçacığında işlenir. */
export const GECIKME_SINIRI = 5;

/**
 * Bir günün hesabı: motor bir gün ilerler, saati durduracak nedenler çıkarılır.
 * Dönen: { durum, nedenler, mevsimBitti } ya da null (karar bekliyor ya da oyun bitmiş: gün işlenmez).
 */
export function gunuHesapla(motor, kopru, durum, veri) {
  const r = motor.gunuIlerlet(durum, veri);
  if (!r.sonuc.tamam) return null;
  const [once, sonra] = [kopru.mevsimIzi(durum), kopru.mevsimIzi(r.durum)];
  return { durum: r.durum, nedenler: kopru.gunNedenleri(once, sonra), mevsimBitti: sonra.tur !== once.tur || sonra.bitti };
}

/**
 * İşçinin içi. `gonder(ileti)` ana iş parçacığına yazar, `sonra(is)` işi sıraya koyar (araya yeni iletiler girebilsin).
 * Gelen iletiler: { tip: "veri", ham } bir kez; { tip: "basla", nesil, durum } zinciri kurar; { tip: "alindi", nesil, n }
 * n gün tüketildi demektir. Giden: { tip: "gun", nesil, durum, nedenler, mevsimBitti, hazir } ya da { tip: "hata" }.
 * Günlük yalnız eklenen kayıtlarıyla gider (oyun uzadıkça durumun onda dokuzu günlüktür).
 */
export function zincirKur(motor, kopru, gonder, sonra) {
  let veri = null;
  let durum = null;
  let nesil = 0;
  let onde = 0;
  let sirada = false;
  function planla() {
    if (sirada || !veri || !durum || onde >= ONDEN_GUN) return;
    sirada = true;
    sonra(adim);
  }
  function adim() {
    sirada = false;
    if (!veri || !durum || onde >= ONDEN_GUN) return;
    const onceki = durum;
    let g = null;
    try {
      g = gunuHesapla(motor, kopru, onceki, veri);
    } catch (hata) {
      durum = null;
      gonder({ tip: "hata", nesil, metin: String(hata?.message ?? hata) });
      return;
    }
    durum = g?.durum ?? null;
    if (!g) return; // karar bekliyor ya da oyun bitti: zincir burada durur
    // Üst çubuğun, haritanın ve panellerin her gün sorduğu ağır sorgular da burada hazırlanır.
    // İş listesi yazı olarak gider: her gün gelir ama yalnız haritanın ya da panelin yenilendiği gün çözülür.
    const hazir = { ozet: motor.ozet(durum, veri), eylemler: JSON.stringify(motor.eylemler(durum, veri)), tehditler: motor.tehditler(durum, veri) };
    gonder({ tip: "gun", nesil, durum: { ...durum, gunluk: durum.gunluk.slice(onceki.gunluk.length) }, nedenler: g.nedenler, mevsimBitti: g.mevsimBitti, hazir });
    onde += 1;
    planla();
  }
  return {
    al(ileti) {
      if (ileti.tip === "veri") veri = motor.veriHazirla(ileti.ham);
      else if (ileti.tip === "basla") {
        ({ nesil, durum } = ileti);
        onde = 0;
      } else if (ileti.tip === "alindi" && ileti.nesil === nesil) onde = Math.max(0, onde - ileti.n);
      planla();
    },
  };
}

/**
 * Ana iş parçacığının yüzü. `ham`: motorun veriHazirla girdisi ({ tarih, oyun, kartlar }, çevirisi bindirilmiş);
 * `isciAc()`: işçiyi açar ({ postMessage, terminate, onmessage, onerror } taşıyan nesne). İşçi açılamaz ya da hata
 * verirse `calisiyor()` false olur ve çağıran günleri kendisi işler.
 */
export function gunIscisiKur(ham, isciAc) {
  let isci = null;
  let bozuk = false;
  let nesil = 0;
  /** Zincirin ana iş parçacığındaki ucu: sıradaki sonuç bu durum nesnesinin ertesi günüdür. */
  let uc = null;
  let kuyruk = [];
  let alinan = 0; // işçiye henüz bildirilmeyen, tüketilmiş gün
  let gecikme = 0;

  function boz() {
    bozuk = true;
    uc = null;
    kuyruk = [];
    isci?.terminate?.();
    isci = null;
  }
  function ac() {
    if (isci || bozuk) return isci;
    try {
      isci = isciAc();
      isci.onmessage = ({ data }) => {
        if (data?.nesil !== nesil) return; // oyuncu araya girdi: eski zincirin günü
        if (data.tip === "gun") {
          gecikme = 0;
          kuyruk.push(data);
        } else if (data.tip === "hata") boz();
      };
      isci.onerror = (e) => {
        e?.preventDefault?.();
        boz();
      };
      isci.onmessageerror = boz;
      isci.postMessage({ tip: "veri", ham });
    } catch {
      boz();
    }
    return isci;
  }

  return {
    calisiyor: () => !bozuk,
    /** İşçiyi açar ve veriyi verir (oyun açılınca, tarayıcı boşken): ilk gün istendiğinde hazır olsun. */
    hazirla: () => Boolean(ac()),
    /** Zinciri bu durumdan kurar; zaten bu durumdan sürüyorsa dokunmaz. */
    esle(durum) {
      if (uc === durum) return !bozuk;
      if (!ac()) return false;
      nesil += 1;
      uc = durum;
      kuyruk = [];
      alinan = 0;
      try {
        isci.postMessage({ tip: "basla", nesil, durum });
      } catch {
        boz();
      }
      return !bozuk;
    },
    /** `durum`un ertesi günü hazır mı. */
    hazirMi: (durum) => uc === durum && kuyruk.length > 0,
    /** Hazır günü verir ve zinciri ilerletir: { durum, nedenler, mevsimBitti, hazir }. */
    al() {
      const g = kuyruk.shift();
      // Eski günlük kayıtları kopyalanmaz: ana iş parçacığındaki aynı nesnelerin ardına yalnız yeniler eklenir.
      g.durum.gunluk = uc.gunluk.concat(g.durum.gunluk);
      uc = g.durum;
      alinan += 1;
      if (alinan >= BILDIRIM_GUN || !kuyruk.length) {
        isci.postMessage({ tip: "alindi", nesil, n: alinan });
        alinan = 0;
      }
      return g;
    },
    /** Beklenen gün gelmedi (çağıran günü kendisi işledi). Üst üste gelmeyen işçi bırakılır: arka planda öldürülmüş olabilir. */
    gecikti() {
      gecikme += 1;
      if (gecikme >= GECIKME_SINIRI) boz();
    },
    birak: boz,
  };
}
