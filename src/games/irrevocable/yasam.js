import {M,bedel} from './dil.js';
// Yaşam: nitelikler, sağlık, bağımlılık, Amhane, etkinlikler, suç, kumar, banka, sosyal medya.
import {hayalBak,rnd,ilerle,yaz,durak,yolda,var_,konum,sicaklik,latin,isp,van} from './sim.js';
import {STOPS} from './data.js';
const cl=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),pick=(s,a)=>a[Math.floor(rnd(s)*a.length)];
export const NIT={irade:'İrade',beden:'Beden',zihin:'Zihin',karizma:'Karizma',sokak:'Sokak',maske:'Maske'};
export const GECMIS=[
 {id:'medya',ad:'Sosyal medyacı',is:'Karizma +2, 1.800 takipçi',nit:{karizma:2},takipci:1800},
 {id:'usta',ad:'Tamirci çırağı',is:'Beden +2, yanında motor seti',nit:{beden:2},esya:{kayis:1}},
 {id:'gece',ad:'Gece kuşu',is:'Sokak +1, Maske +2',nit:{sokak:1,maske:2}},
 {id:'kod',ad:'Bilgisayar kurdu',is:'Zihin +2, üretimden çok kazanır',nit:{zihin:2}},
];
// b: bağımlılık artışı, sg: sağlık, k: ertesi gün çöküş, r: hastanelik olma payı
export const MADDE={
 tutun:{ad:'Tütün',fiyat:3,moral:4,din:0,b:4,sg:-.5,surer:1},
 alkol:{ad:'Alkol',fiyat:9,moral:9,din:-3,b:5,sg:-1.4,sosyal:6,k:4},
 esrar:{ad:'Esrar',fiyat:14,moral:12,din:-5,b:4,sg:-.7,k:1},
 hap:{ad:'Hap',fiyat:30,moral:18,din:14,b:9,sg:-4,k:14,r:.015,agir:1,sosyal:8},
 kokain:{ad:'Kokain',fiyat:85,moral:20,din:20,b:13,sg:-6,k:17,r:.025,agir:1},
 eroin:{ad:'Eroin',fiyat:45,moral:26,din:-12,b:22,sg:-9,k:12,r:.06,agir:1,sosyal:-6},
};
export function yasamKur(s,gec='medya'){const g=GECMIS.find(x=>x.id===gec)||GECMIS[0];s.nit={irade:3,beden:3,zihin:3,karizma:3,sokak:2,maske:2};for(const k in g.nit)s.nit[k]+=g.nit[k];s.gecmis=g.id;for(const k in g.esya||{})s.esya[k]=(s.esya[k]||0)+g.esya[k];
 s.saglik=88;s.bag={};s.zirve=0;s.isi=0;s.borc=0;s.takipci=g.takipci||140;s.akis=[];s.paket=null;s.cokus=0;s.gri=0;s.mesaj=[];s.ayar={karanlik:true,kufur:true};}
