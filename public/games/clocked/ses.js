'use strict';
/* CLOCKED — ses: hepsi WebAudio ile kodla üretilir. */
const Ses = {
  ac: null, ana: null, filt: null, acik: true, n: 0,
  basla() {
    if (!SADE && !this.acik) return; // Kapalıysa ses hiç kurulmaz.
    if (this.ac) { this.ac.resume?.(); return; }
    try {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      const ac = this.ac = new A(); this.filt = ac.createBiquadFilter(); this.filt.type = 'lowpass'; this.filt.frequency.value = 9000;
      this.ana = ac.createGain(); this.ana.gain.value = this.acik ? .5 : 0; this.filt.connect(this.ana); this.ana.connect(ac.destination);
      const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.gur = b;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = this.yagmurG = ac.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = .4; g.gain.value = .05; s.connect(f); f.connect(g); g.connect(this.filt); s.start();
      this.muzT = ac.currentTime + .3; this.muzI = 0; this.muzG = ac.createGain(); this.muzG.gain.value = .5; this.muzG.connect(this.filt);
      if (!SADE) Miks.kur(this);
    } catch (e) { this.ac = null; }
  },
  sus(v) { this.acik = !v; if (this.ana) this.ana.gain.setTargetAtTime(v ? 0 : .5, this.ac.currentTime, .012); },
  bogukluk(k) { if (!this.ac || this.sonK === k) return; this.sonK=k; this.filt.frequency.setTargetAtTime(k ? 1000 : 9000, this.ac.currentTime, .4); },
  yagmur(v) { if (this.ac) this.yagmurG.gain.setTargetAtTime(v * (SADE ? .07 : .041), this.ac.currentTime, .6); },
  ton(f, s, v = .1, t = 'square', kay = 0, g = 0, hedef) {
    if (!this.ac) return; const a = this.ac, o = a.createOscillator(), G = a.createGain(), z = a.currentTime + g;
    o.type = t; o.frequency.setValueAtTime(f, z); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + kay), z + s);
    G.gain.setValueAtTime(0, z); G.gain.linearRampToValueAtTime(v, z + .005); G.gain.exponentialRampToValueAtTime(.0005, z + s); o.connect(G); G.connect(hedef || this.filt); o.start(z); o.stop(z + s + .02);
  },
  hisir(s, v = .1, f = 1500, g = 0) { if (!this.ac) return; const a = this.ac, b = a.createBufferSource(), F = a.createBiquadFilter(), G = a.createGain(), z = a.currentTime + g; b.buffer = this.gur; F.type = 'bandpass'; F.frequency.value = f; G.gain.setValueAtTime(v, z); G.gain.exponentialRampToValueAtTime(.0005, z + s); b.connect(F); F.connect(G); G.connect(this.filt); b.start(z, Math.random() * 2); b.stop(z + s); },
  tik() { this.ton(this.n++ % 2 ? 1900 : 1500, .025, .05, 'square'); },
  kalp() { if (!SADE) return Tini.kalp(); this.ton(62, .16, .5, 'sine', -24); this.ton(54, .2, .4, 'sine', -20, .17); },
  ode() { if (!SADE) return Tini.para(false); for (let i = 0; i < 7; i++) this.ton(1300 - i * 120, .05, .06, 'square', 0, i * .045); },
  al() { if (!SADE) return Tini.para(true); for (let i = 0; i < 7; i++) this.ton(500 + i * 130, .06, .06, 'square', 0, i * .045); },
  sec() { this.ton(720, .04, .05); }, gez() { this.ton(420, .03, .03); }, yaz() { this.ton(300 + Math.random() * 90, .018, .018); },
  kapi() { this.hisir(.18, .25, 400); this.ton(1250, .3, .05, 'sine', 0, .05); this.ton(1670, .35, .04, 'sine', 0, .12); },
  paket() { this.ton(660, .07, .08); this.ton(990, .1, .08, 'square', 0, .07); },
  carp() { if (!SADE) return Tini.carp(); this.hisir(.2, .5, 300); this.ton(130, .2, .3, 'sawtooth', -70); },
  korna() { this.ton(520, .16, .05, 'sawtooth'); this.ton(430, .16, .05, 'sawtooth'); },
  siren() { if (!SADE) return Tini.siren(); for (let i = 0; i < 4; i++) { this.ton(700, .18, .08, 'square', 300, i * .4); this.ton(1000, .18, .08, 'square', -300, i * .4 + .2); } },
  vur(iyi) { iyi ? (this.ton(880, .07, .1), this.hisir(.05, .2, 3000)) : (this.ton(150, .14, .2, 'sawtooth', -60)); },
  etiket() { for (let i = 0; i < 9; i++) this.hisir(.03, .25, 2600, i * .06); },
  yazici() { for (let i = 0; i < 5; i++) this.hisir(.025, .16, 3400, i * .035); },
  tramvay() { if (!SADE) Tini.tramvay(); },
  duz() { if (!SADE) return Tini.duz(); if (!this.ac) return; this.ton(960, 3.2, .12, 'sine', 0, 0, this.ana); },
  can() { [880, 1108, 1318].forEach((f, i) => this.ton(f, 1.6, .07, 'sine', 0, i * .16)); },
  /* Hicaz makamına yaslanan ağır bir bas yürüyüşü */
  muzik(gerilim, cal) {
    if (!SADE) return Miks.oyna(cal);
    if (!this.ac || !cal) { if (this.ac) this.muzT = Math.max(this.muzT, this.ac.currentTime + .1); return; }
    const hz = [0, 1, 4, 5, 7, 8, 10], kal = [0, null, 0, 2, 1, null, 0, null, 3, null, 2, 1, 0, null, null, 4];
    if (this.muzT < this.ac.currentTime) this.muzT = this.ac.currentTime + .05;
    while (this.muzT < this.ac.currentTime + .15) {
      const i = this.muzI++, g = this.muzT - this.ac.currentTime, k = kal[i % 16], ok = i >> 4;
      if (k !== null) this.ton(55 * 2 ** ((hz[k] + (ok % 4 === 3 ? 5 : 0)) / 12), .34, .2, 'triangle', 0, g, this.muzG);
      if (i % 4 === 2) this.hisir(.03, .04, 5200, g); if (i % 8 === 0) this.ton(48, .14, .22, 'sine', -16, g, this.muzG);
      if (ok % 4 > 1 && i % 2 === 0 && (i * 7 + ok) % 5 < 2) this.ton(440 * 2 ** (hz[(i * 3 + ok) % 7] / 12), .5, .022, 'sawtooth', 0, g, this.muzG);
      this.muzT += gerilim ? .19 : .25;
    }
  },
};
