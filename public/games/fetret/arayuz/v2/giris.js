// FETRET arayüz v2: giriş. Sürüm 1'den beri oyunun varsayılan arayüzü; ?v2=0 ile eski arayüze (../../index.html)
// yönlendirir (sorgu ve çapa korunur). Kabuk modülleri bayrak denetlendikten sonra yüklenir: eski arayüze giden
// ziyarette boşuna indirilmez.

const sorgu = new URLSearchParams(location.search);
if (sorgu.get("v2") === "0") {
  location.replace(new URL(`../../index.html${location.search}${location.hash}`, location.href));
} else {
  import("./kabuk.js").then((k) => k.baslat());
}
