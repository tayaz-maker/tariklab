// FETRET kabartma haritası: gölgelendiriciler (GLSL ES 3.00). Çizimin akışı kabartma.js'tedir.
//
// Renk hesabı doğrusal uzaydadır; sonuç ekrana yazılırken sRGB'ye çevrilir. Işık döşemesi 0,5 = düz arazi: koyusu
// gölge (serin), açığı güneş alan yamaç (sıcak).

const BAS = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`;

/** Ortak: sayfa kutusu ve yükseklik (veri düzlemi karekök ölçeklidir; 1 = 4,2 km). */
const YUKSEKLIK = `
uniform sampler2D uYuk;
uniform vec4 uSayfa;
uniform float uKat;
float yukseklik(vec2 m) {
  float r = textureLod(uYuk, (m - uSayfa.xy) / uSayfa.zw, 0.0).r;
  return r * r * 4.2 * uKat;
}
`;

const RENK = `
vec3 dogrusal(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 srgb(vec3 c) { c = max(c, vec3(0.0)); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec3 isikla(vec3 c, float L) {
  float g = pow(clamp(L, 0.0, 1.0), 1.25);
  float p = clamp(L - 1.0, 0.0, 1.2);
  return c * mix(vec3(0.0260, 0.0221, 0.0502), vec3(1.0), g) * (1.0 + p * vec3(1.0, 0.93, 0.74));
}
`;

// ---------------------------------------------------------------- arazi ve deniz
export const ARAZI_VS = `${BAS}${YUKSEKLIK}
layout(location = 0) in vec2 aI;
uniform vec4 uKare;
uniform mat4 uPV;
uniform float uPus; // eğik bakışta uzağın pusu (0: kuşbakışı); 1 / kameranın bakılan yere uzaklığı ile ölçeklenir
out vec2 vM;
out float vPus;
void main() {
  vM = uKare.xy + aI * uKare.zw;
  gl_Position = uPV * vec4(vM, yukseklik(vM), 1.0);
  vPus = uPus > 0.0 ? smoothstep(1.02, 1.36, gl_Position.w * uPus) : 0.0;
}`;

export const ARAZI_FS = `${BAS}${RENK}
in vec2 vM;
in float vPus;
out vec4 o;
uniform float uPusGuc;
uniform vec4 uSayfa;
uniform vec4 uIsikKare; // bağlı ışık döşemesinin harita kutusu
uniform vec4 uBolge;
uniform vec4 uGorunum; // xy: güçlü boyanın iç ve kenar oranı, z: piksel / birim, w: doğal kip (arazi) 0-1
uniform vec4 uDuzey; // dokuların küçültme düzeyi: renk, kar pürüzü, deniz, dalga
uniform sampler2D uIsik;
uniform sampler2D uIsikGenel;
uniform sampler2D uRenk;
uniform sampler2D uDeniz;
uniform sampler2D uKiyi;
uniform sampler2D uBoya;
uniform sampler2D uCizgi;
uniform sampler2D uKenar;
uniform sampler2D uCerceve; // uzaklık kodlu çerçeveler; r: seçili il (9 px), g: sefer ve tehdit, b: intikal, a: farenin altı (4,5 px)
uniform float uCerceveVar;
uniform sampler2D uYukFS;
uniform sampler2D uDalga;
uniform float uGecis;
uniform float uZaman;
uniform float uKar;
uniform float uTon;
uniform float uSuOynar;
uniform vec3 uMasa;

/** Ters yönlerde kayan iki dalga deseninin eğimi: x, y; z: iki desenin toplam yüksekliği. */
vec3 dalgaKat(vec2 m, float b, float t) {
  vec3 a = textureLod(uDalga, m * b + vec2(0.021, 0.012) * t, uDuzey.w).rgb - 0.5;
  vec3 c = textureLod(uDalga, m.yx * b * 1.31 - vec2(0.016, 0.019) * t + 0.37, uDuzey.w).rgb - 0.5;
  return a + vec3(c.y, c.x, c.z);
}

void main() {
  vec2 s = (vM - uSayfa.xy) / uSayfa.zw;
  vec2 f = (vM - uBolge.xy) / uBolge.zw;
  float olc = uGorunum.z;
  vec4 cizgi = texture(uCizgi, f); // r: su, g: devlet sınırı, b: altın ve vurgu, a: iç sınır
  vec4 boya = texture(uBoya, f);
  float ince = texture(uIsik, (vM - uIsikKare.xy) / uIsikKare.zw).r;
  if (uGecis < 1.0) ince = mix(texture(uIsikGenel, s).r, ince, uGecis);
  float L = ince * 2.0;
  float kiyi = (texture(uKiyi, s).r * 255.0 - 128.0) / 8.0; // kıyıya uzaklık (birim): karada artı, suda eksi
  vec3 r = vec3(0.0);

  // Kara ve su ayrı dallardır (çoğu piksel yalnız birine girer); dallarda düzeyi verilmiş örnekleme kullanılır.
  if (cizgi.r < 0.999) {
    // --- kara
    vec3 zemin = textureLod(uRenk, s, uDuzey.x).rgb;
    // Kar: kışın yüksekten alçağa iner; sınırı kuzeyde ve doğuda (Karpatlar, Doğu Anadolu) daha alçaktır, gölge yamaçta kalır.
    float kar = 0.0;
    if (uKar > 0.0) {
      float yk = textureLod(uYukFS, s, 0.0).r;
      float km = yk * yk * 4.2;
      float enlem = 46.8 - vM.y / 75.0;
      float kis = 1.52 - (enlem - 40.0) * 0.155 - clamp((vM.x - 680.0) / 500.0, 0.0, 1.0) * 0.42;
      float karSiniri = mix(3.2, kis, uKar);
      vec4 pur = textureLod(uDalga, vM * 0.031, uDuzey.y);
      kar = smoothstep(karSiniri - 0.10, karSiniri + 0.34, km + (pur.b - 0.5) * 0.42 + (pur.r - 0.5) * 0.16 - (L - 1.0) * 0.16);
      kar *= smoothstep(0.0, 6.0, kiyi) * smoothstep(0.0, 0.12, uKar);
    }
    vec3 mevsim = max(uTon, 0.0) * vec3(0.31, -0.09, -0.23) + max(-uTon, 0.0) * vec3(-0.14, 0.27, -0.06);
    zemin *= 1.0 + mevsim;
    zemin = mix(zemin, vec3(0.86, 0.88, 0.92), kar * 0.90);
    r = isikla(zemin, L);
    // Siyasi boya: rengin üstüne yalnız ışık biner; sınıra yakın yer koyulaşır ve doygunlaşır.
    if (boya.a > 0.001 && uGorunum.w < 1.0) {
      float kenar = textureLod(uKenar, s, 0.0).r;
      float ic = kenar * kenar * (3.0 - 2.0 * kenar);
      vec3 P = dogrusal(boya.rgb / boya.a);
      P = mix(P, P * 0.76, ic);
      float Lb = 1.0 + (L - 1.0) * 0.92;
      vec3 siyasi = isikla(P, Lb) + clamp(Lb - 1.0, 0.0, 1.0) * vec3(0.05, 0.044, 0.03);
      // Sahibin rengi karın altından da okunur.
      siyasi *= 1.0 + mevsim * 0.24;
      siyasi = mix(siyasi, vec3(0.80, 0.82, 0.86) * mix(0.42, 1.05, clamp(L, 0.0, 1.0)), kar * 0.34);
      r = mix(r, siyasi, boya.a * mix(uGorunum.x, uGorunum.y, ic) * (1.0 - uGorunum.w));
    }
    r *= 1.0 - cizgi.a * 0.42; // iç sınır: ince, yumuşak
  }
  if (cizgi.r > 0.001) {
    // --- su
    vec3 su = textureLod(uDeniz, s, uDuzey.z).rgb;
    su = mix(su, vec3(0.044, 0.158, 0.232), smoothstep(0.15, 0.9, kiyi)); // göl ve nehir
    float derin = smoothstep(0.0, 14.0, -kiyi);
    // Dalga boyu ekranda sabit kalır: iki kat aralıklı iki desen, ölçeğe göre birbirine geçer.
    float k = log2(max(olc, 0.05));
    float b0 = exp2(floor(k)) * 0.0052;
    vec3 d = mix(dalgaKat(vM, b0, uZaman), dalgaKat(vM, b0 * 2.0, uZaman), fract(k));
    // Işık kuzeybatıdan: yumuşak ışık ve gölge, sırtlarda küme küme ince parıltı.
    float yan = dot(d.xy, vec2(-0.62, -0.50));
    float kume = smoothstep(0.36, 0.80, textureLod(uDalga, vM * b0 * 0.27 + uZaman * 0.0011, 0.0).b);
    // Uzakta dalga seçilmez: desen sönük kalır, yoksa deniz lekeli görünür.
    float guc = uSuOynar * mix(0.22, 1.0, smoothstep(0.5, 1.25, olc)) * (0.4 + 0.6 * derin);
    su *= 1.0 + yan * 0.32 * guc;
    float parilti = smoothstep(0.52, 1.30, yan + d.z * 0.55) * (0.3 + 0.7 * kume);
    su += vec3(0.115, 0.165, 0.175) * parilti * guc;
    // Kıyıya vuran ince dalga çizgileri. Uzaklık verisi 16 birimde doyar: açık denizde bant kapatılır.
    float px = -kiyi * olc;
    float cizgiler = sin(px * 0.52 + uZaman * 0.9 + d.z * 4.0);
    float bant = smoothstep(24.0, 6.0, px) * smoothstep(1.0, 5.0, px) * (1.0 - smoothstep(9.0, 14.0, -kiyi));
    su += vec3(0.30, 0.40, 0.39) * smoothstep(0.62, 1.0, cizgiler) * bant * 0.24 * uSuOynar;
    // Kıyının dibinde yumuşak gölge: kara denizden kabarık durur.
    su *= 1.0 - 0.34 * exp(-pow(max(0.0, px - 0.5) / 3.2, 2.0)) * step(kiyi, 0.6);
    r = mix(r, su, cizgi.r);
  }

  // --- çizgiler
  vec3 murekkep = vec3(0.0125, 0.0082, 0.0062);
  r = mix(r, murekkep, cizgi.g * 0.90);
  r = mix(r, vec3(0.905, 0.640, 0.215), cizgi.b * 0.96);
  if (uCerceveVar > 0.5) {
    vec4 q = texture(uCerceve, f);
    vec4 d = (1.0 - q) * vec4(9.0, 4.5, 4.5, 4.5);
    vec4 var = step(vec4(0.004), q);
    vec3 krem = vec3(0.93, 0.86, 0.68);
    r = mix(r, krem, var.b * (1.0 - smoothstep(1.9, 2.9, d.b)) * 0.85);
    r = mix(r, vec3(0.020, 0.125, 0.330), var.b * (1.0 - smoothstep(0.9, 1.7, d.b)));
    r = mix(r, krem, var.g * (1.0 - smoothstep(2.1, 3.1, d.g)) * 0.9);
    r = mix(r, vec3(0.420, 0.022, 0.012), var.g * (1.0 - smoothstep(1.0, 1.9, d.g)));
    r = mix(r, murekkep, var.a * (1.0 - smoothstep(1.6, 2.6, d.a)) * 0.6);
    r = mix(r, vec3(1.0, 0.92, 0.74), var.a * (1.0 - smoothstep(0.7, 1.4, d.a)) * 0.92);
    float parlak = var.r * pow(clamp(1.0 - (d.r - 2.2) / 6.8, 0.0, 1.0), 2.2);
    r += vec3(0.80, 0.46, 0.09) * parlak * 0.55;
    r = mix(r, murekkep, var.r * (1.0 - smoothstep(2.4, 3.3, d.r)) * 0.9);
    r = mix(r, vec3(1.0, 0.655, 0.155), var.r * (1.0 - smoothstep(1.2, 2.0, d.r)));
  }

  // --- eğik bakışta uzak hafif puslanır: derinlik
  r = mix(r, vec3(0.360, 0.470, 0.560), vPus * uPusGuc);

  // --- sayfanın kenarı masaya söner
  vec2 u = max(max(-vM, vM - vec2(1200.0, 900.0)) - vec2(55.0, 28.0), 0.0) / vec2(140.0, 88.0);
  float dis = smoothstep(0.0, 1.0, min(1.0, length(u)));
  r = mix(r, uMasa, dis);
  o = vec4(srgb(r), 1.0);
}`;

// ---------------------------------------------------------------- boya dokusu: bölgelerin düz boyası (harita düzleminde)
export const BOYA_VS = `${BAS}
layout(location = 0) in vec2 aM; // onda bir birim
layout(location = 1) in uint aId;
uniform vec4 uBolge;
flat out uint vId;
out vec2 vM;
void main() {
  vM = aM * 0.1;
  vId = aId;
  vec2 f = (vM - uBolge.xy) / uBolge.zw;
  gl_Position = vec4(f * 2.0 - 1.0, 0.0, 1.0);
}`;
// The same signed distance clips both border passes and inks the wet edge.
const FETIH = `
uniform vec4 uFetih; // origin, radius, side (+new / -old, 0 outside captures)
float cephe(vec2 m) {
  vec2 q = m - uFetih.xy;
  float iz = sin(dot(q, vec2(0.33, 0.26))) * 1.35 + sin(dot(q, vec2(-0.54, 0.83))) * 0.72
           + sin(dot(q, vec2(1.9, 1.43))) * 0.30;
  return length(q) + iz * smoothstep(0.0, 10.0, uFetih.z) - uFetih.z;
}`;

export const BOYA_FS = `${BAS}${FETIH}
flat in uint vId;
in vec2 vM;
out vec4 o;
uniform sampler2D uPalet; // satır 0: renk + güç; satır 1: ikinci renk + desen (0 düz, 1 çapraz şerit, 2 isyan taraması)
uniform float uOlc;
uniform vec4 uEskiRenk;
uniform vec4 uEskiDesen;
vec4 boya(vec4 a, vec4 b) {
  int d = int(b.a * 255.0 + 0.5);
  if (d > 0) {
    vec2 p = vM * uOlc;
    float t = (p.x * 0.819 + p.y * 0.574) / 13.0;
    float e = fwidth(t);
    float k = abs(fract(t) - 0.5) * 2.0;
    float s = smoothstep(0.42 - e, 0.42 + e, k);
    a = d == 1 ? mix(vec4(b.rgb, a.a), a, s) : vec4(b.rgb, mix(0.92, 0.0, s));
  }
  return vec4(a.rgb * a.a, a.a);
}
void main() {
  o = boya(texelFetch(uPalet, ivec2(int(vId), 0), 0), texelFetch(uPalet, ivec2(int(vId), 1), 0));
  if (uFetih.w > 0.0) {
    float d = cephe(vM) * uOlc;
    float k = smoothstep(-2.8, 2.8, d);
    o = mix(o, boya(uEskiRenk, uEskiDesen), k);
    float iz = 1.0 - smoothstep(0.5, 1.9, abs(d));
    o = mix(o, vec4(0.16, 0.09, 0.07, 1.0), iz * 0.88);
  }
}`;
/** Su örtüsü: kara çokgenleri 0, göller 1 yazar (yalnız kırmızı kanal). */
export const ORTU_FS = `${BAS}
uniform float uDeger;
out vec4 o;
void main() { o = vec4(uDeger, 0.0, 0.0, 0.0); }`;

// ---------------------------------------------------------------- çizgiler: her parça bir dörtgen, uçları yuvarlak
export const CIZGI_VS = `${BAS}
layout(location = 0) in vec2 aK;    // köşe: x 0-1 (boyunca), y -1..1 (enine)
layout(location = 1) in vec4 aP;    // parçanın iki ucu (onda bir birim)
layout(location = 2) in vec2 aYay;  // ucun yol başına uzaklığı (onda bir birim), kimlik
uniform vec4 uBolge;
uniform float uOlc;   // doku pikseli / birim
uniform float uKalin; // yarı kalınlık (doku pikseli)
uniform float uKayma; // enine kayma (doku pikseli): altın çizgi sınırın iç yanındadır
out vec2 vQ;
out vec2 vNokta;
flat out float vBoy;
out float vYay;
void main() {
  vec2 a = aP.xy * 0.1, b = aP.zw * 0.1;
  float L = max(1e-4, distance(a, b));
  vec2 t = (b - a) / L, n = vec2(-t.y, t.x);
  float pay = uKalin + 1.0;
  float u = mix(-pay, L * uOlc + pay, aK.x);
  float v = aK.y * pay;
  vQ = vec2(u, v);
  vBoy = L * uOlc;
  vYay = aYay.x * 0.1 * uOlc + u;
  vec2 m = a + t * (u / uOlc) + n * ((v + uKayma) / uOlc);
  vNokta = m;
  gl_Position = vec4((m - uBolge.xy) / uBolge.zw * 2.0 - 1.0, 0.0, 1.0);
}`;
export const CIZGI_FS = `${BAS}${FETIH}
in vec2 vNokta;
in vec2 vQ;
in float vYay;
flat in float vBoy;
out vec4 o;
uniform float uKalin;
uniform vec4 uKanal;
uniform vec2 uKesik; // dolu, boş (doku pikseli); 0: düz
uniform float uYumusak; // 0: çizgi; 1: uzaklık (kenar parlaması)
void main() {
  if (uFetih.w != 0.0 && cephe(vNokta) * uFetih.w > 0.0) discard;
  float d = length(vec2(max(max(-vQ.x, vQ.x - vBoy), 0.0), vQ.y));
  float a = uYumusak > 0.5 ? 1.0 - d / uKalin : clamp(uKalin + 0.5 - d, 0.0, 1.0);
  if (uKesik.x > 0.0) {
    float p = mod(vYay, uKesik.x + uKesik.y);
    a *= clamp(min(p, uKesik.x - p) + 0.5, 0.0, 1.0);
  }
  if (a <= 0.0) discard;
  o = uKanal * a;
}`;

// ---------------------------------------------------------------- yer adları: araziye yatan yazı şeridi
export const AD_VS = `${BAS}${YUKSEKLIK}
layout(location = 0) in vec4 aA; // harita x, y; doku u, v
uniform mat4 uPV;
out vec2 vU;
void main() {
  vU = aA.zw;
  gl_Position = uPV * vec4(aA.xy, yukseklik(aA.xy) + 0.35, 1.0);
}`;
export const AD_FS = `${BAS}
in vec2 vU;
out vec4 o;
uniform sampler2D uYazi; // r: harf, g: hale
uniform vec4 uRenkli;
uniform vec4 uHale;
void main() {
  vec2 t = texture(uYazi, vU).rg;
  float h = t.g * uHale.a;
  float a = max(t.r * uRenkli.a, h);
  if (a < 0.003) discard;
  vec3 c = mix(uHale.rgb, uRenkli.rgb, t.r * uRenkli.a / max(a, 1e-4));
  o = vec4(c * a, a);
}`;

// ---------------------------------------------------------------- yürüyüş yolları: araziye serili, ucu oklu şerit
export const YOL_VS = `${BAS}${YUKSEKLIK}
layout(location = 0) in vec4 aA; // harita x, y; enine -1..1; yol boyu (CSS pikseli)
layout(location = 1) in vec2 aB; // yarı en (CSS pikseli); geçilen yol 1, kalan 0
uniform mat4 uPV;
out vec3 vU;
out float vG;
void main() {
  vU = vec3(aA.zw, aB.x);
  vG = aB.y;
  gl_Position = uPV * vec4(aA.xy, yukseklik(aA.xy) + 0.3, 1.0);
}`;
export const YOL_FS = `${BAS}${RENK}
in vec3 vU;
in float vG;
out vec4 o;
uniform vec3 uRenkli;
uniform float uZaman;
void main() {
  float d = (1.0 - abs(vU.x)) * vU.z; // kenardan içeri uzaklık (CSS pikseli)
  float a = smoothstep(0.0, 1.0, d);
  vec3 c = dogrusal(uRenkli);
  // Ok başına doğru akan açık çaprazlar: yürüyüşün yönü.
  float s = fract((vU.y - uZaman * 9.0 + abs(vU.x) * vU.z * 0.9) / 13.0);
  float serit = smoothstep(0.0, 0.12, s) * (1.0 - smoothstep(0.42, 0.54, s));
  c = mix(c * 0.82, mix(c, vec3(1.0, 0.93, 0.78), 0.46), serit);
  c = mix(vec3(0.95, 0.89, 0.74), c, smoothstep(1.0, 2.0, d));
  a *= mix(0.95, 0.34, vG);
  o = vec4(srgb(c) * a, a);
}`;

// ---------------------------------------------------------------- tabelalar: ekrana dik duran yazı ve işaretler
export const TABELA_VS = `${BAS}${YUKSEKLIK}
layout(location = 0) in vec2 aK; // köşe 0-1
uniform mat4 uPV;
uniform vec3 uEkran; // W, Y (CSS pikseli), dpr
uniform vec4 uYer;   // harita x, y; ekran kayması (CSS pikseli)
uniform vec4 uBoy;   // boy (CSS pikseli); saydamlık; yükseklik payı (birim)
out vec2 vU;
flat out float vA;
void main() {
  vec4 p = uPV * vec4(uYer.xy, yukseklik(uYer.xy) + uBoy.w, 1.0);
  vec2 e = (p.xy / p.w * vec2(0.5, -0.5) + 0.5) * uEkran.xy + uYer.zw;
  e = (floor(e * uEkran.z + 0.5)) / uEkran.z + aK * uBoy.xy;
  vU = aK;
  vA = p.w > 0.0 ? uBoy.z : 0.0;
  gl_Position = vec4(e / uEkran.xy * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;
export const TABELA_FS = `${BAS}
in vec2 vU;
flat in float vA;
out vec4 o;
uniform sampler2D uResim;
void main() {
  if (vA < 0.004) discard;
  o = texture(uResim, vU) * vA;
}`;

// ---------------------------------------------------------------- yerleşim zemini: şehrin ve ordugâhın altındaki toprak leke
export const LEKE_VS = `${BAS}${YUKSEKLIK}
layout(location = 0) in vec2 aK;    // köşe -1..1
layout(location = 1) in vec4 aYer;  // harita x, y; yarıçap; tohum
uniform mat4 uPV;
out vec2 vK;
flat out float vT;
void main() {
  vec2 m = aYer.xy + aK * aYer.z;
  vK = aK;
  vT = aYer.w;
  gl_Position = uPV * vec4(m, yukseklik(aYer.xy) + 0.05, 1.0);
}`;
export const LEKE_FS = `${BAS}${RENK}
in vec2 vK;
flat in float vT;
out vec4 o;
uniform sampler2D uDalga;
uniform float uAlfa;
void main() {
  float n = texture(uDalga, vK * 0.16 + vT).b;
  float d = length(vK) + (n - 0.5) * 0.9;
  float a = (1.0 - smoothstep(0.38, 0.92, d)) * 0.78 * uAlfa;
  if (a < 0.004) discard;
  vec3 c = mix(vec3(0.250, 0.175, 0.098), vec3(0.420, 0.318, 0.190), smoothstep(0.3, 0.75, n));
  o = vec4(srgb(c) * a, a);
}`;

// ---------------------------------------------------------------- maketler: şehirler, kaleler, çadırlar, askerler
export const MAKET_VS = `${BAS}${YUKSEKLIK}
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec4 aR;    // renk; a: güç rengi payı
layout(location = 3) in vec4 aYer;  // harita x, y; dönüş; ölçek
layout(location = 5) in float aYukselme;
layout(location = 4) in vec4 aEk;   // güç rengi; oynama evresi
uniform mat4 uPV;
uniform float uGolge;
uniform float uZaman;
out vec3 vN;
out vec3 vR;
out float vZ;
flat out float vDuman;
void main() {
  float c = cos(aYer.z), s = sin(aYer.z);
  vec3 p = aP;
  // Bayrak: güç rengi taşıyan kumaş rüzgârda dalgalanır (yatay uzaklıkla artar).
  float kumas = step(0.75, aR.a) * smoothstep(0.02, 0.4, abs(p.x));
  p.y += kumas * sin(uZaman * 4.0 + p.x * 9.0 + aEk.w * 6.28) * 0.05;
  vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c) * aYer.w;
  float z = p.z * aYer.w * aYukselme;
  vec2 m = aYer.xy + q;
  float taban = yukseklik(aYer.xy);
  if (uGolge > 0.5) {
    m += vec2(0.62, 0.55) * z;
    gl_Position = uPV * vec4(m, taban + 0.06, 1.0);
  } else gl_Position = uPV * vec4(m, taban + z, 1.0);
  vN = vec3(aN.x * c - aN.y * s, aN.x * s + aN.y * c, aN.z);
  vDuman = abs(aR.a - 64.0 / 255.0) < 0.001 ? 1.0 : 0.0;
  float a = vDuman > 0.5 ? 0.0 : aR.a;
  vR = mix(aR.rgb, aEk.rgb, step(0.25, a) * (1.0 - step(0.7, a)) + step(0.95, a));
  vZ = p.z;
}`;
export const MAKET_FS = `${BAS}${RENK}
in vec3 vN;
in vec3 vR;
in float vZ;
flat in float vDuman;
out vec4 o;
uniform float uGolge;
uniform float uAlfa;
void main() {
  if (uGolge > 0.5) {
    o = vec4(0.02, 0.015, 0.03, 0.34 * uAlfa);
    return;
  }
  if (vDuman > 0.5) {
    float a = uAlfa * 0.64 * (1.0 - smoothstep(0.06, 1.4, vZ));
    o = vec4(vR * a, a);
    return;
  }
  vec3 n = normalize(vN);
  float g = max(0.0, dot(n, normalize(vec3(-0.62, -0.50, 0.72))));
  float u = 0.5 + 0.5 * n.z;
  vec3 c = dogrusal(vR) * (vec3(0.24, 0.27, 0.36) * u + vec3(1.18, 1.08, 0.90) * g + 0.10);
  c *= 0.72 + 0.28 * smoothstep(0.0, 0.35, vZ);
  o = vec4(srgb(c) * uAlfa, uAlfa);
}`;