export const kazan=(s,k,x)=>{const o=Math.floor(s.nit[k]);s.nit[k]=Math.min(10,s.nit[k]+x*(1.25-s.nit[k]*.09));if(Math.floor(s.nit[k])>o){yaz(s,M('{ad} {n} oldu.',{ad:M(NIT[k]),n:Math.floor(s.nit[k])}));s.bildir=[...(s.bildir||[]),M('{ad} {n}',{ad:M(NIT[k]),n:Math.floor(s.nit[k])})]}};
export const dene=(s,k,zor)=>rnd(s)*10+s.nit[k]>zor;
export const bagSev=s=>Math.max(0,...['alkol','esrar','hap','kokain','eroin'].map(k=>s.bag[k]||0));
export function rutbe(s){const b=bagSev(s);if(s.zirve>45&&b<30)return M('Toparlanan');if(b<6)return M('Temiz');if(b<24)return M('Deneyen');if(b<45)return M('Hafta sonu kullanıcısı');if(b<68)return s.nit.maske>=5?M('Maskeli: idare eden'):M('Kayan');return s.nit.maske>=7?M('Maskeli: çift hayat'):M('Dipte')}
export const nabiz=s=>Math.round(66+(100-s.saglik)*.18+(100-s.din)*.08+(s.kullanGun===s.gun?16:0)+Math.max(0,bagSev(s)-30)*.22);
export const HASTANE_METNI='Hastane. Üç gün, {tutar}. Biri ambulansı aramış, adını bırakmamış. Ona bir hayat borçlusun.';
export function hastane(s,neden){const p=s.mod==='hayal'?900:380;s.para-=p;s.gun+=3;s.slot=0;s.saglik=Math.max(48,s.saglik);s.din=80;s.moral=cl(s.moral,28);s.taze=0;s.istat.hastane=(s.istat.hastane||0)+1;yaz(s,M(HASTANE_METNI,{tutar:bedel(p)}),neden)}
export function kullan(s,id,ucretsiz){if(!s.ayar.karanlik)return '';const m=MADDE[id],b=s.bag[id]||0;if(!ucretsiz)s.para-=m.fiyat;const tol=1-b/150;s.moral=cl(s.moral+m.moral*tol);s.din=cl(s.din+m.din);s.sosyal=cl(s.sosyal+(m.sosyal||0));s.saglik=cl(s.saglik+m.sg);s.bag[id]=cl(b+m.b*(1.3-s.nit.irade*.06));s.cokus+=m.k||0;(s.kul??={})[id]=s.gun;s.kullanGun=s.gun;s.zirve=Math.max(s.zirve,bagSev(s));if(!m.surer)s.keyifGun=s.gun;
 if(m.r&&rnd(s)<m.r*(1+b/50)*(1.6-s.saglik/100)){hastane(s,M('{ad} yüzünden',{ad:M(m.ad)}));return M('Gözünü beyaz bir tavanda açtın.')}
 return{tutun:M('Bir sigara. Yol biraz sustu.'),alkol:M('Bardak boşaldı, ses yükseldi.'),esrar:M('Her şey yarım tık yavaşladı.'),hap:M('Gece uzadı. Sabahın bundan haberi yok.'),kokain:M('Dünyanın en iyi fikri aklına geldi. Sabah hatırlamayacaksın.'),eroin:M('Her şey sustu. Tehlikeli olan da bu.')}[id]}
// Her sabah: yoksunluk, çöküş, sağlık, aranma, borç, takipçi geliri
export function sabah(s){const o=[];if(s.ayar.karanlik&&s.cokus>0){s.moral=cl(s.moral-s.cokus*.8);s.din=cl(s.din-s.cokus);if(s.cokus>9)o.push(M('Dün gecenin faturası sabah geldi.'));s.cokus=0}
 let y=0;if(s.ayar.karanlik)for(const k in s.bag){const b=s.bag[k];if(s.kul?.[k]===s.gun-1)continue;if(b>18){const a=(b-14)/86*(MADDE[k]?.agir||k==='alkol'?1:.5)*(k==='tutun'?.5:1);y=Math.max(y,a);s.moral=cl(s.moral-a*13);s.din=cl(s.din-a*11);if(k==='alkol'||k==='eroin')s.saglik=cl(s.saglik-a*2.5)}s.bag[k]=Math.max(0,b-(1.5+s.nit.irade*.32))}
 if(y>.35)o.push(M('Yoksunluk: eller titriyor, sabır kısa.'));s.yok=y;
 const t=sicaklik(s);s.saglik=cl(s.saglik+1.3+(s.din>60?.7:0)+(s.moral>60?.4:0)-(s.su<=0?4:0)-(s.yemek+s.taze<1?4:0)-(t<-6&&!var_(s,'kislik')?1.6:0));
 s.isi=Math.max(0,s.isi-5);if(s.borc>0)s.borc*=1.0035;if(s.takipci>900){const g=Math.round(Math.min(90,s.takipci*.0009));s.para+=g;s.istat.takip=(s.istat.takip||0)+g}
 if(s.kopek)s.kopek.yor=Math.max(0,(s.kopek.yor||0)-40);
 o.forEach(x=>yaz(s,x));if(s.saglik<=0)hastane(s,M('Vücudun faturayı kesti'));return o}

