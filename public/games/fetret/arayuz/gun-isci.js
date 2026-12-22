// FETRET arayüzü: gün işçisi (Web Worker). Sıradaki oyun günlerini ana iş parçacığının dışında hesaplar; mantığı
// gun-zinciri.js'tedir. Sayfaya, depoya ve ağa dokunmaz: veriyi ve durumu iletiyle alır, sonucu iletiyle verir.

import * as motor from "../motor/index.js";
import * as kopru from "../motor/cekirdek/mevsim-koprusu.js";
import { zincirKur } from "./gun-zinciri.js";

const zincir = zincirKur(motor, kopru, (ileti) => self.postMessage(ileti), (is) => setTimeout(is, 0));
self.onmessage = ({ data }) => zincir.al(data);
