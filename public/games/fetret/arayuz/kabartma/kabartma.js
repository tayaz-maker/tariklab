// FETRET kabartma haritası (WebGL2): gerçek yükseklik verisinden ışıklı arazi, canlı deniz, güçlerin boyası, sınırlar,
// araziye yatan ülke adları, şehir ve ordu maketleri. Haritanın denetimi (görünüm, seçim, klavye, ipucu, listeler)
// harita-tuval.js'tedir; bu dosya yalnız çizer ve ekran ile harita arasında yer çevirir.
//
// Akış (ciz):
//   1) Boya dokusu: bölgelerin düz boyası, su örtüsü ve sınır çizgileri görünen yerin kutusuna harita düzleminde çizilir.
//      Vektördür: her yakınlıkta keskindir. Yalnız durum ya da görünüm değişince yenilenir.
//   2) Arazi: gri ışık döşemeleri (üç yakınlık düzeyi), renk ve yükseklik; boya dokusu ışığın altına serilir.
//   3) Ülke adları, maketler (gölgeleriyle), en üstte tabelalar (yer adları, ordu kalkanları).
// Veri ve resimler: scripts/fetret-arazi-uret.py. Kamera hesabı kamera.js, ad yeri ad-yerlestir.js.
import earcut from "/vendor/earcut/earcut-3.2.3.min.mjs";
import { mevsimGecisi, mevsimGunu, mevsimTonu } from "./mevsim.js";
import { murekkep } from "./fetih.js";
import * as GL from "./golgelendirici.js";
import { araziye, capali, egimAcisi, ekrana, gorunenKutu, kameraKur, KM_BIRIM } from "./kamera.js";
import { maketleriKur } from "./maket.js";
import { resimAl } from "./resim-al.js";

const EN_COK_DOSEME = 64; // bellekte tutulan ışık döşemesi (512x512 gri, küçülmeleriyle 350 KB)
const EN_COK_ISTEK = 6; // aynı anda inen döşeme
const GECIS_MS = 220; // yeni inen döşeme bu sürede belirir
const BOYA_GECIS_MS = 480;
const FETIH_MS = 1250;
const IZGARA = 48; // arazi yaması: kenar başına dörtgen
const KENAR_YARICAP = 15; // sınırdan içeri koyulaşan boyanın genişliği (birim)
const YAZILIM = /swiftshader|llvmpipe|softpipe|software|basic render/i;

const CERCEVE = {
  // tür: [kanal, yarıçap (CSS pikseli; gölgelendiricideki kodlamayla aynı), kesik]
  secili: [0, 9, null],
  odak: [0, 9, null],
  sefer: [1, 4.5, [8, 5]],
  tehdit: [1, 4.5, null],
  intikal: [2, 4.5, [7, 5]],
  ustunde: [3, 4.5, null],
};

const hazirMi = (gl, p) => {
  if (gl.getProgramParameter(p, gl.LINK_STATUS)) return true;
  throw new Error(`gölgelendirici: ${gl.getProgramInfoLog(p) || (gl.getAttachedShaders(p) ?? []).map((s) => gl.getShaderInfoLog(s)).join("\n")}`);
};

/** "M x y l dx dy ... z" yolunu onda birlik tam sayı halkalara çözer. */
export function halkalar(yol) {
  const sonuc = [];
  const re = /([MlLz])|(-?\d*\.?\d+)/g;
  let [h, komut, bekleyen, x, y] = [null, "", null, 0, 0];
  for (let m = re.exec(yol); m; m = re.exec(yol)) {
    if (m[1]) {
      komut = m[1];
      bekleyen = null;
      if (komut === "M") sonuc.push((h = []));
      continue;
    }
    if (bekleyen === null) {
      bekleyen = Math.round(+m[2] * 10);
      continue;
    }
    const v = Math.round(+m[2] * 10);
    if (komut === "l") [x, y] = [x + bekleyen, y + v];
    else [x, y] = [bekleyen, v];
    bekleyen = null;
    if (h.length && h[h.length - 1][0] === x && h[h.length - 1][1] === y) continue;
    h.push([x, y]);
  }
  return sonuc;
}