// ---------- ETKİNLİKLER ----------
const KI=['kiyi','kiyitropik','kiyicol'],DA=['dag','and','patagonya','tundra','balmumu'];
export const ETKIN=[
 {id:'balik',ad:'Balık tut',is:'Oltayı at, vurunca çek',b:['kiyi','kiyisoguk','kiyitropik','dag','tayga','tundra','patagonya'],mini:'Balık vurdu',din:8,moral:7},
 {id:'sorf',ad:'Sörf',is:'Tahta kiralık, düşmek bedava',b:KI,para:25,mini:'Dalga geliyor',din:18,moral:13,sg:2,nit:'beden'},
 {id:'dalis',ad:'Tüplü dalış',is:'Aşağıda bildirim yok',b:['kiyitropik'],para:70,din:16,moral:18,nit:'irade'},
 {id:'kano',ad:'Kano',is:'Su, kürek, sessizlik',b:['dag','tayga','tropik','patagonya','kiyisoguk'],para:30,din:16,moral:12,sg:2,nit:'beden'},
 {id:'zirve',ad:'Zirve yürüyüşü',is:'Bacak yanar, kafa susar',b:[...DA,'mesa','orman','sekoya'],din:22,moral:15,sg:3,nit:'beden'},
 {id:'parasut',ad:'Yamaç paraşütü',is:'Karar vermek bir saniye',b:['dag','and','kolonyal','balmumu'],para:120,din:12,moral:23,nit:'irade'},
 {id:'atv',ad:'Kum motoru',is:'Kiralık, sigortalı, toz içinde',b:['col','bozkir','tuz','kiyicol','mesa'],para:45,mini:'Tümsek geliyor',din:14,moral:14,nit:'sokak'},
 {id:'kaplica',ad:'Kaplıca',is:'Dağın kendi duşu',b:['and','mesa','dag'],para:15,din:-20,moral:9,sg:5},
 {id:'gozlem',ad:'Yaban hayatını izle',is:'Dürbün, sabır, termos',b:['orman','sekoya','tayga','tundra','bozkir','pampa','tropik','dag'],din:7,moral:10,nit:'zihin',foto:1},
 {id:'yildiz',ad:'Yıldızları izle',is:'Sadece gece',b:['col','mesa','tuz','tundra','dag','bozkir','and'],gece:1,din:5,moral:13,nit:'zihin'},
 {id:'plaj',ad:'Kumda yat',is:'Hiçbir şey yapma, ustaca',b:KI,din:-14,moral:8,sg:1},
 {id:'spor',ad:'Spor salonu',is:'Ağır demir, hafif kafa',sehir:1,para:8,din:16,moral:4,sg:4,nit:'beden',x:1.5},
 {id:'basket',k:1,ad:'Sokakta basket',is:'Üçe üç, beş dolarına',sehir:1,mini:'Son saniye şutu',din:14,moral:8,sosyal:14,sg:2,nit:'beden'},
 {id:'bilardo',k:1,ad:'Bilardo iddiası',is:'20 $ koy, ya alırsın ya susarsın',sehir:1,aksam:1,mini:'Siyah top',din:4,moral:3,sosyal:8,iddia:20,nit:'sokak'},
 {id:'muzik',ad:'Sokakta müzik',is:'Şapkayı ters çevir',sehir:1,din:10,moral:9,sosyal:12,nit:'karizma',bah:1},
 {id:'kutup',ad:'Kütüphane',is:'Priz, masa, sessizlik',sehir:1,din:5,moral:4,sg:1,nit:'zihin',x:1.4},
 {id:'dovus',ad:'Kafes dövüşü',is:'Kazanırsan 240 $. Kaybedersen diş',sehir:1,gece:1,mini:'Yumruk geliyor',din:26,moral:4,iddia:0,nit:'beden',dovus:1,k:1},
];
export function etkinlikler(s){const d=durak(s),y=yolda(s);return ETKIN.filter(e=>(e.sehir?d.sehir&&!y:e.b.includes(y&&s.km>0?d.biyom:d.biyom))&&(!e.k||s.ayar.karanlik)).map(e=>({...e,engel:s.din<Math.max(8,e.din+4)?M('Çok yorgunsun'):e.gece&&s.slot!==3?M('Gece olsun'):e.aksam&&s.slot<2?M('Akşam açılır'):!e.gece&&!e.aksam&&s.slot===3?M('Gece olmaz'):(e.para||e.iddia||0)>s.para?M('Paran yetmiyor'):(s.etk?.[e.id]===s.gun?M('Bugün yaptın'):'')}))}
// p: mini oyundaki isabet, 0 ile 1 arası
export function etkinlik(s,id,p=rnd(s)){const e=ETKIN.find(x=>x.id===id);if(e.k&&!s.ayar.karanlik)return '';(s.etk??={})[id]=s.gun;if(e.para)s.para-=e.para;s.din=cl(s.din-e.din);let m=e.moral,r='';if(e.nit)kazan(s,e.nit,.32*(e.x||1));s.saglik=cl(s.saglik+(e.sg||0));s.sosyal=cl(s.sosyal+(e.sosyal||0));s.istat.etk=(s.istat.etk||0)+1;
 if(id==='balik'){const n=p>.85?5:p>.5?3:p>.2?1:0;if(n&&s.yemek<40&&s.yemekGun!==s.gun)s.bayrak.balikGun=s.gun;s.yemek=Math.min(40,s.yemek+n);r=n?M('{n} öğünlük balık. Büyüğü kaçtı, her zamanki gibi.',{n}):M('Balık yok. Ama iki saat kimse bir şey sormadı.')}
 else if(e.dovus){const g=p*6+s.nit.beden>7.6;if(g){s.para+=240;m+=12;r=M('Hakem kolunu kaldırdı. 240 $ ve şişmiş bir kaş.')}else{s.saglik=cl(s.saglik-15);m=-5;r=M('Tavanı saydın: on iki lamba. Kaybettin.')}s.isi=cl(s.isi+3)}
 else if(e.iddia){if(p>.5){s.para+=e.iddia;m+=5;r=M('Siyah top girdi. 20 $ ve hafif bir baş selamı.')}else{s.para-=e.iddia;r=M('Siyah top düşünmek için durdu. Girmedi.')}}
 else if(e.bah){const k=Math.round(12+rnd(s)*30+s.nit.karizma*6);s.para+=k;r=M('Şapkada {tutar}, bir düğme ve bir telefon numarası.',{tutar:bedel(k)})}
 else if(e.foto&&rnd(s)<.5){s.para+=40;r=M('Nadir bir kare yakaladın, bir dergi 40 $ verdi.')}
 else if(e.mini){m*=.5+p*.8;r=p>.7?M('Kusursuz an. Kimse çekmedi, sen biliyorsun.'):p>.35?M('Düştün, kalktın, güldün.'):M('Üç kere düştün. Dördüncüyü saymıyoruz.')}
 else r={dalis:M('Yirmi metre aşağıda dünya mavi ve kibar.'),kano:M('Kürek sesi dışında hiçbir şey olmadı.'),zirve:M('Tepede rüzgâr vardı ve kimseye anlatman gerekmedi.'),parasut:M('Ayakların yerden kesildi. Aklın geride kaldı, iyi oldu.'),kaplica:M('Kemiklerin teşekkür etti.'),gozlem:M('Seni fark ettiler, umursamadılar.'),yildiz:M('Birinin adını bilmiyordun, sen koydun.'),plaj:M('Kum her yerde. Her yerde.'),spor:M('Aynadaki adam başını salladı.'),kutup:M('Bir kitap bitirdin, bir priz kazandın.')}[id]||'';
 s.moral=cl(s.moral+m);ilerle(s);yaz(s,M('{baslik}: {sonuc}',{baslik:M(e.ad),sonuc:r}));return r}

