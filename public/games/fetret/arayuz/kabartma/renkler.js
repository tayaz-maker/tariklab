// FETRET haritasının güç renkleri: iki çizicinin (kabartma ve düz harita) ve Güçler listesinin ortak kaynağı. Saf hesap.
//
// Haritada yalnız dört şehzade canlı renktedir; komşu devletlerin tonu kalır, doygunluğu kısılır: "hangi toprak kimin"
// sorusu ilk bakışta okunur, komşular geri planda kalır.

/** [r, g, b] (0-255) → [ton 0-6, doygunluk, açıklık]. */
export function tonla([r, g, b]) {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const [en, az] = [Math.max(R, G, B), Math.min(R, G, B)];
  const f = en - az;
  const l = (en + az) / 2;
  let h = 0;
  if (f) h = en === R ? ((G - B) / f + 6) % 6 : en === G ? (B - R) / f + 2 : (R - G) / f + 4;
  return [h, f ? f / (1 - Math.abs(2 * l - 1)) : 0, l];
}
/** tonla'nın tersi: [r, g, b, 1] (0-255). */
export function tondan(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h % 2) - 1));
  const m = l - c / 2;
  const [a, b, d] = [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ][Math.floor(h) % 6];
  return [(a + m) * 255, (b + m) * 255, (d + m) * 255, 1];
}
/** Şehzadenin toprak rengi: kimlik renginin biraz daha doygunu. */
export function canliTon(renk) {
  const [h, s, l] = tonla(renk);
  return tondan(h, Math.min(0.8, s * 1.14), Math.min(0.54, Math.max(0.36, l * 1.04)));
}
/** Komşu gücün toprak rengi: tonu kalır; açık ve koyu asıllar iki ayrı açıklığa oturur (tonu yakın iki komşu ayrışsın). */
export function sakinTon(renk) {
  const [h, s, l] = tonla(renk);
  return tondan(h, Math.min(s, s < 0.1 ? 0.06 : 0.24), l < 0.4 ? 0.47 : 0.59);
}
