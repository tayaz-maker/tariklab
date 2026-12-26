// Dil katmanı. Anahtar, metnin Türkçesidir; oyunun içindeki tablolar hep Türkçe kalır, çeviri ekrana basılırken yapılır.
//   T('Depoyu doldur')                      ekranda göster
//   T('{n} gün kaldı',{n})                  değerli metin; {n} çoğul biçimi seçer
//   M('{ad} arabaya bindi',{ad:k.ad})       kayda yazılacak metin: çevrilmeden durur, gösterirken T çevirir
// Sözlük dosyası: dil/en.js ve dil/pl.js  ->  (globalThis.IRV_DIL??={}).en={"Türkçesi":"English", "{n} gün":["{n} day","{n} days"]}
// Çoğul listesi: en [1, çok], pl [1, 2-4, 5+]. {küfürlü|temiz} parçaları çeviride de aynı biçimde kalır.
export const DILLER={tr:'Türkçe',en:'English',pl:'Polski'};
export const HAZIR=['tr','en','pl']; // sözlüğü biten dil buraya eklenir, Ayarlar'da o zaman görünür
const YER={tr:'tr-TR',en:'en-US',pl:'pl-PL',xx:'tr-TR'},SIRA={en:['one','other'],pl:['one','few','many']};
let kod='tr',soz={},kural=null;
export const dilKodu=()=>kod;
export const M=(m,o)=>Array.isArray(m)?m:[m,o||{}];
export const bedel=n=>({para:n});
export function T(m,o){
 if(m==null)return'';
 if(Array.isArray(m))return T(m[0],m[1]);
 m=String(m);let c=m;
 if(kod!=='tr'&&kod!=='xx'){c=Object.hasOwn(soz,m)?soz[m]:undefined;
  if(c===undefined){c=m;if(globalThis.TEST&&/\p{L}{2}/u.test(m))(globalThis.DIL_EKSIK??=new Set()).add(m)}
  if(Array.isArray(c)){const i=SIRA[kod].indexOf(kural.select(Math.abs(+o?.n||0)));c=c[i<0?c.length-1:i]}
 }
 if(o)c=c.replace(/\{(\w+)\}/g,(h,k)=>k in o?(Array.isArray(o[k])?T(o[k]):o[k]&&typeof o[k]==='object'&&'para' in o[k]?para(o[k].para):typeof o[k]==='number'?sayi(o[k]):o[k]):h);
 return kod==='xx'&&m?'⟦'+c+'⟧':c;
}
export const sayi=(n,ondalik=0)=>Number(n).toLocaleString(YER[kod],{minimumFractionDigits:ondalik,maximumFractionDigits:ondalik});
export const para=n=>kod==='en'?(n<0?'-$':'$')+sayi(Math.abs(Math.round(n))):sayi(Math.round(n))+'\u00a0$';
export function dilSec(k){
 if(!DILLER[k]&&!(k==='xx'&&globalThis.TEST))k='tr';
 const kur=()=>{kod=k;soz=globalThis.IRV_DIL?.[k]||{};kural=k==='xx'?null:new Intl.PluralRules(YER[k]);document.documentElement.lang=k==='xx'?'tr':k;return k};
 if(k==='tr'||k==='xx'||globalThis.IRV_DIL?.[k])return Promise.resolve(kur());
 return new Promise(ok=>{const s=document.createElement('script');s.src=`dil/${k}.js`;s.onload=()=>ok(kur());s.onerror=()=>{s.remove();k='tr';ok(kur())};document.head.append(s)});
}
// TarikLab sayfası oyunu çerçevede açar; üstteki TR/EN/PL seçimi aynı kökende bu anahtarda durur. Oyun yalnız okur.
const SITE='tariklab.language',cerceve=()=>{try{return parent!==window}catch{return true}};
// Üst çubuk seçim yokken TR gösterir; oyun da tarayıcının diline değil ona uyar. Başka bir sitenin çerçevesi sayılmaz.
const sitede=()=>{try{return parent!==window&&parent.location.pathname.startsWith('/oyna/')}catch{return false}};
export const siteDili=()=>{if(!sitede())return null;try{const d=localStorage.getItem(SITE);return HAZIR.includes(d)?d:'tr'}catch{return'tr'}};
export const siteDiliDegisince=f=>{if(cerceve())addEventListener('storage',e=>{if(e.key===SITE&&HAZIR.includes(e.newValue)&&e.newValue!==kod)f(e.newValue)})};
// Kayıtlı seçim, yoksa tarayıcının dili, o da hazır değilse Türkçe.
export const ilkDil=kayitli=>[kayitli,...(navigator.languages||[navigator.language]).map(d=>String(d).slice(0,2))].find(d=>HAZIR.includes(d))||(HAZIR.includes('en')?'en':'tr');