// ---------- AMHANE (18+) ----------
export function amhane(s){if(!s.ayar.karanlik)return [];const g=s.slot>=2,ps=x=>s.para<x?M('Paran yetmiyor'):'';const ko=(s.esya.korunma||0)>0;return[
 {id:'icki',ad:M('Bir içki'),is:M('{tutar}, bugün direksiyon biter',{tutar:bedel(MADDE.alkol.fiyat)}),engel:ps(9)},
 {id:'dans',ad:M('Dans et'),is:M('Moral, insan, ter'),engel:s.din<12?M('Bacakların istemiyor'):s.dansGun===s.gun?M('Bu gece yeter'):''},
 {id:'flort',ad:M('Flört et'),is:M('Karizmana kalmış'),engel:s.flortGun===s.gun?M('Bu gece yeter'):''},
 {id:'eslik',ad:M('Ücretli eşlik'),is:M(ko?'{tutar}. Kapı kapanır, perde iner.':'{tutar}. Kapı kapanır, perde iner. Yanında korunma yok.',{tutar:bedel(120)}),engel:s.eslikGun===s.gun?M('Bu gece yeter'):ps(120)},
 {id:'masa',ad:M('Kumar masası'),is:M('21 oyunu. Kasa hep biraz önde'),engel:ps(10)},
 {id:'teklif',ad:M('Masaya gelen teklif'),is:M('Kabul eden de reddeden de burada'),engel:''},
 ].map(x=>({...x,engel:g?x.engel:M('Amhane akşam açılır')}))}
