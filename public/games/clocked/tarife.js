'use strict';
// Fiyat değişince gişenin ilanı, paneldeki bedel ve kol hareketi aynı hesaba bakar.
function kopruUcreti() {
  return SADE ? DENGE.BRIDGE : DENGE.BRIDGE * G.fiyat ** P1.kopruEnflasyon * (G.gelisim?.taraf.kapi === 'idare' ? ONERI_GELISIM.harc : 1);
}
function recepSiniri() {
  if (G.kapisma >= EK.DUEL_PER_DAY) return 'Recep bileğini buza koydu';
  if (!SADE && G.recepSayi >= P1.recepHafta) return 'Bu haftalık bu kadar. Buz da zamlandı.';
  return 0;
}
function masaYazisi() {
  if (SADE) return 'günde bir kez';
  return 'haftada ' + P1.recepHafta + ' el · kalan ' + (P1.recepHafta - (G.recepSayi || 0));
}
// Zorunlu tahsilatla, ödeyebileceği hâlde kapıyı kapatanı ayır.
// Tercihin bedeli bir sonraki bordroda. Kesilen her dakika borçtan da düşer.
function takipEt() {
  if (!P1.bordro || G.t <= sabahCizgisi() + Math.min(DENGE.INSTALL,G.baba)) return '';
  G.kacis = (G.kacis || 0) + 1;
  if (G.kacis === 1) return 'Bir daha kapıyı açmazsan depoya giderim. Amirin evde mi diye sormam. İlk maaşının %' + Math.round(P1.haciz[0]*100) + '’i bana yazılır. ';
  G.haciz = Math.min(G.kacis - 1, P1.haciz.length);
  G.bordro = P1.bordro;
  const hangi = G.bordro === 1 ? 'İlk maaşına' : 'Sıradaki ' + G.bordro + ' maaşına';
  return 'Amir imzaladı. ' + hangi + ' %' + Math.round(P1.haciz[G.haciz-1]*100) + ' haciz koydum. ';
}
function bordro() {
  if (!G.bordro || !G.haciz || G.baba <= 0) return '';
  return ' · %' + Math.round(P1.haciz[G.haciz-1]*100) + ' haciz';
}
function kesintiYap(para, notlar) {
  if (!bordro()) return;
  const tutar = Math.min(G.baba, para * P1.haciz[G.haciz-1]);
  G.bordro--;
  ver(tutar,'Baba borcu');
  G.baba -= tutar;
  notlar.push('Vadeci senden önce geldi, ' + fmt(tutar) + ' borçtan düştü');
}
