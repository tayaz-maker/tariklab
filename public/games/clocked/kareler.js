'use strict';

// Konuşmaların ilk karşılaşma sırası oyun.js içinde. Pencere sınırları
// ve ışık merkezleri son WebP kadrajının sol üst köşesine göre oranlandı.
function ustKatlar() {
  for (const [id,ruh] of Object.entries({sami:'gulen',feride:'kusku',bekir:'saskin'})) {
    const p='p_'+id;
    Object.assign(KIM[id],{p,yuz:{[ruh]:p+'_'+ruh}});
    resmiEkle(p); resmiEkle(p+'_'+ruh);
  }
  odalarEkle({
    ic_matbaa:{cam:[[0,.04,.226,.656]],isik:[[.747,.562,26,NEON.a],[.873,.64,12,NEON.m]]},
    ic_ruhsat:{cam:[[.067,.172,.257,.553],[.746,.18,.932,.554]],
      isik:[[.319,.264,18,NEON.a],[.681,.264,18,NEON.a],[.414,.489,18,NEON.g]]},
    ic_turnike:{cam:[[.002,.16,.17,.42],[.213,.19,.301,.591],[.875,.218,.965,.588]],
      isik:[[.131,.56,26,NEON.a],[.59,.205,18,NEON.c],[.577,.60,10,NEON.g]],buhar:[.16,.66]},
    kule_giris:{cam:[[.877,.015,.993,.773]],isik:[[.145,.555,26,NEON.g],[.34,.48,22,NEON.a],[.682,.48,22,NEON.a],[.52,.477,15,NEON.c]]},
    kule_arsiv:{isik:[[.198,.315,31,NEON.g],[.877,.507,20,NEON.c],[.86,.166,16,NEON.c]]},
    kule_kurul:{cam:[[.127,0,.301,.576],[.699,0,.87,.48],[.7,.48,.777,.569]],
      isik:[[.50,.24,38,NEON.a],[.925,.628,27,NEON.r],[.353,.345,14,NEON.c],[.648,.345,14,NEON.c]]},
    kule_kadran:{cam:[[.178,.088,.296,.425],[.385,0,.61,.128],[.707,.09,.836,.423],[.168,.435,.462,.573],[.544,.435,.831,.573]],
      isik:[[.047,.36,20,NEON.a],[.951,.36,20,NEON.a],[.361,.613,16,NEON.r],[.50,.613,16,NEON.a],[.64,.613,16,NEON.c]]},
    son_dagit:{cam:[[0,0,1,1]],isik:[[.45,.04,21,NEON.a],[.602,.15,29,NEON.g],[.13,.79,27,NEON.a],[.97,.53,24,NEON.a]]},
    son_baskan:{cam:[[.34,.02,.67,.4]],isik:[[.196,.18,17,NEON.a],[.805,.18,17,NEON.a],[.355,.572,33,NEON.r]]},
    son_kac:{cam:[[.20,0,.92,.247],[.207,.25,.25,.47],[.648,.25,.92,.388]],
      isik:[[.5,.59,33,NEON.g],[.423,.22,14,NEON.m],[.67,.218,17,NEON.a]]}
  });
}