const korunma=s=>{if((s.esya.korunma||0)>0){s.esya.korunma--;return 1}if(rnd(s)<.22){s.saglik=cl(s.saglik-11);s.hasta=s.gun;yaz(s,M('Birkaç gün sonra klinik kapısındaydın. İhmalin adı var, fiyatı da.'),M('Korunmadın'))}return 0};
export const PERDE={flort:'Işıklar söndü. Sabah masada iki kahve, bir de not: “İyi yollar.”',eslik:'Kapı kapandı. Bir saat boyunca yalnız değildin. Sonra yine öyleydin.'};
export function amhaneYap(s,id){if(!s.ayar.karanlik)return '';if(id==='icki')return kullan(s,'alkol');if(id==='dans'){s.dansGun=s.gun;s.din=cl(s.din-9);s.moral=cl(s.moral+9);s.sosyal=cl(s.sosyal+12);kazan(s,'karizma',.25);return M('Kimse seni tanımıyordu. En iyi dansın bu yüzden buydu.')}
 if(id==='flort'){s.flortGun=s.gun;kazan(s,'karizma',.35);if(dene(s,'karizma',8.4)){korunma(s);s.moral=cl(s.moral+17);s.sosyal=cl(s.sosyal+28);s.istat.gonul=(s.istat.gonul||0)+1;yaz(s,M('Amhane’de biriyle tanıştın. Işıklar söndü. Sabah masada iki kahve vardı.'));return '@perde:'+PERDE.flort}s.moral=cl(s.moral-2);s.sosyal=cl(s.sosyal+5);return M('“Karavanda mı yaşıyorsun?” Soru değildi. Ama güzel bir sohbetti.')}
 if(id==='eslik'){s.eslikGun=s.gun;s.para-=120;korunma(s);s.moral=cl(s.moral+9);s.sosyal=cl(s.sosyal+9);s.cokus+=5;s.istat.eslik=(s.istat.eslik||0)+1;yaz(s,M('Ücretli bir gece. İki yetişkin, açık bir anlaşma, kapanan bir kapı.'));return '@perde:'+PERDE.eslik}return ''}
