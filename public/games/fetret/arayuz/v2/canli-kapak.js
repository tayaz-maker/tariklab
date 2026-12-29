// FETRET arayüz v2: açılış kapağının canlı hâli (K-142). Resim aynı resimdir; bulutlar yavaşça sürüklenir, dört ordunun
// sancakları dalgalanır, ufuktaki ışık ve otağın feneri soluklanır, ovadan ince bir pus geçer. Alternatif Tarih'in üstünde
// durulunca gün batımı soğuk bir şafağa döner. Başka hareket (yaprak, kıvılcım, parçacık) yoktur.
//
// Yalnız gerçek ekran kartında ve "az hareket" istenmemişken çalışır; ilk karelerde yetişemezse kendini kapatır ve duran
// resim kalır (o da stil dosyasındaki geçişle şafağa döner). Saniyede en çok 30 kare çizer; sekme gizliyken, şehzade
// seçiminde ve oyun başlayınca çizmez, ekrandan kalkınca ekran kartı belleğini geri verir.

const KARE_ARASI = 1000 / 30 - 2;
/** Bir kare ortalama bu kadar (ms) gecikirse cihaz yetişemiyordur. */
const YAVAS = 60;
const EN_COK_PIKSEL = 2.4e6;

/** Resimdeki sancaklar (1600x900): [direk, üst, en, boy]; kumaş direkten sola uçar. */
const SANCAKLAR = [
  [117, 361, 27, 30], [198, 358, 17, 20], [218, 366, 21, 22], [511, 350, 29, 32], [557, 364, 19, 22],
  [1117, 400, 19, 20], [1145, 404, 13, 13], [1188, 398, 17, 16], [1212, 398, 11, 16],
  [1407, 358, 27, 32], [1444, 352, 32, 36], [1465, 370, 12, 14], [1479, 374, 9, 16], [1499, 370, 18, 22],
];

const KOSE = "attribute vec2 a;varying vec2 u;void main(){u=a*vec2(.5,-.5)+.5;gl_Position=vec4(a,0.,1.);}";
const PARCA = `precision highp float;
varying vec2 u;
uniform sampler2D r;
uniform vec4 k;
uniform float t, s;
uniform vec4 b[${SANCAKLAR.length}];
float kar(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gur(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kar(i),kar(i+vec2(1,0)),f.x),mix(kar(i+vec2(0,1)),kar(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=k.xy+u*k.zw;
  // Sancaklar: direkte sabit, uçta oynar.
  if(p.y>.375&&p.y<.475)for(int i=0;i<${SANCAKLAR.length};i++){
    vec4 q=b[i];float d=(q.x-p.x)/q.z,y=(p.y-q.y)/q.w-.5;
    if(d>0.&&d<1.2&&abs(y)<.95){
      float m=smoothstep(1.2,.9,d)*smoothstep(.95,.6,abs(y))*d,f=float(i)*1.7;
      p+=vec2(cos(d*4.2-t*4.4+f)*.09*q.z,sin(d*5.4-t*5.6+f)*.17*q.w)*m;
    }
  }
  // Bulutlar: iki evreli akış; her nokta yerinde kalır ama gök hep aynı yöne sürüklenir görünür.
  float gok=smoothstep(.345,.2,p.y);
  vec3 c=texture2D(r,p).rgb;
  if(gok>0.){
    vec2 y=vec2(.7+.7*gur(p*vec2(3.,7.)),.05)*.03*gok;
    float f=fract(t*.021),g=fract(t*.021+.5);
    c=mix(texture2D(r,p-y*(f-.5)).rgb,texture2D(r,p-y*(g-.5)).rgb,abs(f*2.-1.));
  }
  // Ufuk ışığı, fener ve ovadaki pus.
  float gun=exp(-dot((p-vec2(.628,.35))*vec2(3.4,9.),(p-vec2(.628,.35))*vec2(3.4,9.)));
  c*=1.+gun*(.07+.07*sin(t*.42));
  vec2 z=(p-vec2(.306,.845))*vec2(11.,8.);
  c+=vec3(1.,.52,.18)*exp(-dot(z,z))*(.075+.05*sin(t*2.3)*sin(t*3.7+1.)+.03*sin(t*7.1));
  float pus=smoothstep(.37,.44,p.y)*smoothstep(.62,.47,p.y)*gur(vec2(p.x*4.-t*.05,p.y*17.+t*.012))*gur(vec2(p.x*9.-t*.08,p.y*30.));
  c=mix(c,vec3(.93,.72,.5),pus*.26*(1.-s*.4));
  // Şafak: aynı ova, soğuk ışık.
  float l=dot(c,vec3(.3,.56,.14));
  vec3 e=mix(vec3(.018,.04,.075),mix(vec3(.23,.36,.47),vec3(.93,.96,.93),smoothstep(.34,.86,l)),smoothstep(.0,.5,l));
  c=mix(c,mix(e,c*vec3(.62,.86,1.08),.22),s);
  // Tuval dokusu: büyütülen resmin yumuşaklığını örter.
  c+=(kar(gl_FragCoord.xy*.013)-.5)*.022;
  gl_FragColor=vec4(c,1.);
}`;