const alan = (h) => {
  let t = 0;
  for (let i = 0, j = h.length - 1; i < h.length; j = i++) t += h[j][0] * h[i][1] - h[i][0] * h[j][1];
  return t / 2;
};
const icinde = ([px, py], h) => {
  let ic = false;
  for (let i = 0, j = h.length - 1; i < h.length; j = i++) {
    const [xi, yi, xj, yj] = [h[i][0], h[i][1], h[j][0], h[j][1]];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
};

/** Halkaları üçgenlere böler: içteki halka deliktir (çift-tek kuralı). Köşeler `kose`, üçgenler `ucgen` dizisine eklenir. */
export function ucgenle(hs, no, kose, ucgen) {
  const s = hs.filter((h) => h.length > 2).sort((a, b) => Math.abs(alan(b)) - Math.abs(alan(a)));
  const derinlik = s.map((h, i) => s.slice(0, i).filter((d) => icinde(h[0], d)).length);
  s.forEach((h, i) => {
    if (derinlik[i] % 2) return;
    const delikler = s.filter((d, j) => j > i && derinlik[j] === derinlik[i] + 1 && icinde(d[0], h));
    const duz = [];
    const bas = [];
    for (const p of h) duz.push(p[0], p[1]);
    for (const d of delikler) {
      bas.push(duz.length / 2);
      for (const p of d) duz.push(p[0], p[1]);
    }
    const taban = kose.length / 3;
    for (let k = 0; k < duz.length; k += 2) kose.push(duz[k], duz[k + 1], no);
    for (const u of earcut(duz, bas)) ucgen.push(taban + u);
  });
}

/** Resim işçisi olmayan tarayıcıda gri resmin ham dizisi (kırmızı kanal). */
function kirmizi({ w, h, v }) {
  const oku = document.createElement("canvas");
  [oku.width, oku.height] = [w, h];
  const c = oku.getContext("2d", { willReadFrequently: true });
  c.drawImage(v, 0, 0);
  const p = c.getImageData(0, 0, w, h).data;
  oku.width = oku.height = 1;
  const d = new Uint8Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = p[i * 4];
  return d;
}

/**
 * Haritayı kurar; WebGL2 yoksa, yazılımla çiziliyorsa (`zorla` değilse) ya da bir dosya inmezse söz reddedilir ve düz
 * harita kalır. `kayip`: ekran kartı bağlamı yitince bir kez çağrılır.
 */
export async function kabartmaKur({ kanvas, H, T, adres, zorla = false, kayip = () => {}, uyandir = () => {} }) {
  const yogun = (window.devicePixelRatio || 1) >= 1.75;
  const gl = kanvas.getContext("webgl2", { alpha: false, antialias: !yogun, depth: true, stencil: true, failIfMajorPerformanceCaveat: !zorla });
  if (!gl) throw new Error("WebGL2 yok");
  const bilgi = gl.getExtension("WEBGL_debug_renderer_info");
  const surucu = String(gl.getParameter(bilgi ? bilgi.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  if (YAZILIM.test(surucu) && !zorla) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    throw new Error(`yazılımla çizim: ${surucu}`);
  }
  let olu = false;
  kanvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    if (!olu) kayip();
    olu = true;
  });
  // Düz (flat) değerler bir parçanın bütün köşelerinde aynıdır: ilk köşeden okutmak Direct3D ve Metal'de ek işi kaldırır.
  const ilkKose = gl.getExtension("WEBGL_provoking_vertex");
  ilkKose?.provokingVertexWEBGL(ilkKose.FIRST_VERTEX_CONVENTION_WEBGL);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const enAniso = aniso ? Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0;

  const K = T.kabartma;
  const SAYFA = T.sayfa;
  const [GX, GY, GW, GH] = H.gorunum;
  const MASA = [1, 3, 5].map((i) => parseInt(T.masa.slice(i, i + 2), 16) / 255);
  const dogrusal = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

  // ---------------------------------------------------------------- program ve doku yardımcıları
  const kosut = gl.getExtension("KHR_parallel_shader_compile");
  const derle = (tur, kaynak) => {
    const s = gl.createShader(tur);
    gl.shaderSource(s, kaynak);
    gl.compileShader(s);
    return s;
  };
  const program = (vs, fs) => {
    const p = gl.createProgram();
    gl.attachShader(p, derle(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, derle(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    return { p, u: null };
  };
  const PR = {
    arazi: program(GL.ARAZI_VS, GL.ARAZI_FS),
    boya: program(GL.BOYA_VS, GL.BOYA_FS),
    ortu: program(GL.BOYA_VS, GL.ORTU_FS),
    cizgi: program(GL.CIZGI_VS, GL.CIZGI_FS),
    ad: program(GL.AD_VS, GL.AD_FS),
    yol: program(GL.YOL_VS, GL.YOL_FS),
    tabela: program(GL.TABELA_VS, GL.TABELA_FS),
    maket: program(GL.MAKET_VS, GL.MAKET_FS),
    leke: program(GL.LEKE_VS, GL.LEKE_FS),
  };
  /** Programı seçer; değişken yerleri ilk kullanımda okunur. */
  const kullan = (pr) => {
    if (!pr.u) {
      hazirMi(gl, pr.p);
      pr.u = {};
      for (let i = 0; i < gl.getProgramParameter(pr.p, gl.ACTIVE_UNIFORMS); i++) {
        const ad = gl.getActiveUniform(pr.p, i).name;
        pr.u[ad] = gl.getUniformLocation(pr.p, ad);
      }
    }
    gl.useProgram(pr.p);
    return pr.u;
  };
  /** kaynak: ham piksel dizisi (boyu w, h) ya da resmin kendisi (tuval, ImageBitmap). */
  const doku = ({ kaynak = null, w, h, ic, bicim, tip = gl.UNSIGNED_BYTE, kucult = false, tekrar = false, yakin = false, eg = false }) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (kaynak && !ArrayBuffer.isView(kaynak)) gl.texImage2D(gl.TEXTURE_2D, 0, ic, bicim, tip, kaynak);
    else gl.texImage2D(gl.TEXTURE_2D, 0, ic, w, h, 0, bicim, tip, kaynak);
    const s = tekrar ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, s);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, s);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, yakin ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, yakin ? gl.NEAREST : kucult ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (kucult) gl.generateMipmap(gl.TEXTURE_2D);
    if (eg && enAniso > 1) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, enAniso);
    return t;
  };
  const bagla = (yer, t, u) => {
    gl.activeTexture(gl.TEXTURE0 + yer);
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (u !== undefined) gl.uniform1i(u, yer);
  };
  const tampon = (veri, tur = gl.ARRAY_BUFFER, kip = gl.STATIC_DRAW) => {
    const b = gl.createBuffer();
    gl.bindBuffer(tur, b);
    gl.bufferData(tur, veri, kip);
    return b;
  };

  // ---------------------------------------------------------------- dosyalar
  const D0 = K.seviyeler[0];
  const dosemeAdresi = (L, i, j) => adres(`${K.klasor}/${L}/${i}-${j}.webp`);
  const genelIsler = [];
  for (let j = 0; j < D0.satir; j++) for (let i = 0; i < D0.sutun; i++) genelIsler.push(resimAl(dosemeAdresi(0, i, j), 1).then((r) => [i, j, r]));
  const [V, rRenk, rDeniz, rYuk, rKiyi, ...genel] = await Promise.all([
    fetch(adres(K.veri)).then((y) => (y.ok ? y.json() : Promise.reject(new Error(`${K.veri}: ${y.status}`)))),
    resimAl(adres(K.renk)),
    resimAl(adres(K.deniz)),
    resimAl(adres(K.yukseklik), 1),
    resimAl(adres(K.kiyi), 1),
    ...genelIsler,
  ]);
  // Programlar arka planda derlenir: hazır olmadan kullanılırsa tarayıcı ana iş parçacığını bekletir (yarım saniyeyi bulur).
  if (kosut) for (let i = 0; i < 400 && !olu && Object.values(PR).some((q) => !gl.getProgramParameter(q.p, kosut.COMPLETION_STATUS_KHR)); i++) await new Promise((tamam) => setTimeout(tamam, 16));
  if (olu) throw new Error("bağlam yitti");

  // Kurulum birkaç görevdir: tarayıcı aralarda dokunuşa ve kareye cevap verir.
  const ara = () => new Promise((tamam) => setTimeout(tamam, 0));
  const [rRenkW, rDenizW] = [rRenk.w, rDeniz.w];
  const tRenk = doku({ kaynak: rRenk.v, w: rRenk.w, h: rRenk.h, ic: gl.SRGB8_ALPHA8, bicim: gl.RGBA, kucult: true, eg: true });
  await ara();
  const tDeniz = doku({ kaynak: rDeniz.v, w: rDeniz.w, h: rDeniz.h, ic: gl.SRGB8_ALPHA8, bicim: gl.RGBA, kucult: true });
  const tKiyi = doku({ kaynak: rKiyi.v, w: rKiyi.w, h: rKiyi.h, ic: gl.R8, bicim: gl.RED, kucult: true });
  await ara();
  // Yükseklik resminin üst yarısı yükseklik, alt yarısı orman payıdır; ikisi de ana bellekte tutulur (yer hesabı, ağaçlar).
  const [yw, yh] = [rYuk.w, rYuk.h / 2];
  const yukHam = ArrayBuffer.isView(rYuk.v) ? rYuk.v : kirmizi(rYuk);
  const yukVeri = yukHam.subarray(0, yw * yh);
  const ormanVeri = yukHam.subarray(yw * yh);
  const tYuk = doku({ kaynak: yukVeri, w: yw, h: yh, ic: gl.R8, bicim: gl.RED });
  // Genel ışık: düzey 0'ın bütün döşemeleri tek dokuda.
  const tGenel = doku({ w: SAYFA[2], h: SAYFA[3], ic: gl.R8, bicim: gl.RED });
  for (const [i, j, r] of genel) {
    const [x, y] = [i * K.boy, j * K.boy];
    const [w, h] = [Math.min(K.boy, SAYFA[2] - x), Math.min(K.boy, SAYFA[3] - y)];
    if (ArrayBuffer.isView(r.v)) gl.pixelStorei(gl.UNPACK_ROW_LENGTH, r.w);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl.RED, gl.UNSIGNED_BYTE, r.v);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  if (enAniso > 1) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, enAniso);

  await ara();
  // Dalga ve pürüz dokusu: kenarları birleşen gürültü (kırmızı ve yeşil eğim, mavi değer).
  const tDalga = (() => {
    const n = 256;
    const deger = new Float32Array(n * n);
    let tohum = 1402;
    const rast = () => ((tohum = (Math.imul(tohum, 1103515245) + 12345) >>> 0) >>> 8) / 16777216;
    for (const [k, g] of [
      [8, 1],
      [16, 0.7],
      [32, 0.42],
      [64, 0.22],
    ]) {
      const kafes = Float32Array.from({ length: k * k }, rast);
      const b = n / k;
      for (let y = 0; y < n; y++) {
        const [j, fy] = [Math.floor(y / b), (y % b) / b];
        const wy = fy * fy * (3 - 2 * fy);
        for (let x = 0; x < n; x++) {
          const [i, fx] = [Math.floor(x / b), (x % b) / b];
          const wx = fx * fx * (3 - 2 * fx);
          const al = (p, q) => kafes[((q + k) % k) * k + ((p + k) % k)];
          const ust = al(i, j) + (al(i + 1, j) - al(i, j)) * wx;
          const alt = al(i, j + 1) + (al(i + 1, j + 1) - al(i, j + 1)) * wx;
          deger[y * n + x] += (ust + (alt - ust) * wy) * g;
        }
      }
    }
    const p = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = y * n + x;
        const gx = deger[y * n + ((x + 1) % n)] - deger[y * n + ((x + n - 1) % n)];
        const gy = deger[((y + 1) % n) * n + x] - deger[((y + n - 1) % n) * n + x];
        p[i * 4] = Math.max(0, Math.min(255, 128 + gx * 620));
        p[i * 4 + 1] = Math.max(0, Math.min(255, 128 + gy * 620));
        p[i * 4 + 2] = Math.max(0, Math.min(255, (deger[i] / 2.34) * 255));
        p[i * 4 + 3] = 255;
      }
    return doku({ kaynak: p, w: n, h: n, ic: gl.RGBA8, bicim: gl.RGBA, kucult: true, tekrar: true });
  })();

  /** Noktadaki yükseklik (harita birimi, abartılı); ekran hesabı ve maketler için. */
  let kat = KM_BIRIM;
  const yukseklik = (x, y) => {
    const u = Math.max(0, Math.min(yw - 1.001, ((x - SAYFA[0]) / SAYFA[2]) * yw - 0.5));
    const v = Math.max(0, Math.min(yh - 1.001, ((y - SAYFA[1]) / SAYFA[3]) * yh - 0.5));
    const [i, j] = [u | 0, v | 0];
    const [fx, fy] = [u - i, v - j];
    const k = j * yw + i;
    const r = ((yukVeri[k] * (1 - fx) + yukVeri[k + 1] * fx) * (1 - fy) + (yukVeri[k + yw] * (1 - fx) + yukVeri[k + yw + 1] * fx) * fy) / 255;
    return r * r * 4.2 * kat;
  };
  /** Noktanın orman payı (0-1). */
  const orman = (x, y) => {
    const i = Math.max(0, Math.min(yw - 1, Math.round(((x - SAYFA[0]) / SAYFA[2]) * yw)));
    const j = Math.max(0, Math.min(yh - 1, Math.round(((y - SAYFA[1]) / SAYFA[3]) * yh)));
    return ormanVeri[j * yw + i] / 255;
  };

  // ---------------------------------------------------------------- geometri
  await ara();
  const kimlikler = [...Object.keys(H.iller), ...Object.keys(H.ulkeler), ...H.adalar.map((a, i) => `ada:${i}`)];
  const no = Object.fromEntries(kimlikler.map((k, i) => [k, i]));
  const bolgeHalkalari = {};
  const dolgu = (liste) => {
    const [kose, ucgen] = [[], []];
    const aralik = [];
    for (const [n, hs] of liste) {
      const ilk = ucgen.length;
      ucgenle(hs, n, kose, ucgen);
      aralik[n] ??= [ilk, ucgen.length - ilk];
    }
    const n = kose.length / 3;
    const b = new DataView(new ArrayBuffer(n * 6));
    for (let i = 0; i < n; i++) {
      b.setInt16(i * 6, kose[i * 3], true);
      b.setInt16(i * 6 + 2, kose[i * 3 + 1], true);
      b.setUint8(i * 6 + 4, kose[i * 3 + 2]);
    }
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    tampon(b.buffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.SHORT, false, 6, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribIPointer(1, 1, gl.UNSIGNED_BYTE, 6, 4);
    tampon(n > 65535 ? new Uint32Array(ucgen) : new Uint16Array(ucgen), gl.ELEMENT_ARRAY_BUFFER);
    gl.bindVertexArray(null);
    return { v, aralik, n: ucgen.length, tip: n > 65535 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
  };
  const cizDolgu = (d) => {
    gl.bindVertexArray(d.v);
    gl.drawElements(gl.TRIANGLES, d.n, d.tip, 0);
  };
  for (const [k, v] of [...Object.entries(H.iller), ...Object.entries(H.ulkeler)]) bolgeHalkalari[k] = halkalar(v.yol);
  H.adalar.forEach((a, i) => (bolgeHalkalari[`ada:${i}`] = halkalar(a.yol)));
  const bolgeDolgu = dolgu([...kimlikler.map((k) => [no[k], bolgeHalkalari[k]]), ...Object.entries(V.dis).map(([k, y]) => [no[k], halkalar(y)])]);
  const karaHalkalari = halkalar(V.kara);
  const karaDolgu = dolgu([[0, karaHalkalari]]);
  const golHalkalari = halkalar(V.goller);
  const golDolgu = dolgu([[0, golHalkalari]]);

  await ara();
  /** Çizgi takımı: parçalar tek tamponda; her çizginin aralığı `aralik[i] = [ilk, sayı]`. */
  const kose = tampon(new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]));
  const cizgiTakimi = (cizgiler) => {
    const s = [];
    const aralik = [];
    for (const { noktalar, kapali = false, atla = null } of cizgiler) {
      const ilk = s.length / 6;
      let yay = 0;
      const n = noktalar.length;
      for (let i = 0; i < (kapali ? n : n - 1); i++) {
        const [a, b] = [noktalar[i], noktalar[(i + 1) % n]];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (!L || atla?.(a, b)) continue;
        s.push(a[0], a[1], b[0], b[1], Math.round(yay) % 65536, 0);
        yay += L;
      }
      aralik.push([ilk, s.length / 6 - ilk]);
    }
    const b = tampon(new Int16Array(s));
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, kose);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const i of [1, 2]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    return { v, b, aralik, toplam: s.length / 6 };
  };
  const cizCizgi = (t, ilk, sayi) => {
    if (!sayi) return;
    gl.bindVertexArray(t.v);
    gl.bindBuffer(gl.ARRAY_BUFFER, t.b);
    gl.vertexAttribPointer(1, 4, gl.SHORT, false, 12, ilk * 12);
    gl.vertexAttribPointer(2, 2, gl.UNSIGNED_SHORT, false, 12, ilk * 12 + 8);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sayi);
  };
  const [sx0, sy0, sx1, sy1] = [SAYFA[0] * 10, SAYFA[1] * 10, (SAYFA[0] + SAYFA[2]) * 10, (SAYFA[1] + SAYFA[3]) * 10];
  const sayfaKenari = (a, b) => (a[0] === b[0] && (a[0] <= sx0 || a[0] >= sx1)) || (a[1] === b[1] && (a[1] <= sy0 || a[1] >= sy1));
  const kiyiCizgi = cizgiTakimi([...karaHalkalari.map((noktalar) => ({ noktalar, kapali: true, atla: sayfaKenari })), ...golHalkalari.map((noktalar) => ({ noktalar, kapali: true }))]);
  const nehirCizgi = V.nehirler.map((y) => cizgiTakimi(halkalar(y).map((noktalar) => ({ noktalar }))));
  const sinirNoktalari = H.sinirlar.map((s) => halkalar(s.yol)[0]);
  const sinirCizgi = cizgiTakimi(sinirNoktalari.map((noktalar) => ({ noktalar })));
  const bolgeCizgi = cizgiTakimi(kimlikler.map((k) => ({ noktalar: [].concat(...bolgeHalkalari[k].map((h) => [...h, h[0]])), atla: null })));
  await ara();
  // Sınırın hangi yanında `a` bölgesi var? Orta parçanın solundaki nokta a'nın içindeyse +1 (soyut: ekranda y aşağı).
  const sinirYani = H.sinirlar.map((s, i) => {
    const n = sinirNoktalari[i];
    for (let d = 0; d < n.length - 1; d++) {
      const q = (Math.floor(n.length / 2) + d) % (n.length - 1);
      const [p0, p1] = [n[q], n[q + 1]];
      const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      if (L < 3) continue;
      const m = [(p0[0] + p1[0]) / 2 - ((p1[1] - p0[1]) / L) * 6, (p0[1] + p1[1]) / 2 + ((p1[0] - p0[0]) / L) * 6];
      const ic = (k) => bolgeHalkalari[k].reduce((t, h) => t !== icinde(m, h), false);
      if (ic(s.a) !== ic(s.b)) return ic(s.a) ? 1 : -1;
    }
    return 1;
  });

  // Arazi yaması: [0-1] ızgarası.
  const yama = (() => {
    const [k, u] = [[], []];
    for (let j = 0; j <= IZGARA; j++) for (let i = 0; i <= IZGARA; i++) k.push(i / IZGARA, j / IZGARA);
    const n = IZGARA + 1;
    for (let j = 0; j < IZGARA; j++) for (let i = 0; i < IZGARA; i++) u.push(j * n + i, (j + 1) * n + i, j * n + i + 1, j * n + i + 1, (j + 1) * n + i, (j + 1) * n + i + 1);
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    tampon(new Float32Array(k));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    tampon(new Uint16Array(u), gl.ELEMENT_ARRAY_BUFFER);
    gl.bindVertexArray(null);
    return { v, n: u.length };
  })();

  if (olu) throw new Error("bağlam yitti");

  // ---------------------------------------------------------------- hedef dokular
  const hedefKur = ({ ornek = 0 } = {}) => ({ w: 0, h: 0, t: null, f: gl.createFramebuffer(), ornek, rf: ornek ? gl.createFramebuffer() : null, r: null });
  const hedefBoyu = (d, w, h, ic = gl.RGBA8, bicim = gl.RGBA) => {
    if (d.w === w && d.h === h) return;
    [d.w, d.h] = [w, h];
    if (d.t) gl.deleteTexture(d.t);
    d.t = doku({ w, h, ic, bicim });
    gl.bindFramebuffer(gl.FRAMEBUFFER, d.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, d.t, 0);
    if (d.ornek) {
      if (d.r) gl.deleteRenderbuffer(d.r);
      d.r = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, d.r);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, d.ornek, ic, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, d.rf);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, d.r);
    }
  };
  const hedefAc = (d, r, g, b, a) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, d.ornek ? d.rf : d.f);
    gl.viewport(0, 0, d.w, d.h);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.colorMask(true, true, true, true);
    gl.clearColor(r, g, b, a);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
  const hedefKapat = (d) => {
    if (!d.ornek) return;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, d.rf);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, d.f);
    gl.blitFramebuffer(0, 0, d.w, d.h, 0, 0, d.w, d.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  };
  const ornek = yogun ? 0 : Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
  const boyaHedef = hedefKur({ ornek });
  const cizgiHedef = hedefKur({ ornek });
  const cerceveHedef = hedefKur();
  const tBos = doku({ kaynak: new Uint8Array(4), w: 1, h: 1, ic: gl.RGBA8, bicim: gl.RGBA });
  const kenarHedef = hedefKur();
  hedefBoyu(kenarHedef, SAYFA[2] / 2, SAYFA[3] / 2, gl.R8, gl.RED);
  // Boya paleti her yenilenişte sıradaki dokuya yazılır. Ekran kartının o an okuduğu dokuya yazmak, önceki karelerin
  // bitmesini bekletir (Safari'de boya geçişi boyunca her kare).
  const palet = new Uint8Array(256 * 2 * 4);
  const paletler = Array.from({ length: 4 }, () => doku({ kaynak: palet, w: 256, h: 2, ic: gl.RGBA8, bicim: gl.RGBA, yakin: true }));
  let tPalet = paletler[0];

  // ---------------------------------------------------------------- durum
  let [W, Y, dpr] = [1, 1, 1];
  const ayar = { egim: true, su: true, mevsim: true, maket: true, gecis: true };
  let M = { boyalar: {}, sinirlar: [], cerceveler: [], dogal: 0 };
  let boyaKirli = true; // boya dokusu yeniden çizilmeli
  let kenarKirli = true;
  let cerceveKirli = true;
  let bolge = null; // boya dokusunun örttüğü harita kutusu ve yoğunluğu
  let kam = null;
  let kar = 0, ton = 0;
  const mevsim = mevsimGecisi();
  let adListesi = [];
  let tabelaListesi = [];
  let maketListesi = [];
  let kirli = true;
  const KARE = { cizim: 0, boya: 0 };

  const fetihler = new Map();
  const sonFetih = new Map(); // il → son fetih boyası: pencere kapanınca harita oraya kayar, boya görünür yerde yeniden yayılır
  const cepheVer = (u, f, yon = 1) => gl.uniform4f(u.uFetih, f.cx, f.cy, f.yaricap, yon);
  const cepheSil = (u) => gl.uniform4f(u.uFetih, 0, 0, 0, 0);
  function fetihAdimi(t) {
    if (!fetihler.size) return;
    boyaKirli = true;
    for (const [id, f] of fetihler) {
      const pay = Math.max(0, (t - f.bas) / FETIH_MS);
      if (!ayar.gecis || pay >= 1) fetihler.delete(id);
      else f.yaricap = f.r * pay * (1.35 - 0.35 * pay);
    }
  }

  let gecis = null; // süren boya geçişi: { bas, son, t0 }
  function paletYukle() {
    paletler.push((tPalet = paletler.shift()));
    gl.bindTexture(gl.TEXTURE_2D, tPalet);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 2, gl.RGBA, gl.UNSIGNED_BYTE, palet);
    boyaKirli = kirli = true;
  }
  /** Boya geçişinin bir adımı: renk ve güç yumuşar, desen yarı yolda değişir. */
  function paletAdimi(t) {
    if (!gecis) return;
    const u = !ayar.gecis ? 1 : Math.min(1, Math.max(0, (t - gecis.t0) / BOYA_GECIS_MS));
    const e = u * u * (3 - 2 * u);
    const { bas, son } = gecis;
    for (let i = 0; i < 1024; i += 4) {
      const [a0, a1] = [bas[i + 3], son[i + 3]];
      for (let k = 0; k < 3; k++) palet[i + k] = !a0 ? son[i + k] : !a1 ? bas[i + k] : bas[i + k] + (son[i + k] - bas[i + k]) * e;
      palet[i + 3] = a0 + (a1 - a0) * e;
    }
    palet.set((u < 0.5 ? bas : son).subarray(1024), 1024);
    if (u >= 1) gecis = null;
    paletYukle();
  }

  /** Güçlerin boyası ve sınırlar. boyalar: { bölge: { r: [r,g,b], g: 0-1, desen?: 1|2, r2?: [r,g,b] } };
   *  sinirlar: H.sinirlar ile aynı sırada { tur: "ic"|"iddia"|"devlet", yaklasik, altin: 0|1|-1 }; cerceveler: [{ bolge, tur }]. */
  function siyasi(m) {
    const oncekiKenar = JSON.stringify(M.sinirlar.map((s) => s.tur));
    const ilk = !Object.keys(M.boyalar).length;
    if (m.mod !== "siyasi" || M.mod !== "siyasi" || !ayar.gecis) fetihler.clear();
    else for (const [id, gelis] of Object.entries(m.fetih)) {
      const eski = M.boyalar[id] ?? { r: [0, 0, 0], g: 0 };
      const f = { ...murekkep(gelis, id, H.sinirlar, sinirNoktalari, bolgeHalkalari[id]), bas: performance.now(), eski, sinirlar: M.sinirlar };
      fetihler.set(id, f);
      sonFetih.set(id, f);
    }
    M = m;
    const yeni = new Uint8Array(palet.length);
    for (const [k, b] of Object.entries(m.boyalar)) {
      const i = no[k] * 4;
      yeni.set([b.r[0], b.r[1], b.r[2], Math.round(b.g * 255)], i);
      if (b.desen) yeni.set([b.r2[0], b.r2[1], b.r2[2], b.desen], 256 * 4 + i);
    }
    // Captures use a spatial reveal. Never fade their target colour as well.
    if (fetihler.size) {
      for (const id of fetihler.keys()) {
        for (const i of [no[id] * 4, 1024 + no[id] * 4]) {
          palet.set(yeni.subarray(i, i + 4), i);
          gecis?.bas.set(yeni.subarray(i, i + 4), i);
        }
      }
      paletYukle();
    }
    const son = gecis?.son ?? palet;
    if (ilk || !ayar.gecis) {
      gecis = null;
      palet.set(yeni);
      paletYukle();
    } else if (yeni.some((x, i) => x !== son[i])) gecis = { bas: palet.slice(), son: yeni, t0: performance.now() };
    if (JSON.stringify(m.sinirlar.map((s) => s.tur)) !== oncekiKenar) kenarKirli = true;
    boyaKirli = kirli = true;
  }

  /** Yalnız çerçeveler değişti (seçim, farenin altı): boya yeniden çizilmez. */
  function cerceveler(l) {
    M.cerceveler = l;
    cerceveKirli = kirli = true;
  }

  const cizgiAyari = (u, { kanal, kalin, kayma = 0, kesik = null, yumusak = 0 }) => {
    gl.uniform4fv(u.uKanal, kanal);
    gl.uniform1f(u.uKalin, kalin);
    gl.uniform1f(u.uKayma, kayma);
    gl.uniform2f(u.uKesik, kesik?.[0] ?? 0, kesik?.[1] ?? 0);
    gl.uniform1f(u.uYumusak, yumusak);
  };

  /** Sınır yakınlığı: devlet sınırlarının çevresinde sönen değer (boya sınırda koyulaşır). Bütün sayfa, seyrek doku. */
  function kenarCiz() {
    kenarKirli = false;
    hedefAc(kenarHedef, 0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    const u = kullan(PR.cizgi);
    gl.uniform4f(u.uBolge, SAYFA[0], SAYFA[1], SAYFA[2], SAYFA[3]);
    gl.uniform1f(u.uOlc, 0.5);
    cizgiAyari(u, { kanal: [1, 0, 0, 0], kalin: KENAR_YARICAP * 0.5, yumusak: 1 });
    M.sinirlar.forEach((s, i) => s.tur !== "ic" && cizCizgi(sinirCizgi, ...sinirCizgi.aralik[i]));
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
  }

  /** Boya dokusunu görünen yere göre yeniler. Dönen: çizildi mi. */
  function boyaCiz(durgun) {
    const g = gorunenKutu(kam);
    const kes_ = [Math.max(SAYFA[0], g[0]), Math.max(SAYFA[1], g[1]), Math.min(SAYFA[0] + SAYFA[2], g[2]), Math.min(SAYFA[1] + SAYFA[3], g[3])];
    const istenen = kam.olc * dpr * (1 + 0.35 * kam.s);
    if (!boyaKirli && bolge) {
      const ortuyor = kes_[0] >= bolge.x - 0.01 && kes_[1] >= bolge.y - 0.01 && kes_[2] <= bolge.x + bolge.w + 0.01 && kes_[3] <= bolge.y + bolge.h + 0.01;
      const oran = istenen / bolge.istenen;
      if (ortuyor && (durgun ? oran > 0.99 && oran < 1.01 : oran > 0.8 && oran < 1.25)) return false;
    }
    const pay = durgun ? 0.08 : 0.16;
    const [gw, gh] = [kes_[2] - kes_[0], kes_[3] - kes_[1]];
    if (gw <= 0 || gh <= 0) return false;
    const x = Math.max(SAYFA[0], kes_[0] - gw * pay);
    const y = Math.max(SAYFA[1], kes_[1] - gh * pay);
    const w = Math.min(SAYFA[0] + SAYFA[2], kes_[2] + gw * pay) - x;
    const h = Math.min(SAYFA[1] + SAYFA[3], kes_[3] + gh * pay) - y;
    const enCok = yogun ? 2.4e6 : 2.6e6;
    const yog = Math.min(istenen, Math.sqrt(enCok / (w * h)), 4090 / Math.max(w, h));
    // Doku boyu 128'in katlarına yuvarlanır ve küçülmez: kaydırırken ve yakınlaşırken bellek yeniden ayrılmaz.
    const boyut = (n, eski) => Math.min(4096, Math.max(eski, Math.ceil(n / 128) * 128));
    let [pw, ph] = [boyut(w * yog, boyaHedef.w), boyut(h * yog, boyaHedef.h)];
    if (pw * ph > enCok * 1.35) [pw, ph] = [boyut(w * yog, 0), boyut(h * yog, 0)];
    bolge = { x, y, w: pw / yog, h: ph / yog, yog, istenen };
    boyaKirli = false;
    KARE.boya++;
    const kutuVer = (u) => gl.uniform4f(u.uBolge, bolge.x, bolge.y, bolge.w, bolge.h);
    const px = yog / kam.olc; // CSS pikseli başına doku pikseli

    hedefBoyu(boyaHedef, pw, ph);
    hedefAc(boyaHedef, 0, 0, 0, 0);
    let u = kullan(PR.boya);
    kutuVer(u);
    gl.uniform1f(u.uOlc, kam.olc);
    bagla(0, tPalet, u.uPalet);
    cizDolgu(bolgeDolgu);
    for (const [id, f] of fetihler) {
      const { r, g, r2 = [0, 0, 0], desen = 0 } = f.eski;
      gl.uniform4f(u.uEskiRenk, r[0] / 255, r[1] / 255, r[2] / 255, g);
      gl.uniform4f(u.uEskiDesen, r2[0] / 255, r2[1] / 255, r2[2] / 255, desen / 255);
      cepheVer(u, f);
      const [ilk, sayi] = bolgeDolgu.aralik[no[id]];
      gl.drawElements(gl.TRIANGLES, sayi, bolgeDolgu.tip, ilk * (bolgeDolgu.tip === gl.UNSIGNED_INT ? 4 : 2));
    }
    if (fetihler.size) cepheSil(u);
    hedefKapat(boyaHedef);

    hedefBoyu(cizgiHedef, pw, ph);
    hedefAc(cizgiHedef, 1, 0, 0, 0);
    u = kullan(PR.ortu);
    kutuVer(u);
    gl.colorMask(true, false, false, false);
    gl.uniform1f(u.uDeger, 0);
    cizDolgu(karaDolgu);
    gl.uniform1f(u.uDeger, 0.92);
    cizDolgu(golDolgu);
    gl.colorMask(true, true, true, true);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    u = kullan(PR.cizgi);
    kutuVer(u);
    gl.uniform1f(u.uOlc, yog);
    // Nehirler: uzakta yalnız büyükler; yaklaştıkça kollar.
    const o = kam.olc;
    const enKucuk = o < 0.7 ? 3 : o < 1.15 ? 2 : o < 2.1 ? 1 : 0;
    nehirCizgi.forEach((t, k) => {
      if (k < enKucuk) return;
      const kalin = Math.max(0.42, (0.1 + 0.085 * k) * o) * 0.5 + 0.12 * (k - enKucuk);
      cizgiAyari(u, { kanal: [Math.min(0.85, 0.42 + 0.11 * (k - enKucuk) + 0.05 * k), 0, 0, 0], kalin: Math.max(0.5, kalin * px) });
      cizCizgi(t, 0, t.toplam);
    });
    // Kıyı: ince mürekkep; iç sınırlar, iddialı sınırlar, devlet sınırları.
    const uzak = o < 0.9;
    const kal = (n) => Math.max(0.5, n * px);
    cizgiAyari(u, { kanal: [0, uzak ? 0.5 : 0.62, 0, 0], kalin: kal(uzak ? 0.42 : 0.6) });
    cizCizgi(kiyiCizgi, 0, kiyiCizgi.toplam);
    const sinirCiz = (s, i) => {
      if (s.tur === "ic") cizgiAyari(u, { kanal: [0, 0, 0, uzak ? 0.55 : 0.9], kalin: kal(uzak ? 0.45 : 0.62) });
      else {
        const iddia = s.tur === "iddia";
        cizgiAyari(u, { kanal: [0, iddia ? 0.86 : 1, 0, 0], kalin: kal(iddia ? 0.8 : uzak ? 1.0 : 1.35), kesik: iddia ? [6 * px, 4 * px] : s.yaklasik ? [11 * px, 3.2 * px] : null });
      }
      cizCizgi(sinirCizgi, ...sinirCizgi.aralik[i]);
      if (s.altin) {
        const yan = s.altin * sinirYani[i];
        cizgiAyari(u, { kanal: [0, 0, 1, 0], kalin: kal(uzak ? 0.75 : 0.95), kayma: yan * kal(uzak ? 1.9 : 2.5) });
        cizCizgi(sinirCizgi, ...sinirCizgi.aralik[i]);
      }
    };
    M.sinirlar.forEach((s, i) => {
      const { a, b } = H.sinirlar[i];
      const f = fetihler.get(a) ?? fetihler.get(b);
      if (!f) return sinirCiz(s, i);
      cepheVer(u, f, -1);
      sinirCiz(f.sinirlar[i], i);
      cepheVer(u, f);
      sinirCiz(s, i);
      cepheSil(u);
    });
    // Konuk ağırlayan saray: noktalı yaldız çizgi.
    for (const b of M.konuklar ?? []) {
      cizgiAyari(u, { kanal: [0, 0, 0.92, 0], kalin: kal(0.85), kesik: [2.2 * px, 3.4 * px] });
      cizCizgi(bolgeCizgi, ...bolgeCizgi.aralik[no[b]]);
    }
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
    hedefKapat(cizgiHedef);
    cerceveKirli = true;
    return true;
  }
  /** Seçim, hedef ve tehdit çerçeveleri: kanal başına uzaklık kodlu çizgiler; rengini arazi gölgelendiricisi verir. */
  function cerceveCiz() {
    cerceveKirli = false;
    if (!M.cerceveler.length) return;
    hedefBoyu(cerceveHedef, boyaHedef.w, boyaHedef.h);
    hedefAc(cerceveHedef, 0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    const u = kullan(PR.cizgi);
    gl.uniform4f(u.uBolge, bolge.x, bolge.y, bolge.w, bolge.h);
    gl.uniform1f(u.uOlc, bolge.yog);
    const px = bolge.yog / kam.olc;
    for (const { bolge: b, tur } of M.cerceveler) {
      const [k, r, kesik] = CERCEVE[tur];
      cizgiAyari(u, { kanal: [0, 1, 2, 3].map((i) => (i === k ? 1 : 0)), kalin: r * px, kesik: kesik?.map((x) => x * px) ?? null, yumusak: 1 });
      cizCizgi(bolgeCizgi, ...bolgeCizgi.aralik[no[b]]);
    }
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
  }

  // ---------------------------------------------------------------- ışık döşemeleri
  const dosemeler = new Map(); // "L/i-j" → { t, L, i, j, dogum, son, istek }
  let inen = 0;
  const yuklenecek = []; // inmiş, ekran kartına yazılmayı bekleyen döşemeler: [d, resim]
  const dosemeKutusu = (L, i, j) => {
    const B = K.boy / K.seviyeler[L].olc;
    return [SAYFA[0] + i * B, SAYFA[1] + j * B, B, B];
  };
  function dosemeIste(L, i, j, t) {
    const a = `${L}/${i}-${j}`;
    let d = dosemeler.get(a);
    if (!d) {
      if (inen >= EN_COK_ISTEK) return null;
      d = { t: null, L, i, j, dogum: 0, son: t };
      dosemeler.set(a, d);
      inen++;
      resimAl(dosemeAdresi(L, i, j), 1)
        .then((r) => yuklenecek.push([d, r]))
        .catch(() => {
          d.bozuk = true;
          inen--;
        })
        .finally(() => {
          kirli = true;
          uyandir();
        });
    }
    d.son = t;
    return d;
  }
  // Keep input responsive with one upload per moving frame. Once stationary,
  // drain ready tiles in pairs to avoid redrawing the entire map for every tile.
  function dosemeYukle(t) {
    const sira = yuklenecek.shift();
    if (!sira) return;
    const [d, r] = sira;
    inen--;
    d.t = doku({ kaynak: r.v, w: r.w, h: r.h, ic: gl.R8, bicim: gl.RED, kucult: true, eg: true });
    d.dogum = t;
    r.v.close?.();
  }
  function dosemeleriAyikla() {
    if (dosemeler.size <= EN_COK_DOSEME) return;
    const l = [...dosemeler.entries()].filter(([, d]) => d.t).sort((a, b) => a[1].son - b[1].son);
    for (const [a, d] of l.slice(0, dosemeler.size - EN_COK_DOSEME)) {
      gl.deleteTexture(d.t);
      dosemeler.delete(a);
    }
  }
  let eksik = 0;
  /** Görünen yamalar: [{ kare, doku, dokuKare, gecis }]. */
  function yamalar(t) {
    const s = kam.olc * dpr * (1 + 0.25 * kam.s);
    const son = K.seviyeler.length - 1;
    let L = K.seviyeler.findIndex((d) => s <= d.olc * 1.15);
    if (L < 0) L = son;
    const g = gorunenKutu(kam, 24);
    const sv = K.seviyeler[L];
    const B = K.boy / sv.olc;
    const [i0, i1] = [Math.max(0, Math.floor((g[0] - SAYFA[0]) / B)), Math.min(sv.sutun - 1, Math.floor((g[2] - SAYFA[0]) / B))];
    const [j0, j1] = [Math.max(0, Math.floor((g[1] - SAYFA[1]) / B)), Math.min(sv.satir - 1, Math.floor((g[3] - SAYFA[1]) / B))];
    const l = [];
    eksik = 0;
    const istek = [];
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const y = { kare: dosemeKutusu(L, i, j), doku: tGenel, dokuKare: SAYFA, gecis: 0 };
        for (let l2 = L; l2 > 0; l2--) {
          const f = 2 ** (L - l2);
          const [a, b] = [Math.floor(i / f), Math.floor(j / f)];
          const d = dosemeler.get(`${l2}/${a}-${b}`);
          if (l2 === L && !d) istek.push([i, j]);
          if (l2 === L && !d?.t && !d?.bozuk) eksik++;
          if (!d?.t) continue;
          d.son = t;
          Object.assign(y, { doku: d.t, dokuKare: dosemeKutusu(l2, a, b), gecis: ayar.gecis && l2 === L ? Math.min(1, Math.max(0.01, (t - d.dogum) / GECIS_MS)) : 1 }); // ilk karede de sürüyor sayılır (0: döşeme yok)
          break;
        }
        l.push(y);
      }
    const [ci, cj] = [(i0 + i1) / 2, (j0 + j1) / 2];
    istek.sort((a, b) => (a[0] - ci) ** 2 + (a[1] - cj) ** 2 - (b[0] - ci) ** 2 - (b[1] - cj) ** 2);
    for (const [i, j] of istek) if (!dosemeIste(L, i, j, t)) break;
    return l;
  }

  // ---------------------------------------------------------------- ülke adları (araziye yatan şerit)
  const adDokulari = new Map();
  const adTuvali = document.createElement("canvas");
  const adC = adTuvali.getContext("2d");
  const adAnahtari = (metin, ek, yazi) => `${metin}|${Math.round(ek * 50)}|${yazi}`;
  /** Adın dokusu: kırmızı harf, yeşil hale. Dönen: { t, oran (doku eni / boyu), em (dokuda 1 em'in payı) }. */
  function adDokusu(metin, ek, yazi) {
    const a = adAnahtari(metin, ek, yazi);
    let d = adDokulari.get(a);
    if (d) {
      d.son = performance.now();
      return d;
    }
    const em = 92;
    adC.font = yazi.replace("{b}", `${em}px`);
    const harfler = [...metin];
    const gen = harfler.map((h) => adC.measureText(h).width);
    // Harf çiftlerinin arası (kerning) toplam genişlikten bulunur.
    const cift = harfler.map((h, i) => (i ? adC.measureText(harfler[i - 1] + h).width - gen[i - 1] - gen[i] : 0));
    const ekPx = ek * em;
    const toplam = gen.reduce((t, w, i) => t + w + cift[i], 0) + ekPx * (harfler.length - 1);
    const pay = em * 0.42;
    const [w, h] = [Math.min(4096, Math.ceil(toplam + 2 * pay)), Math.ceil(em * 1.62)];
    [adTuvali.width, adTuvali.height] = [w, h];
    adC.fillStyle = "#000";
    adC.fillRect(0, 0, w, h);
    adC.font = yazi.replace("{b}", `${em}px`);
    adC.textBaseline = "alphabetic";
    adC.lineJoin = "round";
    adC.globalCompositeOperation = "lighter";
    const taban = h * 0.5 + em * 0.33;
    const gez = (ciz) => {
      let x = pay;
      harfler.forEach((c, i) => {
        x += cift[i];
        ciz(c, x);
        x += gen[i] + ekPx;
      });
    };
    for (const [kalin, guc] of [
      [0.34, 26],
      [0.22, 44],
      [0.12, 80],
      [0.06, 105],
    ]) {
      adC.lineWidth = em * kalin;
      adC.strokeStyle = `rgb(0,${guc},0)`;
      gez((c, x) => adC.strokeText(c, x, taban));
    }
    adC.fillStyle = "#f00";
    gez((c, x) => adC.fillText(c, x, taban));
    adC.globalCompositeOperation = "source-over";
    d = { t: doku({ kaynak: adTuvali, ic: gl.RG8, bicim: gl.RG, kucult: true, eg: true }), boyEm: h / em, enEm: w / em, metinEm: toplam / em, son: performance.now() };
    if (adDokulari.size > 60) {
      // Ekrandaki adların dokusu silinmez; çoktandır yazılmayan gider.
      const ekranda = new Set(adListesi.map((x) => x.d));
      const [ilk, eski] = [...adDokulari.entries()].filter(([, x]) => !ekranda.has(x)).sort((p, q) => p[1].son - q[1].son)[0] ?? [];
      if (eski) gl.deleteTexture(eski.t);
      adDokulari.delete(ilk);
    }
    adDokulari.set(a, d);
    return d;
  }
  /** Adın 1 em boydaki doğal genişliği (em): yer arama bununla yapılır. */
  function adOrani(metin, yazi) {
    adC.font = yazi.replace("{b}", "100px");
    return adC.measureText(metin).width / 100;
  }
  const DILIM = 32;
  /**
   * adlar: [{ metin, yazi, boy (em, birim), ek (em), noktalar: [[x, y]...], renk [r,g,b,a], hale [r,g,b,a], enAz?, enCok?,
   * gor? }]. `gor.alfa` çağıranın elindedir (arayüz kutusunun altında kalan ad silinir) ve her karede okunur.
   */
  function adlar(l) {
    const eski = new Map(adListesi.map((a) => [a.noktalar, a]));
    adListesi = l.map((a) => {
      const d = adDokusu(a.metin, a.ek, a.yazi);
      // Yeri değişmeyen adın şeridi yeniden kurulmaz (bir il el değiştirince yalnız iki ad yer değiştirir).
      const e = eski.get(a.noktalar);
      if (e && e.d === d && e.boy === a.boy) {
        eski.delete(a.noktalar);
        return { ...a, d, v: e.v, b: e.b };
      }
      // Şerit: yazının orta çizgisi boyunca; doku yazıdan biraz geniştir, uçlar teğet doğrultusunda uzar.
      const p = a.noktalar;
      const boy = [0];
      for (let i = 1; i < p.length; i++) boy.push(boy[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
      const L = boy[boy.length - 1];
      const al = (s) => {
        let i = 1;
        while (i < p.length - 1 && boy[i] < s) i++;
        const o = (s - boy[i - 1]) / (boy[i] - boy[i - 1] || 1);
        const [ax, ay] = p[i - 1];
        const [bx, by] = p[i];
        const u = Math.hypot(bx - ax, by - ay) || 1;
        return [ax + (bx - ax) * o, ay + (by - ay) * o, (bx - ax) / u, (by - ay) / u];
      };
      const v = new Float32Array((DILIM + 1) * 8);
      const [en, yari] = [d.enEm * a.boy, (d.boyEm * a.boy) / 2];
      for (let i = 0; i <= DILIM; i++) {
        const s = L / 2 - en / 2 + (en * i) / DILIM;
        const [x, y, tx, ty] = al(s);
        // Teğet yumuşatılır: harfler kırık çizgide dönmesin.
        const [, , t0x, t0y] = al(s - a.boy * 0.4);
        const [, , t1x, t1y] = al(s + a.boy * 0.4);
        const [nx, ny] = [-(ty * 2 + t0y + t1y) / 4, (tx * 2 + t0x + t1x) / 4];
        v.set([x - nx * yari, y - ny * yari, i / DILIM, 0, x + nx * yari, y + ny * yari, i / DILIM, 1], i * 8);
      }
      const va = gl.createVertexArray();
      gl.bindVertexArray(va);
      const b = tampon(v);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      return { ...a, d, v: va, b };
    });
    for (const a of eski.values()) {
      gl.deleteVertexArray(a.v);
      gl.deleteBuffer(a.b);
    }
    kirli = true;
  }
  const adSaydamligi = (a) => {
    const px = a.boy * kam.olc;
    const gir = Math.min(1, Math.max(0, (px - (a.enAz ?? 7.5)) / 2.5));
    const [c0, c1] = a.enCok ?? [90, 170];
    const cik = 1 - Math.min(1, Math.max(0, (px - c0) / (c1 - c0)));
    return gir * cik * (a.alfa ?? 1) * (a.gor?.alfa ?? 1);
  };
  function adlariCiz() {
    const u = kullan(PR.ad);
    gl.uniformMatrix4fv(u.uPV, false, kam.pv);
    bagla(0, tYuk, u.uYuk);
    gl.uniform4fv(u.uSayfa, SAYFA);
    gl.uniform1f(u.uKat, kat);
    for (const a of adListesi) {
      const f = adSaydamligi(a);
      a.gorunen = f;
      if (f <= 0.01) continue;
      bagla(1, a.d.t, u.uYazi);
      gl.uniform4f(u.uRenkli, a.renk[0], a.renk[1], a.renk[2], a.renk[3] * f);
      gl.uniform4f(u.uHale, a.hale[0], a.hale[1], a.hale[2], a.hale[3] * f);
      gl.bindVertexArray(a.v);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, (DILIM + 1) * 2);
    }
  }

  // ---------------------------------------------------------------- yürüyüş yolları
  let yolListesi = [];
  const yolTampon = (() => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    const b = tampon(new Float32Array(6), gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
    for (const [i, n, k] of [
      [0, 4, 0],
      [1, 2, 16],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, 24, k);
    }
    gl.bindVertexArray(null);
    return { v, b };
  })();
  /** yollar: [{ noktalar: [[x, y]...], renk: [r, g, b] (0-1), f: geçilen pay, buyuk }]; en ekranda sabittir. */
  function yollariCiz(t) {
    if (!yolListesi.length) return;
    const u = kullan(PR.yol);
    gl.uniformMatrix4fv(u.uPV, false, kam.pv);
    bagla(0, tYuk, u.uYuk);
    gl.uniform4fv(u.uSayfa, SAYFA);
    gl.uniform1f(u.uKat, kat);
    gl.uniform1f(u.uZaman, ayar.su ? (t / 1000) % 1300 : 0);
    gl.bindVertexArray(yolTampon.v);
    for (const y of yolListesi) {
      const p = y.noktalar;
      const boy = [0];
      for (let i = 1; i < p.length; i++) boy.push(boy[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
      const L = boy[boy.length - 1];
      const o = kam.olc;
      const k = Math.min(1.5, Math.max(0.75, o / 1.6)) * (y.buyuk ? 1.15 : 0.85);
      const [govde, bas, basBoy] = [3.6 * k, 9.5 * k, Math.min(17 * k, L * o * 0.45)];
      const al = (s) => {
        let i = 1;
        while (i < p.length - 1 && boy[i] < s) i++;
        const q = (s - boy[i - 1]) / (boy[i] - boy[i - 1] || 1);
        const [[ax, ay], [bx, by]] = [p[i - 1], p[i]];
        const d = Math.hypot(bx - ax, by - ay) || 1;
        return [ax + (bx - ax) * q, ay + (by - ay) * q, (bx - ax) / d, (by - ay) / d];
      };
      const govdeSonu = L - basBoy / o;
      const adimlar = Array.from({ length: 41 }, (_, i) => [(govdeSonu * i) / 40, govde]);
      adimlar.push([govdeSonu, bas], [L, 0.01]);
      const v = new Float32Array(adimlar.length * 12);
      adimlar.forEach(([s, en], i) => {
        const [x, y0, tx, ty] = al(s);
        const g = s <= L * (y.f ?? 0) ? 1 : 0;
        for (const [q, yan] of [
          [0, -1],
          [1, 1],
        ])
          v.set([x - ((ty * en) / o) * yan, y0 + ((tx * en) / o) * yan, yan, s * o, en, g], i * 12 + q * 6);
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, yolTampon.b);
      gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
      gl.uniform3f(u.uRenkli, y.renk[0], y.renk[1], y.renk[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, adimlar.length * 2);
    }
  }

  // ---------------------------------------------------------------- tabelalar: her yazı ve işaret kendi küçük dokusunda
  // Ortak bir atlas yoktur: ekran kartının o an okuduğu dokuya yeni resim yazmak, önceki karelerin bitmesini bekletir
  // (telefonda her yeni yazıda kare kaçıyordu). Her resim bir kez, yeni dokusuna yazılır ve bir daha değişmez.
  const EN_COK_RESIM_PIKSEL = 4.2e6; // bellekteki resimlerin toplamı (~16 MB); aşılınca en eski kullanılanlar silinir
  const resimler = new Map(); // anahtar → { t, w, h (aygıt pikseli), son (son çizildiği kare) }
  let resimPiksel = 0;
  const cizimTuvali = document.createElement("canvas");
  // Resim hemen geri okunup ekran kartına yazılır: ekran kartında çizdirilirse her okuma kareyi bekletir.
  const cizimC = cizimTuvali.getContext("2d", { willReadFrequently: true });
  const resimAnahtari = (anahtar) => `${anahtar}@${dpr}`;
  const resimSil = (a, r) => {
    gl.deleteTexture(r.t);
    resimPiksel -= r.w * r.h;
    resimler.delete(a);
  };
  /** İşaretin hazır resmi; yoksa null. Bu karede kullanıldığı işaretlenir. */
  function resimBul(anahtar) {
    const r = resimler.get(resimAnahtari(anahtar));
    if (r) r.son = KARE.cizim;
    return r ?? null;
  }
  /** İşaretin resmi yoksa çizilip kendi dokusuna yazılır. w, h: CSS pikseli; ciz(c): sol üst köşe (0, 0). */
  function resimYeri(anahtar, w, h, ciz) {
    const hazir = resimBul(anahtar);
    if (hazir) return hazir;
    const [pw, ph] = [Math.ceil(w * dpr), Math.ceil(h * dpr)];
    if (resimPiksel + pw * ph > EN_COK_RESIM_PIKSEL) {
      // Son karelerde çizilenler kalır; yer dörtte bir oranında açılır ki her yeni resimde yeniden aranmasın.
      for (const [a, r] of [...resimler].sort((p, q) => p[1].son - q[1].son)) {
        if (resimPiksel < EN_COK_RESIM_PIKSEL * 0.75 || r.son >= KARE.cizim - 2) break;
        resimSil(a, r);
      }
    }
    if (cizimTuvali.width < pw || cizimTuvali.height < ph) [cizimTuvali.width, cizimTuvali.height] = [Math.max(cizimTuvali.width, pw), Math.max(cizimTuvali.height, ph)];
    cizimC.setTransform(1, 0, 0, 1, 0, 0);
    cizimC.clearRect(0, 0, pw + 1, ph + 1);
    cizimC.setTransform(dpr, 0, 0, dpr, 0, 0);
    cizimC.save();
    ciz(cizimC);
    cizimC.restore();
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cizimC.getImageData(0, 0, pw, ph));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    for (const [ad, deger] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, ad, deger);
    const r = { t, w: pw, h: ph, son: KARE.cizim };
    resimPiksel += pw * ph;
    resimler.set(resimAnahtari(anahtar), r);
    return r;
  }
  const tabela = (() => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    tampon(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    return v;
  })();
  /** tabelalar: [{ x, y, dx, dy, alfa, z?, resim: resimYeri çıktısı }], çizim sırasıyla. */
  function tabelalariCiz() {
    if (!tabelaListesi.length) return;
    const u = kullan(PR.tabela);
    gl.uniformMatrix4fv(u.uPV, false, kam.pv);
    gl.uniform3f(u.uEkran, W, Y, dpr);
    bagla(0, tYuk, u.uYuk);
    gl.uniform4fv(u.uSayfa, SAYFA);
    gl.uniform1f(u.uKat, kat);
    gl.uniform1i(u.uResim, 1);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindVertexArray(tabela);
    for (const { x, y, dx, dy, alfa, z = 0, resim: r } of tabelaListesi) {
      if (alfa <= 0.004) continue;
      gl.bindTexture(gl.TEXTURE_2D, r.t);
      gl.uniform4f(u.uYer, x, y, dx, dy);
      gl.uniform4f(u.uBoy, r.w / dpr, r.h / dpr, alfa, z);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }

  // ---------------------------------------------------------------- maketler
  const maketler = maketleriKur(gl, tampon);
  const leke = (() => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    tampon(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const b = tampon(new Float32Array(4), gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.bindVertexArray(null);
    return { v, b, sayi: 0 };
  })();
  function maketleriVer(l) {
    maketListesi = l;
    maketler.kur(l);
    const zemin = l.filter((m) => m.leke);
    leke.sayi = zemin.length;
    if (zemin.length) {
      gl.bindBuffer(gl.ARRAY_BUFFER, leke.b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(zemin.flatMap((m) => [m.x, m.y, m.olcek * m.leke, m.evre ?? 0])), gl.DYNAMIC_DRAW);
    }
    kirli = true;
  }
  function maketleriCiz(t, alfa = Math.min(1, Math.max(0, (kam.olc - 1.36) / 0.16))) {
    if (!maketListesi.length || !ayar.maket || alfa <= 0) return;
    if (leke.sayi) {
      const y = kullan(PR.leke);
      gl.uniformMatrix4fv(y.uPV, false, kam.pv);
      bagla(0, tYuk, y.uYuk);
      gl.uniform4fv(y.uSayfa, SAYFA);
      gl.uniform1f(y.uKat, kat);
      gl.uniform1f(y.uAlfa, alfa);
      bagla(1, tDalga, y.uDalga);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(leke.v);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, leke.sayi);
      gl.enable(gl.DEPTH_TEST);
    }
    const u = kullan(PR.maket);
    gl.uniformMatrix4fv(u.uPV, false, kam.pv);
    bagla(0, tYuk, u.uYuk);
    gl.uniform4fv(u.uSayfa, SAYFA);
    gl.uniform1f(u.uKat, kat);
    gl.uniform1f(u.uZaman, t / 1000);
    gl.uniform1f(u.uAlfa, alfa);
    // Gölge: maket yere yatırılır; şablon tamponu üst üste binen yüzeyleri tek kat boyar.
    gl.enable(gl.STENCIL_TEST);
    gl.stencilFunc(gl.EQUAL, 0, 255);
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
    gl.uniform1f(u.uGolge, 1);
    gl.depthMask(false);
    maketler.ciz(maketListesi, true);
    gl.disable(gl.STENCIL_TEST);
    gl.depthMask(true);
    // A tabletop town has one level foundation. Retain terrain depth for its
    // shadow, then let the miniatures occlude each other above the relief.
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(u.uGolge, 0);
    maketler.ciz(maketListesi, false);
  }

  // İlk çizimde sürücü programı derler, maketin köşeleri kurulur (20-40 ms). Açılışta her karede biri, görünmeyen sıfır
  // boylu bir örnekle hazırlanır: yakınlaştırırken kare atlanmaz.
  // Warm both shader paths once. Generating the geometry of rare buildings
  // must not require another full terrain pass for every possible mesh.
  const isinma = ["sehir", "yol"];
  function isitAdimi(t) {
    const ne = isinma.shift();
    if (ne === "yol") {
      const l = yolListesi;
      yolListesi = [
        {
          noktalar: [
            [-4000, -4000],
            [-3990, -4000],
          ],
          renk: [1, 1, 1],
        },
      ];
      gl.disable(gl.DEPTH_TEST);
      yollariCiz(t);
      gl.enable(gl.DEPTH_TEST);
      yolListesi = l;
    } else if (!maketListesi.length) {
      maketleriVer([{ tur: ne, x: GX, y: GY, olcek: 0, leke: 1 }]);
      maketleriCiz(t, 1);
      maketleriVer([]);
    }
  }

  // ---------------------------------------------------------------- kare
  const kameraOf = (v) => {
    const olc = Math.min(W / v.w, Y / v.h) || 1;
    return kameraKur({ cx: v.x + v.w / 2, cy: v.y + v.h / 2, olc, W, Y, egim: egimAcisi(olc, ayar.egim) });
  };
  /**
   * Bir kare çizer. v: görünüm dikdörtgeni; t: zaman (ms); durgun: görünüm oynamıyor (boya dokusu tam yoğunlukta
   * yenilenir). Dönen: { surer } — inen döşeme ya da süren geçiş var, kare istenmeli.
   */
  function ciz(v, t, { durgun = true } = {}) {
    if (olu) return { surer: false };
    kam = kameraOf(v);
    const ortamT = ayar.gecis ? t : 0;
    const yil = mevsim(t, kar, ton, ayar.gecis && ayar.mevsim);
    dosemeYukle(t);
    if (durgun && yuklenecek.length) dosemeYukle(t);
    paletAdimi(t);
    fetihAdimi(t);
    if (kenarKirli) kenarCiz();
    boyaCiz(durgun);
    if (cerceveKirli) cerceveCiz();
    const l = yamalar(t);
    dosemeleriAyikla();

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, kanvas.width, kanvas.height);
    gl.colorMask(true, true, true, true);
    gl.depthMask(true);
    gl.clearColor(MASA[0], MASA[1], MASA[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.BLEND);
    let u = kullan(PR.arazi);
    gl.uniformMatrix4fv(u.uPV, false, kam.pv);
    gl.uniform4fv(u.uSayfa, SAYFA);
    gl.uniform1f(u.uKat, kat);
    gl.uniform4f(u.uBolge, bolge.x, bolge.y, bolge.w, bolge.h);
    gl.uniform1f(u.uPus, kam.s > 0.02 ? 1 / kam.D : 0);
    gl.uniform1f(u.uPusGuc, 0.24 * Math.min(1, kam.s / 0.7));
    gl.uniform4f(u.uGorunum, 0.84, 0.95, kam.olc, M.dogal ?? 0);
    const duzey = (birimPiksel) => Math.max(0, Math.log2(birimPiksel / (kam.olc * dpr)));
    // Dalga dokusu ekranda sabit boydadır (256 pikselin karosu ~96-192 CSS pikseli).
    gl.uniform4f(u.uDuzey, duzey(rRenkW / SAYFA[2]), duzey(256 * 0.031), duzey(rDenizW / SAYFA[2]), Math.max(0, Math.log2((256 * 0.0052 * 2 ** Math.floor(Math.log2(Math.max(0.05, kam.olc))) * 1.5) / (kam.olc * dpr))));
    gl.uniform1f(u.uZaman, ayar.su ? (ortamT / 1000) % 3600 : 0);
    gl.uniform1f(u.uKar, ayar.mevsim ? yil.kar : 0);
    gl.uniform1f(u.uTon, ayar.mevsim ? yil.ton : 0);
    gl.uniform1f(u.uSuOynar, ayar.su ? 1 : 0.35);
    gl.uniform3f(u.uMasa, dogrusal(MASA[0]), dogrusal(MASA[1]), dogrusal(MASA[2]));
    bagla(1, tGenel, u.uIsikGenel);
    bagla(2, tRenk, u.uRenk);
    bagla(3, tDeniz, u.uDeniz);
    bagla(4, tKiyi, u.uKiyi);
    bagla(5, boyaHedef.t, u.uBoya);
    bagla(6, cizgiHedef.t, u.uCizgi);
    bagla(7, kenarHedef.t, u.uKenar);
    bagla(8, tYuk, u.uYuk);
    if (u.uYukFS) gl.uniform1i(u.uYukFS, 8);
    bagla(9, tDalga, u.uDalga);
    bagla(10, M.cerceveler.length ? cerceveHedef.t : tBos, u.uCerceve);
    gl.uniform1f(u.uCerceveVar, M.cerceveler.length ? 1 : 0);
    gl.bindVertexArray(yama.v);
    let gecisVar = false;
    for (const y of l) {
      bagla(0, y.doku, u.uIsik);
      gl.uniform4fv(u.uKare, y.kare);
      gl.uniform4fv(u.uIsikKare, y.dokuKare);
      gl.uniform1f(u.uGecis, y.gecis);
      if (y.gecis > 0 && y.gecis < 1) gecisVar = true;
      gl.drawElements(gl.TRIANGLES, yama.n, gl.UNSIGNED_SHORT, 0);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    adlariCiz();
    yollariCiz(ortamT);
    gl.enable(gl.DEPTH_TEST);
    maketleriCiz(ortamT);
    if (isinma.length) isitAdimi(t);
    gl.disable(gl.DEPTH_TEST);
    tabelalariCiz();
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    KARE.cizim++;
    kirli = false;
    return { surer: yil.surer || gecisVar || fetihler.size > 0 || Boolean(gecis) || yuklenecek.length > 0 || isinma.length > 0 };
  }

  return {
    surucu,
    ayar,
    KARE,
    siyasi,
    cerceveler,
    yollar: (l) => {
      if (l.length || yolListesi.length) kirli = true;
      yolListesi = l;
    },
    adlar,
    /** Adın dokusu hazır mı; değilse hazırlar (çağıran işi karelere böler). */
    adVar: (a) => adDokulari.has(adAnahtari(a.metin, a.ek, a.yazi)),
    adHazirla: (a) => void adDokusu(a.metin, a.ek, a.yazi),
    adOrani,
    resimYeri,
    resimBul,
    /** resimVar: bu resim hazır mı? resimDolu: resim belleğinin dolu payı (0-1). */
    resimVar: (anahtar) => resimler.has(resimAnahtari(anahtar)),
    resimDolu: () => resimPiksel / EN_COK_RESIM_PIKSEL,
    tabelalar: (l) => (tabelaListesi = l),
    /** maketler: [{ tur, x, y, don, olcek, renk, evre, leke? (yerleşim zemininin yarıçapı, ölçeğin katı) }] */
    maketler: maketleriVer,
    ciz,
    kirli: () => kirli,
    /** Savaş raporu kapanınca: raporun altında geçen fetih boyası `gecikme` ms sonra yeniden yayılır (her fetih bir kez). */
    fetihYinele(iller, gecikme = 0) {
      if (!ayar.gecis || M.mod !== "siyasi") return;
      for (const id of iller) {
        const f = sonFetih.get(id);
        if (!f) continue;
        sonFetih.delete(id);
        fetihler.set(id, { ...f, bas: performance.now() + gecikme, yaricap: 0 });
        kirli = true;
      }
    },
    kirlet: () => (kirli = true),
    mevsimVer: (gun) => (ton = mevsimTonu(mevsimGunu(gun))),
    karVer: (k) => {
      if (Math.abs(k - kar) > 0.002) kirli = true;
      kar = k;
    },
    boyut(w, y, d) {
      [W, Y, dpr] = [w, y, d];
      const [pw, ph] = [Math.max(1, Math.round(w * d)), Math.max(1, Math.round(y * d))];
      if (kanvas.width !== pw || kanvas.height !== ph) [kanvas.width, kanvas.height] = [pw, ph];
      boyaKirli = kirli = true;
    },
    /** Yazı tipi sonradan indi: yazılar yeni tipte yeniden çizilsin. */
    resimleriBosalt() {
      for (const [a, r] of [...resimler]) resimSil(a, r);
      for (const d of adDokulari.values()) gl.deleteTexture(d.t);
      adDokulari.clear();
      kirli = true;
    },
    kameraOf,
    kamera: () => kam,
    /** Tabelalar bu karenin kamerasıyla yerleşsin diye kamera çizimden önce verilir. */
    kameraVer: (k) => (kam = k),
    yukseklik,
    orman,
    /** Harita noktası → ekran (CSS pikseli, kökün köşesine göre) ve oradaki büyütme. */
    ekran: (x, y, v = null, z = 0) => ekrana(v ? kameraOf(v) : kam, x, y, yukseklik(x, y) + z),
    /** Ekran noktası → harita noktası (arazinin üstünde). */
    yer: (sx, sy, v = null) => araziye(v ? kameraOf(v) : kam, sx, sy, yukseklik),
    /** `nokta` ekranda (sx, sy)'de dursun diye görünümün ortası; olc: istenen ölçek. */
    capali: (nokta, sx, sy, olc) => capali(nokta, sx, sy, { olc, W, Y, egim: egimAcisi(olc, ayar.egim), z: yukseklik(nokta[0], nokta[1]) }),
    /** Testler ve tanı: bellekteki döşemeler, görünen adlar. */
    dokum: () => ({
      surucu,
      kare: { ...KARE },
      fetih: [...fetihler].map(([id, f]) => ({ id, x: f.cx, y: f.cy, pay: f.yaricap / f.r })),
      kamera: kam && { olc: kam.olc, egim: kam.egim },
      doseme: { bellek: dosemeler.size, inen, eksik },
      boya: bolge && { ...bolge, pikseller: [boyaHedef.w, boyaHedef.h] },
      adlar: adListesi.map((a) => ({ metin: a.metin, boy: a.boy * (kam?.olc ?? 1), gorunen: a.gorunen ?? 0, noktalar: a.noktalar })),
      tabela: tabelaListesi.length,
      maket: maketListesi.length,
      turler: [...new Set(maketListesi.map((m) => m.tur))],
      yukselen: maketListesi.filter((m) => m.yukselme < 1).map((m) => m.yapi),
      hata: gl.getError(),
      sayfa: [GX, GY, GW, GH],
    }),
    birak() {
      olu = true;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