export function sagliklar(s){const y=yolda(s),d=durak(s);return[
 {id:'klinik',ad:M('Klinik'),is:M('120 $, sağlık toparlar'),engel:y||!d.sehir?M('Şehirlerde'):s.saglik>85?M('Gayet iyisin'):s.para<120?M('Paran yetmiyor'):''},
 {id:'destek',ad:M('Destek merkezi'),is:M('Ücretsiz. Bir zaman dilimi, çember olmuş sandalyeler'),engel:y||!d.sehir?M('Şehirlerde'):s.slot===3?M('Gece kapalı'):s.destekGun===s.gun?M('Bugün gittin'):Math.max(0,...Object.values(s.bag))<8?M('Şu an ihtiyacın yok'):''}].filter(x=>s.ayar.karanlik||x.id!=='destek')}
export function saglikYap(s,id){if(id==='klinik'){s.para-=120;s.saglik=cl(s.saglik+34);ilerle(s);yaz(s,M('Klinik. Doktor “iyi gidiyorsun” dedi, “nereye?” diye sormadı.'));return M('Doktor tansiyonuna baktı, haritana baktı, başını salladı.')}
 if(!s.ayar.karanlik)return '';s.destekGun=s.gun;for(const k in s.bag)s.bag[k]*=.7;kazan(s,'irade',.7);s.moral=cl(s.moral+5);s.sosyal=cl(s.sosyal+14);ilerle(s);const r=pick(s,[M('On iki sandalye, bir termos. Kimse yargılamadı. Sıra sana gelince konuştun.'),M('Yanındaki 40 gündür temizmiş. Senin birinci günün de alkışlandı.'),M('“Yarın yine gel,” dediler. Yarın başka şehirdesin. Orada da bir daire vardır.')]);yaz(s,M('Destek merkezi: {sonuc}',{sonuc:r}));return r}

// ---------- SOKAK ----------
export function sokaklar(s){if(!s.ayar.karanlik)return [];const y=yolda(s),d=durak(s);return[
 {id:'yurut',ad:M('Marketten yürüt'),is:M('Yemek bedava, vicdan değil'),engel:y?M('Yolda market yok'):s.yurutGun===s.gun?M('Bugün dikkat çektin'):''},
 {id:'hortum',ad:M('Başkasının deposundan al'),is:M('Gece işi, 18 litre'),engel:y||!d.sehir?M('Şehirlerde'):s.slot!==3?M('Gece işi'):s.hortumGun===s.gun?M('Bu gece yeter'):''},
 {id:'paket',ad:s.paket?M('Paket yolda: {ad}',{ad:M(STOPS[s.paket.h].ad)}):M('Paketi taşı, sorma'),is:s.paket?M('{tutar} teslimatta',{tutar:bedel(s.paket.p)}):M('İki durak sonra ödeme. İçinde ne olduğunu kimse söylemiyor'),engel:s.paket?M('Teslim edince biter'):y||!d.sehir?M('Şehirlerde'):s.durak>=STOPS.length-3?M('Artık kimse kalmadı'):''}]}
export function sokakYap(s,id){if(!s.ayar.karanlik)return '';if(id==='yurut'){s.yurutGun=s.gun;kazan(s,'sokak',.3);if(dene(s,'sokak',5.6)){s.yemek=Math.min(40,s.yemek+4);s.isi=cl(s.isi+8);s.moral=cl(s.moral-2);yaz(s,M('Marketten dört öğün yürüttün.'));return M('Dört öğün, sıfır fiş. Kapıdaki alarm uyuyordu.')}s.isi=cl(s.isi+18);s.para-=60;s.moral=cl(s.moral-7);yaz(s,M('Markette yakalandın. 60 $ ve bir fotoğrafın duvarda.'));return M('“Beyefendi, montunuz konserve gibi ses çıkarıyor.” 60 $ ödedin.')}
 if(id==='hortum'){s.hortumGun=s.gun;kazan(s,'sokak',.4);if(dene(s,'sokak',6.4)){s.yakit=Math.min(van(s).yakitDepo,s.yakit+18);s.isi=cl(s.isi+14);yaz(s,M('Gece başkasının deposundan 18 litre aldın.'));return M('18 litre. Köpek bile bakışlarını kaçırdı.')}s.isi=cl(s.isi+24);s.din=cl(s.din-14);s.saglik=cl(s.saglik-6);yaz(s,M('Depo sahibi uyanıkmış. Koştun.'));return M('Işık yandı. Terlikle koşan bir adam, senden hızlıydı. Az daha.')}
 s.paket={h:s.durak+2,p:Math.round((700+rnd(s)*900)/50)*50};s.isi=cl(s.isi+5);kazan(s,'maske',.3);yaz(s,M('Bir paket aldın. Teslim yeri {ad}, ücret {tutar}.',{ad:M(STOPS[s.paket.h].ad),tutar:bedel(s.paket.p)}));return M('Ağır değil. Tıkırdamıyor. Köpek koklayınca oturdu, bu iyi mi kötü mü bilmiyorsun.')}