/** Yazılım çizicisi (sanal makine, uzak masaüstü, sınama tarayıcısı) duran resimle kalır. */
function kartliMi(gl) {
  const bilgi = gl.getExtension("WEBGL_debug_renderer_info");
  const ad = String(gl.getParameter(bilgi ? bilgi.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(ad);
}

/**
 * `resim`: kapağın <img> ögesi. Dönen: { kok, calis(acik), safak(acik) }. Çalışamıyorsa tuval gizli kalır.
 * `zorla`: yazılım çizicisinde de çalışır (`?canli=1`, yalnız sınama için).
 */
export function canliKapakKur(resim, { zorla = false } = {}) {
  const kok = document.createElement("canvas");
  kok.className = "v2-kapak-canli";
  kok.hidden = true;
  const azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");
  let gl = null;
  let yer = null;
  let acik = false;
  let kare = 0;
  let son = 0;
  let t = 0;
  let safak = 0;
  let safakHedef = 0;
  let boy = "";
  const gecikmeler = [];

  function hazirla() {
    gl = kok.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl || !(zorla || kartliMi(gl))) return false;
    const golge = (tur, metin) => {
      const g = gl.createShader(tur);
      gl.shaderSource(g, metin);
      gl.compileShader(g);
      return g;
    };
    const p = gl.createProgram();
    gl.attachShader(p, golge(gl.VERTEX_SHADER, KOSE));
    gl.attachShader(p, golge(gl.FRAGMENT_SHADER, PARCA));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const kose = gl.getAttribLocation(p, "a");
    gl.enableVertexAttribArray(kose);
    gl.vertexAttribPointer(kose, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, resim);
    for (const [a, d] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, d);
    yer = Object.fromEntries(["k", "t", "s"].map((ad) => [ad, gl.getUniformLocation(p, ad)]));
    gl.uniform4fv(gl.getUniformLocation(p, "b"), SANCAKLAR.flatMap(([x, y, w, h]) => [x / 1600, y / 900, w / 1600, h / 900]));
    return true;
  }

  /** Tuvalin boyu ve resmin kırpılışı: <img>'in object-fit: cover ve object-position değerleriyle aynı. */
  function boyutla() {
    const [w, h] = [kok.clientWidth, kok.clientHeight];
    const olcek = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(EN_COK_PIKSEL / Math.max(1, w * h)));
    const yeni = `${w}x${h}@${olcek}`;
    if (yeni === boy || !w || !h) return;
    boy = yeni;
    kok.width = Math.round(w * olcek);
    kok.height = Math.round(h * olcek);
    gl.viewport(0, 0, kok.width, kok.height);
    const [px, py] = getComputedStyle(resim).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    const oran = resim.naturalWidth / resim.naturalHeight;
    const [ex, ey] = w / h > oran ? [1, oran / (w / h)] : [w / h / oran, 1];
    gl.uniform4f(yer.k, (1 - ex) * px, (1 - ey) * py, ex, ey);
  }

  function birak() {
    acik = false;
    yer = null;
    cancelAnimationFrame(kare);
    kok.removeEventListener("webglcontextlost", birak);
    document.removeEventListener("visibilitychange", surdur);
    azHareket.removeEventListener("change", surdur);
    kok.hidden = true;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    gl = null;
  }

  function ciz(an) {
    if (!kok.isConnected) return birak();
    kare = requestAnimationFrame(ciz);
    const gecen = an - son;
    if (gecen < KARE_ARASI) return;
    son = an;
    if (gecen < 1000) {
      // Isınan ilk beş kare sayılmaz; sonraki on beşinin ortancası yavaşsa resim durağan kalır.
      if (gecikmeler.length < 20 && gecikmeler.push(gecen) === 20 && !zorla && gecikmeler.slice(5).sort((a, b) => a - b)[7] > YAVAS) return birak();
      t += Math.min(gecen, 100) / 1000;
      safak += (safakHedef - safak) * (1 - Math.exp(-gecen / 260));
    }
    boyutla();
    gl.uniform1f(yer.t, t);
    gl.uniform1f(yer.s, safak);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    kok.hidden = false;
  }

  function surdur() {
    cancelAnimationFrame(kare);
    if (!yer) return;
    const az = azHareket.matches || document.documentElement.dataset.hareket === "az";
    if (az) kok.hidden = true;
    else if (acik && !document.hidden) {
      son = performance.now();
      kare = requestAnimationFrame(ciz);
    }
  }

  const kur = () => {
    if (!kok.isConnected || azHareket.matches || document.documentElement.dataset.hareket === "az" || gl) return;
    if (!hazirla()) return birak();
    kok.addEventListener("webglcontextlost", birak, { once: true });
    document.addEventListener("visibilitychange", surdur);
    azHareket.addEventListener("change", surdur);
    surdur();
  };
  // Resim inip çözülünce, ilk boyama bittikten sonra kurulur: açılışı geciktirmez.
  resim
    .decode()
    .then(() => setTimeout(kur, 60))
    .catch(() => {});

  return {
    kok,
    birak,
    calis(evet) {
      acik = evet;
      surdur();
    },
    safak(evet) {
      safakHedef = evet ? 1 : 0;
    },
  };
}
