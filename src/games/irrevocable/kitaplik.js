import {UI} from './arayuz.js';
import {T,M,dilKodu,sayi as rakam} from './dil.js'
import {durakMetni} from './sim.js'
import {HAYAL} from './ek-hayal.js'
// Yol defteri. Kartların sırası, metinler ve açılma durumu oyunun kaydından gelir.
import {STOPS, SLOTS} from './data.js'
import {simge} from './simge.js'

const no=i=>String(i).padStart(2,'0')
const yer=id=>STOPS.find(d=>d.id===id)
const normal=t=>String(t).toLocaleLowerCase(dilKodu()).replaceAll('ı','i').replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const sekmeler=[['kart',M('Kartlar'),'kart'],['gunluk',M('Günlük'),'defter'],['foto',M('Fotoğraf'),'kamera'],['not',M('Notlar'),'kalem'],['hayal',M('Hayal'),'gonul']]
const ikon={
 sol:'M6 1H4V2H3V3H2V4H1V6H2V7H3V8H4V9H6V7H5V6H4V4H5V3H6Z',
 sag:'M4 1H6V2H7V3H8V4H9V6H8V7H7V8H6V9H4V7H5V6H6V4H5V3H4Z',
 bul:'M2 0H6V1H7V2H8V6H7V7H6V8H2V7H1V6H0V2H1V1H2ZM2 2V6H6V2ZM7 7H9V8H10V10H8V9H7Z',
 buyut:'M0 0H4V2H2V4H0ZM6 0H10V4H8V2H6ZM10 6V10H6V8H8V6ZM0 6H2V8H4V10H0Z',
 kart:'M0 1H10V9H0ZM1 2V8H9V2ZM2 7V6H3V5H4V6H5V5H6V4H7V5H8V7ZM2 3H4V4H2Z',
 kilit:'M3 0H7V1H8V4H9V10H1V4H2V1H3ZM4 2V4H6V2ZM4 6V8H6V6Z',
 kalem:'M0 10V7H1V6H2V5H3V4H4V3H5V2H6V3H7V4H8V5H7V6H6V7H5V8H4V9H3V10ZM7 1H8V0H9V1H10V2H9V3H8V2H7ZM1 8V9H2V8Z',
 konum:'M3 0H7V1H8V2H9V5H8V6H7V7H6V9H5V10H4V8H3V7H2V6H1V2H2V1H3ZM4 2V5H6V2Z',
 geri:'M4 1H2V2H1V3H0V5H1V6H2V7H4V5H7V6H8V9H10V5H9V4H8V3H4Z'
}
export const isaret=k=>ikon[k]? `<svg class="isaret" viewBox="0 0 10 10" width="20" height="20" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${ikon[k]}"/></svg>`:simge(k,'currentColor','transparent','currentColor',2)