export function paketTeslim(s){if(!s.ayar.karanlik)return 0;if(s.paket&&s.durak>=s.paket.h&&!yolda(s)){const p=s.paket.p;s.para+=p;s.isi=cl(s.isi+9);s.paket=null;kazan(s,'sokak',.4);yaz(s,M('Paketi teslim ettin. {tutar}. Kimse isim sormadı.',{tutar:bedel(p)}));return p}return 0}
export const cevirme=s=>s.ayar.karanlik&&rnd(s)<Math.max(0,s.isi-8)/230+(s.paket?.05:0);
export function cevirmeOlay(s){if(!s.ayar.karanlik)return null;return{id:'cevirme',baslik:M('Çevirme'),metin:s.paket?M('Mavi ışıklar. Memur eliyle “sağa çek” yapıyor. Paket yatağın altında, sen de öyle olmak istiyorsun.'):M('Mavi ışıklar. Tarifin elden ele dolaşmış, belli.'),c:[
 {t:M('Sakin kal, konuş'),r:dene(s,'maske',s.paket?7.4:5.4)?(s.isi=cl(s.isi-22),kazan(s,'maske',.6),M('Gülümsedin, havadan konuştun, iyi yolculuklar dedi. Dizlerin üç kilometre sonra titredi.')):(yakala(s),M('Yüzün konuştu, sen sustun. İki gece nezarethane.')),e:{}},
 {t:M('Cezayı öde, kabul et'),r:s.paket?M('Paketi “bulunca” teslim ettin. Ceza ağır ama kapı açık.'):M('Makbuz uzun, sohbet kısa. Temizlendin.'),e:{para:-(s.paket?420:160)},son:s=>{s.isi=cl(s.isi-45);s.paket=null}},
 {t:M('Gaza bas'),r:dene(s,'sokak',8.2)?(s.isi=cl(s.isi+8),M('Bir karavanla kaçtın. Bunu kimseye anlatamayacaksın, inanmazlar.')):(yakala(s),M('Karavanla kaçılmaz. Artık bunu biliyorsun.')),e:{motor:-12,lastik:-10}}]}}
function yakala(s){s._yak=1}
export function yakalandi(s){if(!s.ayar.karanlik)return ;if(!s._yak)return;s._yak=0;s.gun+=2;s.slot=0;s.para-=220;s.paket=null;s.isi=10;s.moral=cl(s.moral-14);s.din=cl(s.din-10);s.istat.nezaret=(s.istat.nezaret||0)+1;yaz(s,M('İki gece nezarethane, 220 $ ceza. Karavan otoparkta seni bekledi.'),M('Aranıyordun'))}

