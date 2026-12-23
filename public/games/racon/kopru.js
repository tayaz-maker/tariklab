// Racon Manager · köprü: motor ile canlı mahalle ve hareketler arasında.
//
// The engine only says what is true (which screen, which street, which step of a
// job). This file decides whether the 3D block can run here, loads it after the
// page is usable, keeps a still picture until then, falls back to the plain map
// when it cannot, and plays the short motions. Nothing here touches the save;
// the only thing stored is how the player likes to look at the block.
(function () {
  "use strict";
  var ANAHTAR = "tariklab::racon:gorunum";
  var ANIME = "/vendor/anime/anime-5.1.0-racon.min.mjs";
  var tercih = {};
  try {
    tercih = JSON.parse(localStorage.getItem(ANAHTAR) || "{}") || {};
  } catch {
    tercih = {};
  }
  var durum = "bekliyor"; // bekliyor · yukleniyor · hazir · kapali
  var m = null;
  var an = null;
  var son = null;
  var tur = 0;
  var yavas = false; // drawn by the processor, not by a graphics card
  var oynayan = null;
  var degisti = function () {};
  var secildi = function () {};

  function yaz() {
    try {
      localStorage.setItem(ANAHTAR, JSON.stringify(tercih));
    } catch {
      // private window or full storage: the choice lasts for this visit
    }
  }
  function az() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  /** Can this device draw the block at a sane speed? Software WebGL says no, unless the player asks for it. */
  function uygun() {
    yavas = false;
    if (tercih.kip === "sade") return false;
    var n = window.navigator || {};
    var zorla = tercih.kip === "canli";
    if (!zorla && ((n.connection && n.connection.saveData) || (n.deviceMemory && n.deviceMemory <= 1))) return false;
    try {
      var g = document.createElement("canvas").getContext("webgl2", zorla ? {} : { failIfMajorPerformanceCaveat: true });
      if (!g) return false;
      // some browsers hand out software WebGL without the warning asked for above
      var d = g.getExtension("WEBGL_debug_renderer_info");
      var ad = d ? String(g.getParameter(d.UNMASKED_RENDERER_WEBGL)) : "";
      var b = g.getExtension("WEBGL_lose_context");
      if (b) b.loseContext();
      yavas = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(ad);
      return zorla || !yavas;
    } catch {
      return false;
    }
  }
  function kutu() {
    return document.getElementById("mahalle");
  }
  function kapat(sebep) {
    tur += 1;
    if (m) {
      var eski = m;
      m = null;
      try {
        eski.kapat();
      } catch {
        // a lost graphics context cannot be tidied up any further
      }
    }
    oynayan = null;
    durum = sebep;
    var k = kutu();
    if (k) k.removeAttribute("data-hazir");
    isaretle(false);
  }
  /* The surface says which renderer is drawing, as the plain map does. */
  function isaretle(acik) {
    var kap = document.getElementById("mh-kap");
    if (!kap) return;
    kap.classList.toggle("rm-surface", acik);
    if (acik) kap.setAttribute("data-renderer", "3b");
    else kap.removeAttribute("data-renderer");
  }
  function basla() {
    if (durum !== "bekliyor") return;
    if (!uygun()) {
      durum = "kapali";
      degisti();
      return;
    }
    durum = "yukleniyor";
    var benim = ++tur;
    import("./mahalle.js")
      .then(function (mod) {
        return mod.ac({
          kap: document.getElementById("mh-kap"),
          tercih: { saat: tercih.saat || "akar", yavas: yavas },
          iptal: function () { return benim !== tur; },
          olay: function (ad, deger) {
            if (ad === "kayip") {
              m = null;
              kapat("kapali");
              degisti();
            } else secildi(ad, deger);
          },
        });
      })
      .then(function (api) {
        if (!api) return;
        if (benim !== tur) {
          api.kapat();
          return;
        }
        m = api;
        an = an || api.anime;
        durum = "hazir";
        isaretle(true);
        if (son) ver(son);
        // the still picture leaves once the first real frame is on screen
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            var k = kutu();
            if (m && k) k.setAttribute("data-hazir", "1");
          });
        });
        degisti();
      })
      .catch(function (e) {
        if (benim !== tur) return;
        if (window.console) console.warn("Racon: canlı mahalle açılamadı, sade harita kullanılıyor.", e && e.message);
        kapat("kapali");
        degisti();
      });
  }

  /* A job is acted out; an order is shown before the crew moves on. */
  function sahneVer(s) {
    if (!m) return;
    if (!s) {
      if (oynayan) {
        clearTimeout(oynayan.zaman);
        oynayan = null;
        m.sinemaKapat();
      }
      return;
    }
    if (!oynayan || oynayan.no !== s.no) {
      if (oynayan) {
        clearTimeout(oynayan.zaman);
        m.sinemaKapat();
      }
      oynayan = { no: s.no, adim: null, say: s.say || 0, zaman: 0 };
      if (s.tur === "randevu") m.randevuAc({ tarz: s.tarz, ekip: s.ekip, rakip: 4 });
      else m.sinemaAc({ sokak: s.sokak, ekip: s.ekip });
    }
    var o = oynayan;
    if (s.tur === "randevu") {
      var a = s.adim + (s.karar || "");
      if (o.adim !== a) {
        o.adim = a;
        m.randevuAdim(s.adim, s.karar);
      }
      return;
    }
    if ((s.say || 0) > o.say) {
      o.say = s.say;
      clearTimeout(o.zaman);
      m.sinemaAdim(o.adim || s.adim, s.emir);
      o.zaman = setTimeout(function () {
        o.zaman = 0;
        if (oynayan !== o || !m) return;
        o.adim = o.sonraki || s.adim;
        m.sinemaAdim(o.adim, s.emir === "cekil" && o.adim === "tepki" ? "cekil" : null);
      }, s.emir === "ates" ? 1500 : 1050);
      o.sonraki = s.adim;
      return;
    }
    o.sonraki = s.adim;
    if (!o.zaman && o.adim !== s.adim) {
      o.adim = s.adim;
      m.sinemaAdim(s.adim, null);
    }
  }
  function ver(g) {
    m.guncelle(g);
    sahneVer(g.sahne);
  }

  /* ------------------------------------------------------------- motions */
  function anime(calis) {
    if (az()) return;
    if (an) {
      calis(an);
      return;
    }
    import(ANIME).then(function (x) { an = an || x; }).catch(function () {});
  }
  var EGRI = "cubicBezier(.2,.8,.2,1)";
  function giris(kok) {
    if (!kok) return;
    anime(function (A) {
      var h = kok.querySelector(".ust h1, .harita-bas h1");
      if (h) A.waapi.animate(h, { transform: ["translateY(28px)", "translateY(0)"], opacity: [0, 1], duration: 420, ease: EGRI });
      var kart = Array.prototype.slice.call(kok.querySelectorAll(".govde .card, .govde .zarf, .govde .kagit, .govde .adam-kap, .govde .cell, .harita-sag > *")).slice(0, 14);
      if (kart.length) A.waapi.animate(kart, { transform: ["translateY(16px)", "none"], opacity: [0, 1], duration: 340, delay: A.stagger(28), ease: EGRI });
    });
  }
  function kagit(el) {
    if (!el) return;
    anime(function (A) {
      A.waapi.animate(el, { transform: ["translateY(26px) rotate(-1.6deg)", "none"], opacity: [0, 1], duration: 340, ease: EGRI });
      var d = el.querySelector(".kaset");
      if (d) A.waapi.animate(d, { transform: ["rotate(7deg) scale(1.9)", "rotate(7deg) scale(1)"], opacity: [0, 0.82], delay: 220, duration: 190, ease: "in(3)" });
    });
  }
  function yaprak(gunAd, no, alt) {
    var app = document.getElementById("app");
    if (!app || az()) return;
    anime(function (A) {
      var eski = app.querySelector(".yaprak");
      if (eski) eski.remove();
      var y = document.createElement("div");
      y.className = "yaprak";
      y.setAttribute("aria-hidden", "true");
      var b = document.createElement("b");
      b.textContent = alt;
      var s = document.createElement("strong");
      s.textContent = no;
      var g = document.createElement("span");
      g.textContent = gunAd;
      y.append(b, s, g);
      app.appendChild(y);
      A.waapi.animate(y, {
        transform: ["translateY(-26px) rotate(-3deg)", "translateY(0) rotate(0deg)", "translateY(0) rotate(0deg)", "translateY(150px) rotate(14deg)"],
        opacity: [0, 1, 1, 0],
        duration: 1250,
        ease: "inOut(2)",
        onComplete: function () { y.remove(); },
      });
    });
  }
  function belir(els, aralik) {
    var l = Array.prototype.slice.call(els || []);
    if (!l.length) return;
    anime(function (A) {
      A.waapi.animate(l, { opacity: [0, 1], transform: ["translateY(14px)", "none"], duration: 520, delay: A.stagger(aralik || 90), ease: EGRI });
    });
  }

  window.addEventListener("pagehide", function () {
    if (durum === "hazir" || durum === "yukleniyor") kapat("bekliyor");
  });
  window.addEventListener("pageshow", function (e) {
    if (e.persisted && durum === "bekliyor") basla();
  });

  window.RaconMahalle = {
    acik: function () { return durum === "hazir" || durum === "yukleniyor" || durum === "bekliyor"; },
    hazir: function () { return durum === "hazir"; },
    durum: function () { return durum; },
    basla: basla,
    dinle: function (d, s) { degisti = d; secildi = s; },
    guncelle: function (g) {
      son = g;
      if (m) ver(g);
    },
    kumanda: function (ad) { if (m) m.kumanda(ad); },
    durak: function (ad) { if (m) m.durak(ad); },
    saat: function () { return tercih.saat || "akar"; },
    saatSec: function (s) {
      tercih.saat = s;
      yaz();
      if (m) m.saat(s);
    },
    kip: function (k) {
      tercih.kip = k;
      yaz();
      kapat(k === "sade" ? "kapali" : "bekliyor");
      if (k !== "sade") basla();
    },
    gunGecir: function () { if (m && !oynayan) m.gunGecir({ sure: 1500 }); },
    giris: giris,
    kagit: kagit,
    yaprak: yaprak,
    belir: belir,
    olcum: function () { return m ? m.olcum() : null; },
    _: function () { return m; },
  };

  // the page first, the block right after
  var baslat = function () {
    if (window.requestIdleCallback) window.requestIdleCallback(basla, { timeout: 1500 });
    else setTimeout(basla, 300);
  };
  if (document.readyState === "complete") baslat();
  else window.addEventListener("load", baslat);
})();
