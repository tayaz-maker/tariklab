// FETRET kabartma haritası: kamera. Saf hesap (DOM ve WebGL yok); scripts/fetret-harita-kabartma.test.mjs sınar.
//
// Haritanın görünümü düz bir dikdörtgendir (harita-tuval.js `g`: x, y, w, h). Kamera o dikdörtgenin ortasına bakar;
// ortadaki ölçek düz haritanınkiyle aynıdır (`olc`: ekran pikseli / harita birimi). Uzakta kuşbakışıdır, yaklaştıkça
// güneyden kuzeye doğru eğilir: dağlar kabarır, şehirler ve ordular yandan görünür.
// Eksenler: x doğu, y güney (harita gibi), z yukarı. Birim: harita birimi (yaklaşık 1,48 km).

/** Dikey görüş açısı: dar açı uzaktaki toprağı fazla küçültmez, yazı ve işaret ölçüleri tutarlı kalır. */
export const GORUS = (26 * Math.PI) / 180;
/** Yükseklik abartısı: 1 km = bu kadar harita birimi (gerçek oranı 0,68; dağlar yaklaşık altı kat kabarık). */
export const KM_BIRIM = 4.2;
/** En çok eğim (radyan) ve eğimin başladığı, tamamlandığı ölçekler. */
export const EGIM = { enCok: (46 * Math.PI) / 180, bas: 0.95, son: 3.4 };

const yumusak = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Ölçeğe göre eğim (radyan). `acik` kapalıysa harita hep kuşbakışıdır. */
export const egimAcisi = (olc, acik = true) => (acik ? EGIM.enCok * yumusak(Math.log(EGIM.bas), Math.log(EGIM.son), Math.log(Math.max(1e-3, olc))) : 0);

/**
 * Kamerayı kurar. cx, cy: ekranın ortasındaki harita noktası; olc: oradaki ölçek; W, Y: ekranın CSS boyu; egim: radyan.
 * `pv`: sütun sıralı 4x4 izdüşüm x görünüm matrisi (WebGL).
 */
export function kameraKur({ cx, cy, olc, W, Y, egim }) {
  const [s, c] = [Math.sin(egim), Math.cos(egim)];
  const yari = Math.tan(GORUS / 2);
  const F = Y / 2 / yari; // piksel cinsinden odak
  const D = F / olc; // kameranın bakılan noktaya uzaklığı
  const [px, py, pz] = [cx, cy + D * s, D * c];
  const [yakin, uzak] = [D * 0.12, D * 5];
  const [a, b] = [Y / W / yari, 1 / yari];
  const [m, n] = [(uzak + yakin) / (uzak - yakin), (-2 * uzak * yakin) / (uzak - yakin)];
  // Göz uzayı: x sağ, y yukarı, z ileri (derinlik). yc = -(y - py) c + (z - pz) s; zc = -(y - py) s - (z - pz) c.
  const ty = py * c - pz * s;
  const tz = py * s + pz * c;
  const pv = new Float32Array([a, 0, 0, 0, 0, -c * b, -s * m, -s, 0, s * b, -c * m, -c, -cx * a, ty * b, tz * m + n, tz]);
  return { cx, cy, olc, W, Y, egim, s, c, F, D, px, py, pz, pv };
}

/** Harita noktası (z: yükseklik, harita birimi) → [ekran x, ekran y, büyütme]; büyütme: o derinlikte piksel / birim. */
export function ekrana(k, x, y, z = 0) {
  const yc = -(y - k.py) * k.c + (z - k.pz) * k.s;
  const zc = -(y - k.py) * k.s - (z - k.pz) * k.c;
  const o = k.F / Math.max(1e-3, zc);
  return [k.W / 2 + (x - k.cx) * o, k.Y / 2 - yc * o, o];
}

/** Ekran noktasından geçen ışının z yüksekliğindeki düzlemi kestiği harita noktası. Ufkun üstünde çok uzağa sınırlanır. */
export function duzleme(k, sx, sy, z = 0) {
  const u = (sx - k.W / 2) / k.F;
  const v = (k.Y / 2 - sy) / k.F;
  // Yön: ileri (0, -s, -c) + sağ * u + yukarı (0, -c, s) * v
  const dz = Math.min(-0.05, -k.c + k.s * v);
  const t = (z - k.pz) / dz;
  return [k.cx + u * t, k.py + (-k.s - k.c * v) * t];
}

/** Işının araziyle buluştuğu nokta: yükseklik işleviyle birkaç adımda yakınsar. */
export function araziye(k, sx, sy, yukseklik) {
  let p = duzleme(k, sx, sy, 0);
  if (k.s < 1e-3) return p;
  let z = 0;
  for (let i = 0; i < 5; i++) {
    z = (z + yukseklik(p[0], p[1])) / 2;
    p = duzleme(k, sx, sy, z);
  }
  return p;
}

/**
 * Bir harita noktası ekranda verilen yerde dursun diye görünümün ortası nerede olmalı? (Sürükleme ve yakınlaştırmada
 * parmağın ya da farenin altındaki yer kaymaz.) z: o noktanın yüksekliği.
 */
export function capali(nokta, sx, sy, { olc, W, Y, egim, z = 0 }) {
  const [dx, dy] = duzleme(kameraKur({ cx: 0, cy: 0, olc, W, Y, egim }), sx, sy, z);
  return [nokta[0] - dx, nokta[1] - dy];
}

/** Ekranın gördüğü yerin harita kutusu [x0, y0, x1, y1] (düzlemde; `pay` ekran pikseli). */
export function gorunenKutu(k, pay = 0) {
  const n = [
    [-pay, -pay],
    [k.W + pay, -pay],
    [-pay, k.Y + pay],
    [k.W + pay, k.Y + pay],
  ].map(([x, y]) => duzleme(k, x, y));
  const xs = n.map((p) => p[0]);
  const ys = n.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
