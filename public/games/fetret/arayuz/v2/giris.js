// FETRET arayüz v2: giriş. Yalnız ?v2=1 ile açılır; bayrak yoksa eski oyuna (../../index.html) yönlendirir.
// Kabuk modülleri bayrak doğrulandıktan sonra yüklenir: bayraksız ziyarette boşuna indirilmez.

const sorgu = new URLSearchParams(location.search);
if (sorgu.get("v2") !== "1") {
  location.replace(new URL(`../../index.html${location.search}${location.hash}`, location.href));
} else {
  import("./kabuk.js").then((k) => k.baslat());
}
