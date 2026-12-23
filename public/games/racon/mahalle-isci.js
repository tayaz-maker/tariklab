// Racon Manager · yaşayan mahalle: modeli arka planda kurar, sayfa donmaz.
import { mahalleKur } from "./mahalle-yapi.js";

self.onmessage = () => {
  const G = mahalleKur();
  self.postMessage(G, [G.pos, G.nor, G.renk, G.uv, G.bilgi, G.fener, G.idx].map((a) => a.buffer));
};