// ---------- 21 OYUNU ----------
const deger=h=>{let t=0,a=0;for(const k of h){t+=k.d===1?11:Math.min(10,k.d);if(k.d===1)a++}while(t>21&&a--)t-=10;return t};
const kart=s=>({d:1+Math.floor(rnd(s)*13),r:Math.floor(rnd(s)*4)});
export const el21=deger;
export function masaAc(s,b){if(!s.ayar.karanlik)return null;s.para-=b;s.bag.kumar=cl((s.bag.kumar||0)+1.4);const m={b,o:[kart(s),kart(s)],k:[kart(s),kart(s)],bit:0};if(deger(m.o)===21)masaBit(s,m);return m}
export function masaCek(s,m){m.o.push(kart(s));if(deger(m.o)>21)masaBit(s,m)}
export function masaBit(s,m){if(m.bit)return;m.bit=1;const o=deger(m.o);if(o<=21)while(deger(m.k)<17)m.k.push(kart(s));const k=deger(m.k);const bj=o===21&&m.o.length===2;m.g=o>21?0:k>21||o>k?(bj?2.5:2):o===k?1:0;const g=Math.round(m.b*m.g);s.para+=g;s.istat.kumar=(s.istat.kumar||0)+g-m.b;s.moral=cl(s.moral+(m.g>1?4:m.g===1?0:-3));m.y=o>21?M('{n}. Battın.',{n:o}):m.g>1?k>21?M('Elin {n}. Kasa battı. {tutar} kâr.',{n:o,tutar:bedel(g-m.b)}):M('Sen {n}, kasa {kasa}. {tutar} kâr.',{n:o,kasa:k,tutar:bedel(g-m.b)}):m.g===1?M('Berabere. Paran geri.'):M('Kasa {n}. Kasa her zaman biraz önde.',{n:k})}

// ---------- BANKA, SOSYAL ----------
export const limit=s=>s.mod==='hayal'?20000:6000;
export function kredi(s,n){if(n>0){const a=Math.min(n,Math.floor(limit(s)-s.borc));if(a<100)return M('Limitin doldu');s.borc+=a;delete s.istat.borcsuz;s.para+=a;yaz(s,M('{tutar} kredi çektin.',{tutar:bedel(a)}));return M('{tutar} hesabında. Banka da artık yolculuğa dahil.',{tutar:bedel(a)})}const o=Math.min(s.borc,Math.max(0,s.para),-n);if(o<1)return M('Ödenecek bir şey yok');s.borc-=o;if(s.borc<1)s.borc=0;s.para-=o;return s.borc?M('{tutar} ödendi.',{tutar:bedel(o)}):M('Borç bitti. Hafifledin, tartıya gerek yok.')}
const YORUM=[M('“kardeşim ofisten izliyorum, ağlıyorum”'),M('“tuvalet nasıl peki, gerçekçi olalım”'),M('“köpeğe selam, sana değil”'),M('“bu filtre mi” (değil)'),M('“abi konum”'),M('“ben de bırakıcam işi (6. yıl)”'),M('“yakıt ne kadar yakıyor tam olarak”'),M('“annen biliyor mu”'),M('“efsane kare”'),M('“karavan kaç para, dm”'),M('“dönme sakın”'),M('“üşümüyor musun”')];
export function paylas(s){const d=durak(s),yeni=!(s.pay??={})[s.durak];s.pay[s.durak]=1;s.payGun=s.gun;const g=Math.round((25+rnd(s)*90+s.takipci*(.012+rnd(s)*.035)/(1+s.takipci/25000))*(yeni?1.5:.6)*(.7+s.nit.karizma*.09)*(rnd(s)<.05?9:1));s.takipci+=g;s.moral=cl(s.moral+3);hayalBak(s);kazan(s,'karizma',.12);s.akis.unshift({g:s.gun,d:s.durak,t:pick(s,[M('{ad}. Dönüş yok.',{ad:M(d.ad)}),M('Ofis manzarası, bugünlük.'),M('Kahve, köpek, ufuk. Sıra önemli.'),M('Harita bitene kadar.'),M('Bugün kimseye cevap vermedim. Bu dahil.')]),b:Math.round(g*2.4+s.takipci*.03),y:[pick(s,YORUM),pick(s,YORUM)]});s.akis.length=Math.min(12,s.akis.length);return M('+{n} takipçi. {yorum}',{n:g,yorum:pick(s,YORUM)})}
export const paylasEngel=s=>s.payGun===s.gun?M('Bugün paylaştın'):!var_(s,'internet')||!s.internet?M('Uydu internet açık olmalı'):s.aku<100?M('Akü bitik'):'';