// Mürekkep baskının dağları, güneşi ve damga üzerindeki yol numarası.
export function damga(n){
 return `<svg class="damga" viewBox="0 0 108 108" aria-hidden="true">
 <g fill="none" stroke="currentColor"><circle cx="54" cy="54" r="50" stroke-width="3"/><circle cx="54" cy="54" r="45" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M19 58H89M23 80H85" stroke-width="2"/></g>
 <g fill="currentColor"><path d="M20 54L40 31L51 44L60 36L69 46L76 41L89 54H79L75 49L70 53L60 43L56 48L61 54H50L40 41L30 54Z"/><circle cx="67" cy="30" r="6"/>
 <path d="M29 67h3v-3h2v3h3v2h-3v3h-2v-3h-3zm43 0h3v-3h2v3h3v2h-3v3h-2v-3h-3z"/>
 <text x="54" y="76" font-size="23" text-anchor="middle">${no(n)}</text><text data-cevirme x="54" y="91" font-size="11" text-anchor="middle">IRREVOCABLE</text></g></svg>`
}
const yon=(ad,deg,etiket,kilit=false)=>`<button data-${ad}="${deg}" aria-label="${etiket}" title="${etiket}" ${kilit?'disabled':''}>${isaret(deg<0?'sol':'sag')}</button>`
const koordinat=d=>{
 const enlem=rakam(Math.abs(d.lat),2),boylam=rakam(Math.abs(d.lon),2)
 return [d.lat<0?T('{enlem}° G',{enlem}):T('{enlem}° K',{enlem}),d.lon<0?T('{boylam}° B',{boylam}):T('{boylam}° D',{boylam})].join('  /  ')
}
const taslaklar=new WeakMap()
export function defteriAc({s,foto,ac,kapat,geri,es,dil,kopyala,kaydet,sekme='kart',onizle=false,don,baslat,bildirim}){
 const liste=[...new Set(s.kart??STOPS.slice(0,s.durak+1).map(x=>x.id))].reverse().map(yer).filter(Boolean)
 const sayi=liste.length, toplam=STOPS.length
 let secili=liste[0], poz=0, kayit=0, adet=9, sayfa=0, arama='', ariyor=false, hedef=null, sayfalar=0
 const kayitlar=s.gunluk||[], notlar=s.notlar||[]
 const basliklar={kart:T('Kartpostallar'),foto:T('Fotoğraflar'),gunluk:T('Günlük'),not:T('Notlar'),hayal:T('12 hayal')}
 const resim=d=>'r/d-'+d.id+'.webp'
 const tamListe=()=>sekme==='foto'?foto:liste
 const aranan=()=>normal(arama).trim()
 const eslesir=t=>normal(t).includes(aranan())
 const filtre=()=>tamListe().filter(v=>eslesir(sekme==='foto'?dil(v.t):T(v.ad)+' '+T(v.ulke)))
 const yazi=x=>{
  const yer=T(STOPS[x.d]?.ad),n=x.g+1
  if(x.s==null)return T(UI.n_gun_yer,{n,yer})
  return T(UI.n_gun_vakit_yer,{n,vakit:T(SLOTS[x.s]).toLocaleLowerCase(dilKodu()),yer})
 }
 const kopya=()=>T(UI.IRREVOCABLE_ad_yol_defteri,{ad:s.ad})+'\n\n'+[...kayitlar].reverse().map(x=>T(UI.n_gun_yer_metin,{n:x.g+1,yer:T(STOPS[x.d].ad),metin:dil(x.t)})).join('\n')+'\n\n'+T('Notlarım')+'\n'+notlar.map(n=>T('{n}. gün: {metin}',{n:n.g+1,metin:n.t})).join('\n')
 ac(`<section id="kitaplik" role="dialog" aria-modal="true" aria-label="${es(T('Kitaplık · Yol defteri'))}">
 <div class="cilt">
 <div class="ayraclar"><nav aria-label="${es(T('Kitaplık bölümleri'))}">
 ${sekmeler.map(([k,t,i])=>`<button data-s="${k}" ${sekme===k?'data-odak':''}>${isaret(i)}<span>${es(T(t))}</span></button>`).join('')}</nav>
 <div class="kit-cikis">${geri?`<button data-k="geri" title="${es(T('Telefona dön'))}" aria-label="${es(T('Telefona dön'))}">${isaret('geri')}</button>`:''}<button data-k="kapat" aria-label="${es(T('Kapat'))}" title="${es(T('Kapat (Esc)'))}">${isaret('kapat')}</button></div></div>
 <div class="yapraklar">
 <section class="sol-sayfa">
 <header><span class="kit-marka">${simge('karavan','#1f4a42','#fcdb82','#bd4f33',3)} ${es(T('Yol defteri'))}</span><span class="kit-no"></span></header>
 <div class="secili" aria-live="polite"></div>
 <footer><span>${onizle?es(T('Ön izleme')):es(s.ad)}</span><span class="tirtik"></span><span>${es(onizle?T('İstanbul'):T('{n}. gün · {km} km',{n:s.gun+1,km:Math.round(s.toplamKm||0)}))}</span></footer>
 </section>
 <div class="teller" aria-hidden="true">${'<i></i>'.repeat(10)}</div>
 <section class="sag-sayfa">
 <header><div class="kit-bas"></div><button data-bul title="${es(T('Ara'))}" aria-label="${es(T('Ara'))}">${isaret('bul')}</button></header>
 <div class="kit-ic"></div>
 <footer class="kit-alt"></footer>
 </section>
 </div>
 </div>
 <dialog class="buyuk" aria-label="${es(T('Büyük görünüm'))}"></dialog>
 </section>`,{ad:'kitaplik',kapat:don})
 const root=document.getElementById('kitaplik'), q=x=>root.querySelector(x)
 const ic=q('.kit-ic'),bas=q('.kit-bas'),alt=q('.kit-alt'),buyuk=q('.buyuk'),sol=q('.secili')
 // Sayfaya sığan kart: geniş ekranda 9, telefonda ve basık pencerede 6
 const adetBul=()=>innerWidth/innerHeight<=1||innerWidth<=560||innerHeight<=580?6:9
 const yazili=()=>sekme==='gunluk'||sekme==='not'
 const kayitAra=()=>(sekme==='not'?notlar:kayitlar).filter(x=>eslesir(yazi(x)+' '+(sekme==='not'?x.t:dil(x.t))+' '+(x.n?dil(x.n):'')))
 // Günlük ve notlarda sol sayfa, seçili kaydın yazıldığı yeri gösterir
 const bakilan=()=>yazili()?STOPS[kayitAra()[kayit]?.d??s.durak]:secili
 const goster=(tam=false)=>{
  const f=sekme==='foto'&&foto[poz]
  const d=bakilan()
  if(!d&&!f)return ''
  const n=STOPS.indexOf(d)+1
  const baslik=f?dil(f.t):T(d.ad)
  const img=`<img src="${f?es(f.u):resim(d)}" alt="${es(baslik)}" width="240" height="160">`
  return `<div class="baski">
   ${tam?img:`<button data-buyut aria-label="${es(T('{ad} görselini büyüt',{ad:baslik}))}" title="${es(T('Büyüt'))}">${img}<span>${isaret('buyut')}</span></button>`}
  </div>
  <div class="alti${f?' f-alti':''}"><div class="kart-imza">${f?'':damga(n)}<h2 class="${baslik.length>14?'uzun':''}">${es(baslik)}</h2>
   ${f?'</div>':`<div class="kit-yer">${isaret('konum')}<b>${es(T(d.ulke))}</b><span>${koordinat(d)}</span></div></div><p>${es(T(durakMetni(s,d)))}</p>`}
  </div>`
 }
 const solCiz=()=>{
  q('.kit-no').textContent=sekme==='foto'&&foto.length?T('KARE {no}',{no:no(foto.length-poz)}):bakilan()?T('DURAK {no}',{no:no(STOPS.indexOf(bakilan())+1)}):''
  sol.innerHTML=goster()
 }
 function basCiz(){
  const ara=T('{bolum} içinde ara',{bolum:basliklar[sekme]})
  bas.innerHTML=ariyor?`<input type="search" id="kit-ara" aria-label="${es(ara)}" placeholder="${es(sekme==='kart'?T('Durak ya da ülke ara'):ara)}" autocomplete="off" value="${es(arama)}">`:
   `<h2>${basliklar[sekme]}</h2>${sekme==='kart'?`<b>${no(sayi)} <span>/ ${toplam}</span></b>`:''}`
  const btn=q('[data-bul]')
  btn.innerHTML=isaret(ariyor?'kapat':'bul')
  btn.title=ariyor?T('Aramayı kapat'):T('Ara')
  btn.setAttribute('aria-label',btn.title)
  if(ariyor)q('#kit-ara').focus()
 }
 function icerik(){
  const kart=sekme==='kart',not=sekme==='not'
  ic.scrollTop=0;adet=adetBul()
  if(sekme==='hayal'){
   const bitti=new Set(s.hayal||[])
   ic.innerHTML=`<div class="kayitlar" tabindex="0">${HAYAL.filter(h=>eslesir(T(h.ad)+' '+T(h.not))).map(h=>`<article>${bitti.has(h.id)?`<span class="hayal-damga">✓ +8</span>`:''}<b>${es(T(h.ad))}</b><p>${es(T(h.not))}</p></article>`).join('')}</div>`
   alt.innerHTML=`<span class="tirtik"></span><b>${bitti.size} / 12</b><span class="tirtik"></span>`
   return
  }
  if(kart||sekme==='foto'){
   const a=filtre(),bos=!a.length
   sayfalar=Math.max(1,Math.ceil(a.length/adet))
   sayfa=Math.max(0,Math.min(sayfalar-1,sayfa))
   const ilk=sayfa*adet,son=a.slice(ilk,ilk+adet)
   let mesaj=kart?T('{n} kartpostal.',{n:sayi})+' '+(sayi<toplam?T('Yolda {n} tane daha var.',{n:toplam-sayi}):T('Takım tamam.')):T('{n} fotoğraf',{n:foto.length})
   if(ariyor)mesaj=T('{n} sonuç',{n:a.length})
   if(onizle&&kart&&!ariyor)mesaj=T('Ön izleme · İlk durak')
   const raf=son.map(v=>{
    const num=kart?STOPS.indexOf(v)+1:foto.length-foto.indexOf(v)
    const ad=kart?T(v.ad):dil(v.t)
    return `<button class="ufak" ${kart?'data-kp="'+v.id+'"':'data-foto="'+foto.indexOf(v)+'"'} title="${es(ad)}" aria-pressed="${kart?v===secili:v===foto[poz]}">
     <img src="${kart?resim(v):es(v.u)}" width="240" height="160" alt=""><span><i>${no(num)}</i><span>${es(ad)}</span></span></button>`
   })
   if(kart&&!ariyor&&sayi<toplam)while(raf.length<adet&&sayi+raf.length-son.length<toplam)raf.push(`<div class="bekliyor" aria-label="${es(T('Henüz açılmadı'))}"><span>${isaret('kilit')}</span></div>`)
   ic.innerHTML=bos&&(!kart||ariyor)?`<div class="kit-bos">${isaret(ariyor?'bul':'kamera')}<p>${ariyor?T('Sonuç bulunamadı.'):T('Fotoğraf yok. Sürerken makine düğmesine bas.')}</p></div>`:
    `<div class="raf-bilgi" role="status">${mesaj}</div><div class="raf" data-adet="${adet}">${raf.join('')}</div>`
   alt.innerHTML=onizle&&!ariyor&&baslat?`<button class="kit-yaz" data-baslat>${T('Yeni yol')} ${isaret('sag')}</button>`:sayfalar>1?
   `${yon('sayfa',-1,T('Önceki sayfa'),!sayfa)}<span>${sayfa+1} / ${sayfalar}</span>${yon('sayfa',1,T('Sonraki sayfa'),sayfa===sayfalar-1)}`:
   `<span class="tirtik"></span>${simge(kart?'karavan':'kamera','#886e50','#f3e6c8','#ad4934',3)}<span class="tirtik"></span>`
   return
  }
  const a=kayitAra()
  const notYaz=not&&!ariyor&&!onizle
  const taslak=taslaklar.get(s)||''
  ic.innerHTML=`${notYaz?`<div class="kit-form">
  <textarea maxlength="600" id="notyaz" aria-label="${es(T('Notun'))}" placeholder="${es(T('Aklına ne geldiyse'))}">${es(taslak)}</textarea>
  <div><span data-boy>${taslak.length} / 600</span><button class="kit-yaz" data-n="1" ${taslak.trim()?'':'disabled'}>${isaret('kalem')}${T('Deftere yaz')}</button></div></div>`:''}
  <div class="kayitlar" tabindex="0" aria-label="${basliklar[sekme]}">
  ${a.map((x,i)=>`<article data-ky="${i}" ${i===kayit?'aria-current="true"':''}><b>${es(yazi(x))}</b><p>${es(not?x.t:dil(x.t))}</p>${x.n?`<small>${es(T('Çünkü: {neden}',{neden:dil(x.n)}))}</small>`:''}</article>`).join('')||(ariyor?`<p>${T('Sonuç bulunamadı.')}</p>`:onizle&&not?`<p>${T('Yeni yola çıktığında buraya not yazabilirsin.')}</p>`:'')}
  </div>`
  alt.innerHTML=not&&!onizle?`<button data-kop="1">${T('Bütün defteri kopyala')}</button>`:onizle&&baslat?`<button class="kit-yaz" data-baslat>${T('Yeni yol')} ${isaret('sag')}</button>`:`<span class="tirtik"></span><span>${T('{n} kayıt',{n:a.length})}</span><span class="tirtik"></span>`
 }
 function ciz(){
  root.dataset.tur=sekme
  root.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===sekme))
  basCiz();solCiz();icerik()
 }
 function sec(v){
  if(sekme==='foto')poz=foto.indexOf(v)
  else secili=v
  solCiz()
  root.querySelectorAll('.ufak').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kp?b.dataset.kp===secili?.id:Number(b.dataset.foto)===poz))
 }
 function genis(){
  const a=yazili()?[]:filtre()
  buyuk.innerHTML=`<div class="buyuk-ic">${goster(true)}</div>
   <div class="buyuk-nav">${a.length>1?yon('adim',-1,T('Önceki')) :''}<button data-don>${isaret('geri')} ${T('Geri')}</button>${a.length>1?yon('adim',1,T('Sonraki')):''}</div>`
  if(!buyuk.open)buyuk.showModal()
  q('[data-don]').focus({preventScroll:true})
 }
 function gez(yon){
  if(!['kart','foto'].includes(sekme))return
  const a=filtre()
  if(!a.length)return
  const i=a.indexOf(sekme==='foto'?foto[poz]:secili),j=(i+yon+a.length)%a.length
  sayfa=Math.floor(j/adet)
  sec(a[j]);icerik();if(buyuk.open)genis()
  else q('.ufak[aria-pressed=true]')?.focus({preventScroll:true})
 }
 function bul(){
  ariyor=!ariyor;arama='';sayfa=ariyor?0:Math.max(0,Math.floor((sekme==='foto'?poz:liste.indexOf(secili))/adet));kayit=0;basCiz();solCiz();icerik()
  if(!ariyor)q('[data-bul]').focus({preventScroll:true})
 }
 function kayitSec(i){
  const l=[...root.querySelectorAll('[data-ky]')]
  if(!l[i])return
  kayit=i;l.forEach((e,j)=>j===i?e.setAttribute('aria-current','true'):e.removeAttribute('aria-current'))
  l[i].scrollIntoView({block:'nearest'});solCiz()
 }
 const boyut=()=>{if(!root.isConnected)return removeEventListener('resize',boyut);if(yazili()||adetBul()===adet)return;const v=(sayfa*adet);adet=adetBul();sayfa=Math.floor(v/adet);icerik()}
 addEventListener('resize',boyut)
 root.oninput=e=>{
  if(e.target.id==='notyaz'){
   taslaklar.set(s,e.target.value)
   q('[data-boy]').textContent=e.target.value.length+' / 600'
   q('[data-n]').disabled=!e.target.value.trim()
  }
  if(e.target.id==='kit-ara'){
   arama=e.target.value;sayfa=0
   kayit=0;if(!yazili()&&filtre().length)sec(filtre()[0]);if(yazili())solCiz()
   icerik()
  }
 }
 root.onclick=e=>{
  if(e.target===buyuk)return buyuk.close()
  const ky=e.target.closest('[data-ky]')
  if(ky)return kayitSec(+ky.dataset.ky)
  const btn=e.target.closest('button')
  if(!btn||btn.disabled)return
  const d=btn.dataset
  if(d.k==='kapat')return kapat()
  if(d.k==='geri')return geri()
  if('baslat' in d){kapat();return baslat()}
  if(d.s){root.scrollTop=0;sekme=d.s;ariyor=false;arama='';sayfa=0;if(sekme==='kart')sayfa=Math.max(0,Math.floor(liste.indexOf(secili)/adet));if(sekme==='foto')sayfa=Math.floor(poz/adet);kayit=0;ciz();return}
  if('bul' in d)return bul()
  if(d.sayfa){
   sayfa+=+d.sayfa
   const a=filtre()
   if(a[sayfa*adet])sec(a[sayfa*adet])
   icerik();(q('[data-sayfa="'+d.sayfa+'"]:not(:disabled)')||q('.ufak'))?.focus({preventScroll:true});return
  }
  if(d.kp||d.foto!=null){
   const v=d.kp?yer(d.kp):foto[+d.foto]
   if(btn.getAttribute('aria-pressed')==='true')return genis()
   sec(v);return
  }
  if('buyut' in d){hedef=btn;return genis()}
  if('don' in d)return buyuk.close()
  if(d.adim)return gez(+d.adim)
  if(d.n){
   const t=q('#notyaz').value.trim()
   if(t){notlar.unshift({g:s.gun,d:s.durak,t});taslaklar.delete(s);kaydet();kayit=0;icerik();solCiz();q('.kayitlar').focus({preventScroll:true});bildirim(M('Deftere yazıldı'),'a')}
  }
  if(d.kop)kopyala(kopya())
 }
 buyuk.onclose=()=>{(hedef?.isConnected?hedef:q('[data-buyut]'))?.focus({preventScroll:true});hedef=null}
 root.onkeydown=e=>{
  if(e.key==='Escape'){
   e.preventDefault();e.stopPropagation()
   if(buyuk.open)buyuk.close()
   else if(ariyor)bul()
   else kapat()
   return
  }
  if(e.key==='Tab'&&!buyuk.open){
   const f=[...root.querySelectorAll('button:not(:disabled),input,textarea,[tabindex="0"]')].filter(el=>el.getClientRects().length)
   if(e.shiftKey&&e.target===f[0]){e.preventDefault();f.at(-1)?.focus()}
   if(!e.shiftKey&&e.target===f.at(-1)){e.preventDefault();f[0]?.focus()}
  }
  if(yazili()&&!buyuk.open&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();return kayitSec(kayit+(e.key==='ArrowUp'?-1:1))}
  if(!/INPUT|TEXTAREA/.test(e.target.tagName)&&['ArrowLeft','ArrowRight'].includes(e.key)&&!e.altKey&&!e.metaKey){e.preventDefault();gez(e.key==='ArrowLeft'?-1:1)}
 }
 let iz
 root.addEventListener('touchstart',e=>{iz=e.touches.length===1&&e.target.closest('.baski,.raf')?e.touches[0]:null},{passive:true})
 root.addEventListener('touchend',e=>{if(!iz)return;const t=e.changedTouches[0],dx=t.clientX-iz.clientX;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(t.clientY-iz.clientY)*1.8)gez(dx<0?1:-1);iz=null},{passive:true})
 ciz()
 root.tabIndex=-1;root.focus({preventScroll:true})
}
