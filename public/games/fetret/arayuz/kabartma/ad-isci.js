// FETRET kabartma haritası: ad işçisi (Web Worker). Ülke adının en iyi yerini aramak onlarca milisaniye sürer; bir il el
// değiştirince arama burada yapılır, haritanın karesi beklemez. Hesap ad-yerlestir.js'tedir.
import { gucAdYerleri } from "./ad-yerlestir.js";

let alan = null; // ad arama ızgarası, bir kez gelir
self.onmessage = ({ data }) => {
  if (data.alan) alan = data.alan;
  else self.postMessage({ no: data.no, yerler: data.istekler.map((x) => gucAdYerleri(alan, x)) });
};
