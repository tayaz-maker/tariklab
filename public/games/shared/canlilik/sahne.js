/* TarikLab canlılık — living scenes.
 *
 * Procedural, code-drawn backdrops that the liveliness engine (motor.js) mounts
 * behind a game's own header or card. Each scene follows the state the game's
 * HUD shows (season, weather, hour, population, police heat…), keeps a cached
 * still layer and animates only what moves (smoke, people, cars, lights,
 * weather). All art is drawn here; there are no image files.
 *
 * A scene is a function (g, w, h, t, s, mem) => speakers, where g is a 2D
 * context in CSS pixels, t the time in seconds, s the state object from the
 * game's profile and mem a per-scene memory object. It returns the points
 * (in CSS pixels) where people stand, so speech bubbles can come from them. */
(function (W) {
  "use strict";
  const C = W && W.TarikCanlilik;
  if (!C || !C.registerScene) return;

  // ------------------------------------------------------------------ helpers
  function rng(seed) {
    let a = seed >>> 0 || 1;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const wrap = (v, m) => ((v % m) + m) % m;

  function layer(mem, key, w, h, draw) {
    if (mem.key === key && mem.still) return mem.still;
    const dpr = mem.dpr || 1;
    const canvas = mem.still || document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    draw(g);
    mem.still = canvas;
    mem.key = key;
    return canvas;
  }

  function gradient(g, x0, y0, x1, y1, stops) {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([at, color]) => gr.addColorStop(at, color));
    return gr;
  }

  function skyColors(phase, wet, season) {
    if (phase === "night") return wet ? ["#0b1018", "#1c2430"] : ["#060b1a", "#1d2b4a"];
    if (phase === "dusk") return wet ? ["#4a4f5c", "#9a8f86"] : ["#3c4a7a", "#f0a35e"];
    if (phase === "dawn") return wet ? ["#5a6270", "#a9a6a0"] : ["#6f86b8", "#f6c999"];
    if (wet) return ["#7d8893", "#c3c8cc"];
    if (season === "winter") return ["#a9bccb", "#eef1f3"];
    if (season === "autumn") return ["#9fb4c8", "#f1e4cc"];
    return ["#7fb3dc", "#e6f0ec"];
  }

  function stars(g, w, h, t, seed, count, alpha) {
    const r = rng(seed);
    for (let i = 0; i < count; i += 1) {
      const x = r() * w;
      const y = r() * h * 0.55;
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.6 + r() * 1.4) + i));
      g.globalAlpha = alpha * tw;
      g.fillStyle = "#fff";
      g.fillRect(x, y, r() < 0.15 ? 1.6 : 1, r() < 0.15 ? 1.6 : 1);
    }
    g.globalAlpha = 1;
  }

  function moon(g, x, y, r, wet) {
    g.save();
    g.globalAlpha = wet ? 0.25 : 0.9;
    const halo = g.createRadialGradient(x, y, r * 0.6, x, y, r * 4);
    halo.addColorStop(0, "rgba(255,244,214,0.35)");
    halo.addColorStop(1, "rgba(255,244,214,0)");
    g.fillStyle = halo;
    g.beginPath();
    g.arc(x, y, r * 4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f6efd8";
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = wet ? 0.2 : 0.75;
    g.fillStyle = "#1d2b4a";
    g.beginPath();
    g.arc(x + r * 0.45, y - r * 0.2, r * 0.92, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function sun(g, x, y, r, color) {
    const glow = g.createRadialGradient(x, y, r * 0.5, x, y, r * 5);
    glow.addColorStop(0, color);
    glow.addColorStop(1, "rgba(255,240,200,0)");
    g.fillStyle = glow;
    g.beginPath();
    g.arc(x, y, r * 5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fff4cf";
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  function ridge(g, w, h, base, amp, seed, color, steps) {
    const r = rng(seed);
    const n = steps || 9;
    const pts = [];
    for (let i = 0; i <= n; i += 1) pts.push([(i / n) * w, base - amp * (0.35 + r() * 0.65)]);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(0, pts[0][1]);
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      g.quadraticCurveTo(x0 + (x1 - x0) * 0.5, Math.min(y0, y1) - amp * 0.25, x1, y1);
    }
    g.lineTo(w, h);
    g.closePath();
    g.fill();
    return pts;
  }

  function rainDrops(g, w, h, t, count, color, wind) {
    g.strokeStyle = color;
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < count; i += 1) {
      const speed = 260 + (i % 7) * 40;
      const x = wrap(i * 97.3 + t * (wind || -40), w + 40) - 20;
      const y = wrap(i * 53.7 + t * speed, h + 30) - 20;
      g.moveTo(x, y);
      g.lineTo(x + (wind || -40) * 0.03, y + 11);
    }
    g.stroke();
  }

  function snowFlakes(g, w, h, t, count) {
    g.fillStyle = "rgba(255,255,255,0.92)";
    for (let i = 0; i < count; i += 1) {
      const x = wrap(i * 71.7 + Math.sin(t * 0.8 + i) * 14 + t * 8, w);
      const y = wrap(i * 37.3 + t * (18 + (i % 5) * 6), h);
      g.beginPath();
      g.arc(x, y, 1 + (i % 3) * 0.6, 0, Math.PI * 2);
      g.fill();
    }
  }

  function birds(g, w, h, t, seed, color) {
    const r = rng(seed);
    const period = 26;
    const cycle = Math.floor(t / period);
    const local = (t % period) / period;
    const rr = rng(seed + cycle * 31);
    if (rr() < 0.35) return;
    const dir = rr() < 0.5 ? 1 : -1;
    const y0 = h * (0.12 + rr() * 0.25);
    const n = 3 + Math.floor(rr() * 4);
    g.strokeStyle = color;
    g.lineWidth = 1.2;
    for (let i = 0; i < n; i += 1) {
      const x = (dir > 0 ? local : 1 - local) * (w + 120) - 60 + i * 13 * (r() < 0.5 ? 1 : 0.8);
      const y = y0 + i * 4 + Math.sin(t * 2 + i) * 2;
      const flap = Math.sin(t * 9 + i) * 3;
      g.beginPath();
      g.moveTo(x - 5, y - flap);
      g.quadraticCurveTo(x - 2, y - 2, x, y);
      g.quadraticCurveTo(x + 2, y - 2, x + 5, y - flap);
      g.stroke();
    }
  }

  function person(g, x, y, s, t, color, opts) {
    const o = opts || {};
    const step = o.walking ? Math.sin(t * 7 + (o.phase || 0)) : 0;
    g.fillStyle = color;
    g.strokeStyle = color;
    g.lineWidth = Math.max(1, s * 0.16);
    g.lineCap = "round";
    // legs
    g.beginPath();
    g.moveTo(x, y - s * 0.45);
    g.lineTo(x - step * s * 0.22, y);
    g.moveTo(x, y - s * 0.45);
    g.lineTo(x + step * s * 0.22, y);
    g.stroke();
    // body
    g.beginPath();
    g.moveTo(x - s * 0.17, y - s * 0.45);
    g.lineTo(x - s * 0.13, y - s * 0.95);
    g.lineTo(x + s * 0.13, y - s * 0.95);
    g.lineTo(x + s * 0.17, y - s * 0.45);
    g.closePath();
    g.fill();
    // head
    g.beginPath();
    g.arc(x, y - s * 1.1, s * 0.15, 0, Math.PI * 2);
    g.fill();
    if (o.umbrella) {
      g.beginPath();
      g.moveTo(x + s * 0.1, y - s * 0.95);
      g.lineTo(x + s * 0.1, y - s * 1.45);
      g.stroke();
      g.fillStyle = o.umbrella;
      g.beginPath();
      g.arc(x + s * 0.1, y - s * 1.42, s * 0.42, Math.PI, 0);
      g.fill();
    }
    if (o.ember) {
      g.fillStyle = "rgba(255,120,40," + (0.6 + 0.4 * Math.abs(Math.sin(t * 2 + x))) + ")";
      g.beginPath();
      g.arc(x + s * 0.22, y - s * 1.02, Math.max(1, s * 0.05), 0, Math.PI * 2);
      g.fill();
    }
    return { x, y: y - s * 1.3 };
  }

  function puff(g, x, y, t, seed, color, height) {
    for (let i = 0; i < 5; i += 1) {
      const k = wrap(t * 0.22 + i / 5 + seed * 0.13, 1);
      const px = x + Math.sin(k * 5 + seed) * 4 + k * 10;
      const py = y - k * (height || 28);
      const r = 2 + k * 7;
      g.fillStyle = color.replace("A", String((1 - k) * 0.5));
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    }
  }

  function headlightCar(g, x, y, dir, color, t, lights) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x - 13, y);
    g.lineTo(x - 13, y - 5);
    g.lineTo(x - 7, y - 5);
    g.lineTo(x - 4, y - 9);
    g.lineTo(x + 5, y - 9);
    g.lineTo(x + 9, y - 5);
    g.lineTo(x + 13, y - 5);
    g.lineTo(x + 13, y);
    g.closePath();
    g.fill();
    g.fillStyle = "#111";
    g.beginPath();
    g.arc(x - 7, y, 2.4, 0, Math.PI * 2);
    g.arc(x + 7, y, 2.4, 0, Math.PI * 2);
    g.fill();
    if (lights) {
      const front = x + dir * 13;
      const beam = g.createLinearGradient(front, y - 3, front + dir * 60, y - 3);
      beam.addColorStop(0, "rgba(255,240,200,0.55)");
      beam.addColorStop(1, "rgba(255,240,200,0)");
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(front, y - 5);
      g.lineTo(front + dir * 60, y - 12);
      g.lineTo(front + dir * 60, y + 4);
      g.lineTo(front, y - 1);
      g.closePath();
      g.fill();
      g.fillStyle = "rgba(255,60,50,0.9)";
      g.fillRect(x - dir * 13 - 1, y - 4, 2, 2);
    }
  }

  // ------------------------------------------------------------------ village (Son Köy)
  function village(g, w, h, t, s, mem) {
    const season = s.season || "spring";
    const night = Boolean(s.night);
    const wet = Boolean(s.wet);
    const winter = season === "winter";
    const houses = Math.max(4, Math.min(26, s.houses || 14));
    const litShare = Math.max(0, Math.min(1, s.lit == null ? 0.8 : s.lit));
    const ground = h * 0.78;
    const seed = 4242 + houses;
    const key = [w, h, season, night, wet, houses, Math.round(litShare * 20)].join("|");
    const spots = mem.spots && mem.spotsKey === key ? mem.spots : null;
    const still = layer(mem, key, w, h, (b) => {
      const [top, bottom] = skyColors(night ? "night" : "day", wet, season);
      b.fillStyle = gradient(b, 0, 0, 0, h, [
        [0, top],
        [1, bottom],
      ]);
      b.fillRect(0, 0, w, h);
      if (!night && !wet) sun(b, w * 0.82, h * 0.2, 7, "rgba(255,236,170,0.55)");
      if (night) moon(b, w * 0.82, h * 0.2, 6, wet);
      const far = night ? "#1e2a3f" : winter ? "#c9d2da" : wet ? "#8e979d" : "#9fb0bf";
      ridge(b, w, h, h * 0.52, h * 0.22, seed, far, 7);
      if (winter && !night) {
        b.globalAlpha = 0.7;
        ridge(b, w, h, h * 0.5, h * 0.2, seed, "#f4f6f8", 7);
        b.globalAlpha = 1;
        ridge(b, w, h, h * 0.58, h * 0.16, seed + 3, "#b7c2cb", 8);
      }
      const hill = {
        spring: night ? "#20331f" : "#7fae5a",
        summer: night ? "#2c3320" : "#a9b65a",
        autumn: night ? "#33291b" : "#c3974c",
        winter: night ? "#3a4450" : "#e7ecef",
      }[season];
      const near = ridge(b, w, h, h * 0.72, h * 0.18, seed + 7, hill, 10);
      // road
      b.strokeStyle = night
        ? "rgba(140,120,90,0.35)"
        : winter
          ? "rgba(160,150,140,0.6)"
          : "rgba(170,130,80,0.65)";
      b.lineWidth = 5;
      b.beginPath();
      b.moveTo(0, ground + 6);
      b.bezierCurveTo(w * 0.3, ground - 4, w * 0.6, ground + 10, w, ground + 2);
      b.stroke();
      // houses on the hill
      const r = rng(seed);
      const list = [];
      const span = w * 0.94;
      for (let i = 0; i < houses; i += 1) {
        const x = w * 0.03 + (span / houses) * (i + 0.2 + r() * 0.6);
        const ridgeAt = near[Math.min(near.length - 1, Math.round((x / w) * (near.length - 1)))][1];
        const y = Math.min(ground - 2, ridgeAt + 8 + r() * (ground - ridgeAt - 12));
        const sz = 10 + r() * 7;
        list.push({ x, y, sz, occupied: false, chimney: r() < 0.7 });
      }
      // occupation: the share of lit homes follows the village's population
      const order = list.map((_, i) => i).sort((a, b2) => ((a * 7919) % 13) - ((b2 * 7919) % 13));
      order.slice(0, Math.round(list.length * litShare)).forEach((i) => (list[i].occupied = true));
      list.sort((a, b2) => a.y - b2.y);
      for (const hs of list) {
        const { x, y, sz } = hs;
        const wall = hs.occupied ? (night ? "#5d5446" : "#efe2c6") : night ? "#3a3530" : "#b9ad98";
        b.fillStyle = wall;
        b.fillRect(x - sz / 2, y - sz * 0.7, sz, sz * 0.7);
        b.fillStyle = hs.occupied ? (night ? "#5a2a1f" : "#b2492f") : night ? "#3b2a26" : "#7a5a4c";
        b.beginPath();
        b.moveTo(x - sz * 0.62, y - sz * 0.68);
        b.lineTo(x, y - sz * 1.1);
        b.lineTo(x + sz * 0.62, y - sz * 0.68);
        b.closePath();
        b.fill();
        if (winter) {
          b.fillStyle = "rgba(255,255,255,0.92)";
          b.beginPath();
          b.moveTo(x - sz * 0.55, y - sz * 0.7);
          b.lineTo(x, y - sz * 1.08);
          b.lineTo(x + sz * 0.55, y - sz * 0.7);
          b.lineTo(x + sz * 0.3, y - sz * 0.8);
          b.lineTo(x - sz * 0.3, y - sz * 0.8);
          b.closePath();
          b.fill();
        }
        if (hs.chimney) {
          b.fillStyle = night ? "#3b2e27" : "#8a5b44";
          b.fillRect(x + sz * 0.2, y - sz * 1.05, sz * 0.13, sz * 0.25);
        }
        // window
        const wx = x - sz * 0.25;
        const wy = y - sz * 0.48;
        if (hs.occupied) {
          b.fillStyle = night ? "#ffcf6b" : "#7a9bb0";
          b.fillRect(wx, wy, sz * 0.22, sz * 0.2);
          if (night) {
            const glow = b.createRadialGradient(
              wx + sz * 0.1,
              wy + sz * 0.1,
              1,
              wx + sz * 0.1,
              wy + sz * 0.1,
              sz,
            );
            glow.addColorStop(0, "rgba(255,200,100,0.35)");
            glow.addColorStop(1, "rgba(255,200,100,0)");
            b.fillStyle = glow;
            b.fillRect(wx - sz, wy - sz, sz * 2.2, sz * 2.2);
          }
        } else {
          b.fillStyle = night ? "#15130f" : "#4a443b";
          b.fillRect(wx, wy, sz * 0.22, sz * 0.2);
          b.strokeStyle = night ? "#4a3d30" : "#8b6b45";
          b.lineWidth = 1;
          b.beginPath();
          b.moveTo(wx - 1, wy);
          b.lineTo(wx + sz * 0.24, wy + sz * 0.2);
          b.moveTo(wx + sz * 0.24, wy);
          b.lineTo(wx - 1, wy + sz * 0.2);
          b.stroke();
        }
        b.fillStyle = night ? "#2a211b" : "#6b4a34";
        b.fillRect(x + sz * 0.08, y - sz * 0.38, sz * 0.18, sz * 0.38);
      }
      // trees
      const tr = rng(seed + 99);
      for (let i = 0; i < 9; i += 1) {
        const x = tr() * w;
        const y = ground - 2 + tr() * 10;
        const tall = 12 + tr() * 14;
        b.fillStyle = night ? "#2b2118" : "#6b4b2a";
        b.fillRect(x - 1, y - tall * 0.4, 2, tall * 0.4);
        if (winter) {
          b.strokeStyle = night ? "#3a3026" : "#6d5a48";
          b.lineWidth = 1;
          b.beginPath();
          b.moveTo(x, y - tall * 0.4);
          b.lineTo(x - 4, y - tall);
          b.moveTo(x, y - tall * 0.6);
          b.lineTo(x + 5, y - tall * 0.95);
          b.stroke();
        } else {
          const leaf = {
            spring: "#5f9a43",
            summer: "#4f7f35",
            autumn: tr() < 0.5 ? "#d27a2c" : "#b5532a",
          }[season];
          b.fillStyle = night ? "#1a2416" : leaf;
          b.beginPath();
          b.ellipse(x, y - tall * 0.7, tall * 0.18, tall * 0.42, 0, 0, Math.PI * 2);
          b.fill();
        }
      }
      // the village café: awning and two little tables
      const cx = w * 0.56;
      b.fillStyle = night ? "#4c4033" : "#e8d7b6";
      b.fillRect(cx - 16, ground - 18, 32, 18);
      b.fillStyle = night ? "#6b2f24" : "#b8463a";
      for (let i = 0; i < 6; i += 1) {
        b.fillStyle = i % 2 ? (night ? "#d9c9a8" : "#f4efe4") : night ? "#6b2f24" : "#b8463a";
        b.fillRect(cx - 18 + i * 6, ground - 22, 6, 5);
      }
      b.fillStyle = night ? "#ffcf6b" : "#7a9bb0";
      b.fillRect(cx - 10, ground - 14, 20, 8);
      mem.spotsKey = key;
      mem.spots = list;
    });
    g.drawImage(still, 0, 0, w, h);
    const homes = spots || mem.spots || [];
    // chimney smoke from lived-in houses when it is cold or evening
    if (winter || season === "autumn" || night) {
      homes.forEach((hs, i) => {
        if (!hs.occupied || !hs.chimney) return;
        puff(
          g,
          hs.x + hs.sz * 0.26,
          hs.y - hs.sz * 1.05,
          t,
          i,
          night ? "rgba(170,170,180,A)" : "rgba(120,110,100,A)",
          26,
        );
      });
    }
    // a lamp or two switching on and off at night
    if (night && homes.length) {
      const blink = homes[Math.floor(t / 3) % homes.length];
      if (blink && blink.occupied && Math.sin(t * 3) > 0.6) {
        g.fillStyle = "rgba(255,230,150,0.5)";
        g.fillRect(
          blink.x - blink.sz * 0.25,
          blink.y - blink.sz * 0.48,
          blink.sz * 0.22,
          blink.sz * 0.2,
        );
      }
    }
    // the road: villagers, a dog, the tractor
    const roadY = (x) => ground + 6 - 4 * Math.sin((x / w) * Math.PI) + 4 * (x / w);
    const speakers = [];
    const walkers = night ? 1 : 2 + Math.round(litShare * 3);
    for (let i = 0; i < walkers; i += 1) {
      const dir = i % 2 ? -1 : 1;
      const speed = 9 + (i % 3) * 3;
      const x =
        dir > 0
          ? wrap(t * speed + i * 211, w + 40) - 20
          : w + 20 - wrap(t * speed + i * 157, w + 40);
      const color = night
        ? "rgba(20,18,30,0.9)"
        : ["#3c3127", "#5a3a2a", "#2f3d4a", "#6b4a2f"][i % 4];
      speakers.push(
        person(g, x, roadY(x) - 2, 11, t, color, {
          walking: true,
          phase: i,
          umbrella: wet && !winter ? "#2f4f6b" : null,
        }),
      );
    }
    if (!night && !winter && !wet) {
      const tx = wrap(t * 14, w + 120) - 60;
      const ty = roadY(tx) - 1;
      g.fillStyle = "#b23a2a";
      g.fillRect(tx - 8, ty - 9, 12, 6);
      g.fillRect(tx + 1, ty - 14, 5, 6);
      g.fillStyle = "#222";
      g.beginPath();
      g.arc(tx - 5, ty - 2, 4, 0, Math.PI * 2);
      g.arc(tx + 4, ty - 2, 2.5, 0, Math.PI * 2);
      g.fill();
      puff(g, tx - 12, ty - 2, t * 2, 3, "rgba(190,160,110,A)", 10);
    }
    const dogX = wrap(t * 22 + 300, w + 40) - 20;
    g.fillStyle = night ? "#15131c" : "#4a3a2a";
    const dy = roadY(dogX) - 3 + Math.abs(Math.sin(t * 10)) * -1.5;
    g.fillRect(dogX - 4, dy - 3, 8, 3);
    g.fillRect(dogX + 3, dy - 5, 3, 3);
    g.fillRect(dogX - 4, dy, 1, 2);
    g.fillRect(dogX + 2, dy, 1, 2);
    if (!night) birds(g, w, h, t, 7, "rgba(40,40,40,0.55)");
    if (night && season === "summer") {
      for (let i = 0; i < 14; i += 1) {
        const a = Math.sin(t * 1.7 + i * 2.1);
        if (a < 0.2) continue;
        g.fillStyle = "rgba(210,255,120," + a * 0.9 + ")";
        g.beginPath();
        g.arc(
          wrap(i * 83 + Math.sin(t * 0.4 + i) * 20, w),
          ground - 6 - (i % 5) * 7,
          1.6,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
    }
    if (wet) rainDrops(g, w, h, t, 70, winter ? "rgba(230,240,255,0.5)" : "rgba(90,110,130,0.45)");
    if (winter && !wet) snowFlakes(g, w, h, t, 60);
    return speakers;
  }

  // ------------------------------------------------------------------ estate (Apartman, night)
  function estate(g, w, h, t, s, mem) {
    const blocks = Math.max(2, Math.min(6, s.blocks || 2));
    const wet = s.weather === "rain" || s.weather === "storm";
    const storm = s.weather === "storm";
    const condition = s.condition == null ? 70 : s.condition;
    const trust = s.trust == null ? 55 : s.trust;
    const ground = h * 0.84;
    const key = [w, h, blocks, wet, Math.round(condition / 10)].join("|");
    const left = w * 0.34;
    const still = layer(mem, key, w, h, (b) => {
      b.fillStyle = gradient(b, 0, 0, 0, h, [
        [0, wet ? "#080b10" : "#050915"],
        [1, wet ? "#1b222c" : "#1b2740"],
      ]);
      b.fillRect(0, 0, w, h);
      // far city
      const r = rng(77);
      for (let x = 0; x < w;) {
        const bw = 8 + r() * 20;
        const bh = h * (0.12 + r() * 0.22);
        b.fillStyle = "#0c1322";
        b.fillRect(x, ground - bh - h * 0.06, bw, bh + h * 0.06);
        for (let i = 0; i < 4; i += 1) {
          if (r() < 0.5) continue;
          b.fillStyle = "rgba(255,214,140,0.35)";
          b.fillRect(x + 2 + r() * (bw - 4), ground - bh - h * 0.06 + 3 + r() * (bh - 6), 1.4, 1.4);
        }
        x += bw + 2;
      }
      // the estate blocks
      const lot = (w - left) / blocks;
      mem.windows = [];
      for (let i = 0; i < blocks; i += 1) {
        const bw = Math.min(lot * 0.66, 70);
        const bx = left + lot * i + (lot - bw) / 2;
        const tall = h * (0.62 + ((i * 37) % 5) * 0.04);
        const top = ground - tall;
        b.fillStyle = "#1c242d";
        b.fillRect(bx, top, bw, tall);
        b.fillStyle = "#2a333d";
        b.fillRect(bx, top, bw, 3);
        b.fillStyle = "#11161c";
        b.fillRect(bx + bw * 0.46, top + 4, bw * 0.08, tall - 4); // stairwell
        // roof: antennas and a water tank
        b.strokeStyle = "#3b4652";
        b.lineWidth = 1;
        b.beginPath();
        b.moveTo(bx + bw * 0.2, top);
        b.lineTo(bx + bw * 0.2, top - 8);
        b.moveTo(bx + bw * 0.16, top - 6);
        b.lineTo(bx + bw * 0.24, top - 6);
        b.stroke();
        b.fillStyle = "#2a333d";
        b.fillRect(bx + bw * 0.7, top - 5, 7, 5);
        const cols = 4;
        const rows = Math.max(5, Math.floor(tall / 11));
        const cw = (bw * 0.86) / cols;
        const rh = (tall - 10) / rows;
        for (let row = 0; row < rows - 1; row += 1) {
          for (let col = 0; col < cols; col += 1) {
            const x =
              bx +
              bw * 0.07 +
              col * cw +
              (col >= cols / 2 ? bw * 0.08 : 0) -
              (col >= cols / 2 ? bw * 0.04 : 0);
            const y = top + 6 + row * rh;
            mem.windows.push({ x, y, ww: cw * 0.55, wh: rh * 0.5, block: i });
          }
        }
        b.fillStyle = "#0d1116";
        for (const win of mem.windows.filter((win) => win.block === i))
          b.fillRect(win.x, win.y, win.ww, win.wh);
      }
      // ground, lamps, parked cars
      b.fillStyle = "#11161b";
      b.fillRect(0, ground, w, h - ground);
      b.fillStyle = "#1d252d";
      b.fillRect(0, ground, w, 2);
      for (let i = 0; i < 5; i += 1) {
        const lx = left + ((w - left) / 5) * (i + 0.5);
        b.strokeStyle = "#39434d";
        b.beginPath();
        b.moveTo(lx, ground);
        b.lineTo(lx, ground - 18);
        b.stroke();
        const lamp = b.createRadialGradient(lx, ground - 18, 1, lx, ground - 18, 26);
        lamp.addColorStop(0, "rgba(255,214,140,0.55)");
        lamp.addColorStop(1, "rgba(255,214,140,0)");
        b.fillStyle = lamp;
        b.fillRect(lx - 26, ground - 44, 52, 52);
      }
    });
    g.drawImage(still, 0, 0, w, h);
    if (!wet) stars(g, w, h * 0.7, t, 11, 40, 0.8);
    if (!wet) moon(g, w * 0.2, h * 0.22, 6, false);
    // windows: people come home, turn lights and TVs on and off
    const lit = 0.32 + Math.max(0, Math.min(1, trust / 100)) * 0.3;
    const wins = mem.windows || [];
    const slot = Math.floor(t / 1.4);
    wins.forEach((win, i) => {
      const r = ((i * 2654435761 + Math.floor((slot + i * 13) / 17) * 97) >>> 0) / 4294967296;
      if (r > lit) return;
      const tv = r < lit * 0.18;
      const broken = condition < 45 && i % 23 === 0;
      if (broken) return;
      if (tv) {
        const flick = 0.45 + 0.4 * Math.abs(Math.sin(t * 6 + i));
        g.fillStyle = "rgba(120,170,255," + flick + ")";
      } else g.fillStyle = i % 3 ? "rgba(255,210,130,0.85)" : "rgba(255,236,190,0.8)";
      g.fillRect(win.x, win.y, win.ww, win.wh);
    });
    // stairwell timers: when the building is worn they flicker
    for (let i = 0; i < blocks; i += 1) {
      const lot = (w - left) / blocks;
      const bw = Math.min(lot * 0.66, 70);
      const bx = left + lot * i + (lot - bw) / 2;
      const on = condition < 50 ? Math.sin(t * 13 + i * 3) > 0.2 : Math.sin(t * 0.4 + i) > -0.3;
      if (!on) continue;
      g.fillStyle = "rgba(255,236,190,0.18)";
      g.fillRect(bx + bw * 0.46, ground - h * 0.6, bw * 0.08, h * 0.6);
    }
    // the road at the front: cars come and go
    const speakers = [];
    const laneY = h - 2;
    for (let i = 0; i < 2; i += 1) {
      const dir = i ? -1 : 1;
      const k = wrap(t * (40 + i * 18) + i * 400, w + 160) - 80;
      const x = dir > 0 ? k : w - k;
      headlightCar(g, x, laneY, dir, i ? "#28303a" : "#3a2f2a", t, true);
    }
    // a neighbour walks the dog
    const px = wrap(t * 10 + 140, w - left + 40) + left - 20;
    speakers.push(
      person(g, px, ground + 6, 12, t, "#0a0d12", {
        walking: true,
        umbrella: wet ? "#223344" : null,
      }),
    );
    g.fillStyle = "#0a0d12";
    g.fillRect(px + 9, ground + 2, 7, 3);
    g.fillRect(px + 14, ground, 3, 3);
    // lit windows can call out too
    wins.forEach((win, i) => {
      if (i % 9 === 0) speakers.push({ x: win.x + win.ww / 2, y: win.y });
    });
    if (wet) rainDrops(g, w, h, t, 90, "rgba(170,190,215,0.35)", -60);
    if (storm && Math.sin(t * 0.7) > 0.985) {
      g.fillStyle = "rgba(220,230,255,0.35)";
      g.fillRect(0, 0, w, h);
    }
    return speakers;
  }

  // ------------------------------------------------------------------ street (Racon, Çete)
  function street(g, w, h, t, s, mem) {
    const wet = Boolean(s.wet);
    const night = s.night !== false;
    const heat = s.heat || 0;
    const neon = s.neon || "#ff4f6a";
    const ground = h * 0.8;
    const key = [w, h, wet, night].join("|");
    const cafeX = w * 0.62;
    const still = layer(mem, key, w, h, (b) => {
      b.fillStyle = gradient(b, 0, 0, 0, h, [
        [0, night ? "#07080d" : "#3a4250"],
        [1, night ? "#1c1a22" : "#7d808a"],
      ]);
      b.fillRect(0, 0, w, h);
      // old row houses with bay windows
      const r = rng(19);
      mem.windows = [];
      for (let x = -10; x < w + 10;) {
        const bw = 34 + r() * 30;
        const bh = h * (0.5 + r() * 0.35);
        const top = ground - bh;
        b.fillStyle = ["#1d1b22", "#221f1c", "#1a1e24", "#251f22"][Math.floor(r() * 4)];
        b.fillRect(x, top, bw, bh);
        b.fillStyle = "#2c2830";
        b.fillRect(x - 2, top - 2, bw + 4, 3);
        // bay window (cumba)
        if (r() < 0.6) {
          b.fillStyle = "#262229";
          b.fillRect(x + bw * 0.25, top + bh * 0.2, bw * 0.5, bh * 0.22);
        }
        for (let fy = top + 8; fy < ground - 16; fy += 13) {
          for (let fx = x + 5; fx < x + bw - 8; fx += 11) {
            mem.windows.push({ x: fx, y: fy });
            b.fillStyle = "#121116";
            b.fillRect(fx, fy, 5, 7);
          }
        }
        x += bw + 1;
      }
      // the café
      b.fillStyle = "#2a2018";
      b.fillRect(cafeX - 46, ground - 40, 92, 40);
      const glow = b.createLinearGradient(0, ground - 34, 0, ground);
      glow.addColorStop(0, "rgba(255,190,110,0.85)");
      glow.addColorStop(1, "rgba(255,150,70,0.65)");
      b.fillStyle = glow;
      b.fillRect(cafeX - 40, ground - 32, 80, 26);
      b.fillStyle = "rgba(60,30,20,0.85)";
      for (let i = 0; i < 4; i += 1) b.fillRect(cafeX - 40 + i * 20, ground - 32, 2, 26);
      // awning
      for (let i = 0; i < 10; i += 1) {
        b.fillStyle = i % 2 ? "#e9e0cc" : "#8c2b22";
        b.fillRect(cafeX - 48 + i * 9.6, ground - 44, 9.6, 6);
      }
      // pavement and street
      b.fillStyle = night ? "#131217" : "#4b4d55";
      b.fillRect(0, ground, w, h - ground);
      b.fillStyle = night ? "#1f1d24" : "#5d6069";
      b.fillRect(0, ground, w, 3);
      // street lamp
      const lx = w * 0.3;
      b.strokeStyle = "#3a3840";
      b.lineWidth = 2;
      b.beginPath();
      b.moveTo(lx, ground);
      b.lineTo(lx, ground - h * 0.55);
      b.lineTo(lx + 10, ground - h * 0.55);
      b.stroke();
      const cone = b.createRadialGradient(
        lx + 10,
        ground - h * 0.55,
        1,
        lx + 10,
        ground - h * 0.3,
        h * 0.55,
      );
      cone.addColorStop(0, "rgba(255,214,150,0.45)");
      cone.addColorStop(1, "rgba(255,214,150,0)");
      b.fillStyle = cone;
      b.beginPath();
      b.moveTo(lx + 10, ground - h * 0.55);
      b.lineTo(lx - 24, ground + 4);
      b.lineTo(lx + 44, ground + 4);
      b.closePath();
      b.fill();
    });
    g.drawImage(still, 0, 0, w, h);
    // windows: a few lights, one TV
    const wins = mem.windows || [];
    const slot = Math.floor(t / 2.2);
    wins.forEach((win, i) => {
      const r = ((i * 2246822519 + Math.floor((slot + i * 7) / 11) * 131) >>> 0) / 4294967296;
      if (r > (night ? 0.18 : 0.06)) return;
      g.fillStyle =
        r < 0.03
          ? "rgba(120,170,255," + (0.5 + 0.4 * Math.abs(Math.sin(t * 7 + i))) + ")"
          : "rgba(255,200,120,0.8)";
      g.fillRect(win.x, win.y, 5, 7);
    });
    // the neon over the café: a tea glass that buzzes
    const flicker = Math.sin(t * 23) > -0.85 && !(t % 7 > 6.6 && t % 7 < 6.75);
    if (flicker) {
      g.save();
      g.shadowColor = neon;
      g.shadowBlur = 10;
      g.strokeStyle = neon;
      g.lineWidth = 2;
      const nx = cafeX;
      const ny = ground - 58;
      g.beginPath();
      g.moveTo(nx - 6, ny - 8);
      g.lineTo(nx - 4, ny + 6);
      g.lineTo(nx + 4, ny + 6);
      g.lineTo(nx + 6, ny - 8);
      g.closePath();
      g.stroke();
      g.beginPath();
      g.moveTo(nx - 10, ny + 9);
      g.lineTo(nx + 10, ny + 9);
      g.stroke();
      g.restore();
    }
    const speakers = [];
    // regulars smoking at the café door
    speakers.push(person(g, cafeX - 56, ground, 13, t, "#08080b", { ember: true }));
    puff(g, cafeX - 52, ground - 16, t, 2, "rgba(200,195,185,A)", 22);
    speakers.push(person(g, cafeX + 54, ground, 12.5, t, "#0b0a0e", {}));
    // passers-by
    for (let i = 0; i < 3; i += 1) {
      const dir = i % 2 ? -1 : 1;
      const k = wrap(t * (11 + i * 3) + i * 230, w + 60) - 30;
      const x = dir > 0 ? k : w - k;
      speakers.push(
        person(g, x, ground + 6, 12, t, "#050507", {
          walking: true,
          phase: i,
          umbrella: wet ? "#1d2633" : null,
        }),
      );
    }
    // traffic: a motorbike, a taxi; the police come round more often as heat rises
    const bikeX = wrap(t * 90, w + 400) - 200;
    if (bikeX > -20 && bikeX < w + 20) {
      g.fillStyle = "#0a0a0c";
      g.fillRect(bikeX - 8, h - 10, 16, 4);
      g.beginPath();
      g.arc(bikeX - 7, h - 4, 3, 0, Math.PI * 2);
      g.arc(bikeX + 7, h - 4, 3, 0, Math.PI * 2);
      g.fill();
      person(g, bikeX, h - 9, 8, t, "#0a0a0c", {});
      g.fillStyle = "rgba(255,240,200,0.5)";
      g.fillRect(bikeX + 9, h - 9, 18, 2);
    }
    const taxiX = w - (wrap(t * 55 + 300, w + 300) - 150);
    if (taxiX > -30 && taxiX < w + 30) headlightCar(g, taxiX, h - 1, -1, "#d8a920", t, night);
    const patrolEvery = heat >= 75 ? 9 : heat >= 40 ? 18 : 40;
    const pk = (t % patrolEvery) / 6;
    if (pk < 1) {
      const px = pk * (w + 200) - 100;
      headlightCar(g, px, h - 1, 1, "#e9eef2", t, night);
      const blue = Math.sin(t * 14) > 0;
      g.fillStyle = blue ? "rgba(60,120,255,0.95)" : "rgba(255,50,60,0.95)";
      g.fillRect(px - 3, h - 12, 6, 2);
      const flash = g.createRadialGradient(px, h - 12, 1, px, h - 12, 46);
      flash.addColorStop(0, blue ? "rgba(60,120,255,0.35)" : "rgba(255,50,60,0.35)");
      flash.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = flash;
      g.fillRect(px - 46, h - 58, 92, 58);
    }
    if (heat >= 75) {
      // an unmarked car waits under the lamp
      g.fillStyle = "#15161a";
      g.fillRect(w * 0.3 - 30, ground + 2, 26, 7);
    }
    // a cat walks along the wall
    const catX = wrap(t * 6 + 50, w + 40) - 20;
    g.fillStyle = "#050506";
    g.fillRect(catX - 4, ground - 46, 8, 3);
    g.fillRect(catX + 3, ground - 49, 3, 3);
    g.fillRect(catX - 7, ground - 48, 3, 1);
    if (wet) {
      // reflections on the wet street
      g.globalAlpha = 0.25;
      g.fillStyle = neon;
      g.fillRect(cafeX - 6, ground + 4, 12, h - ground - 4);
      g.fillStyle = "rgba(255,190,110,1)";
      g.fillRect(cafeX - 38, ground + 4, 76, 3);
      g.globalAlpha = 1;
      rainDrops(g, w, h, t, 80, "rgba(180,190,210,0.35)", -50);
    }
    return speakers;
  }

  // ------------------------------------------------------------------ city (TC SIM)
  function city(g, w, h, t, s, mem) {
    const hour = s.hour == null ? 14 : s.hour;
    const phase =
      hour >= 21 || hour < 5 ? "night" : hour >= 18 ? "dusk" : hour < 8 ? "dawn" : "day";
    const night = phase === "night";
    const wet = Boolean(s.wet);
    const snow = Boolean(s.snow);
    const town = s.city || "istanbul";
    const sea = town !== "ankara";
    const ground = h * (sea ? 0.7 : 0.86);
    const key = [w, h, phase, wet, snow, town].join("|");
    const still = layer(mem, key, w, h, (b) => {
      const [top, bottom] = skyColors(phase, wet || snow, s.season);
      b.fillStyle = gradient(b, 0, 0, 0, h, [
        [0, top],
        [1, bottom],
      ]);
      b.fillRect(0, 0, w, h);
      if (phase === "day" && !wet && !snow) sun(b, w * 0.78, h * 0.22, 7, "rgba(255,236,170,0.5)");
      if (phase === "dusk" && !wet) sun(b, w * 0.86, h * 0.58, 8, "rgba(255,170,90,0.7)");
      if (night) moon(b, w * 0.8, h * 0.2, 6, wet);
      const sil = night ? "#0b1222" : phase === "dusk" ? "#3a3550" : wet ? "#59626c" : "#6f8094";
      const r = rng(town.length * 101);
      mem.windows = [];
      // skyline
      for (let x = w * 0.28; x < w;) {
        const bw = 10 + r() * 18;
        const bh = h * (0.12 + r() * (sea ? 0.32 : 0.5));
        b.fillStyle = sil;
        b.fillRect(x, ground - bh, bw, bh);
        for (let i = 0; i < 6; i += 1)
          mem.windows.push({ x: x + 2 + r() * (bw - 4), y: ground - bh + 3 + r() * (bh - 6) });
        x += bw + r() * 3;
      }
      b.fillStyle = sil;
      if (town === "istanbul") {
        // domes and minarets, and a stone tower
        const dx = w * 0.5;
        b.beginPath();
        b.arc(dx, ground - h * 0.18, h * 0.12, Math.PI, 0);
        b.fill();
        b.fillRect(dx - h * 0.16, ground - h * 0.18, h * 0.32, h * 0.18);
        b.beginPath();
        b.arc(dx - h * 0.12, ground - h * 0.16, h * 0.06, Math.PI, 0);
        b.arc(dx + h * 0.12, ground - h * 0.16, h * 0.06, Math.PI, 0);
        b.fill();
        for (const mx of [dx - h * 0.26, dx + h * 0.26]) {
          b.fillRect(mx - 1.5, ground - h * 0.5, 3, h * 0.5);
          b.beginPath();
          b.moveTo(mx - 2, ground - h * 0.5);
          b.lineTo(mx, ground - h * 0.6);
          b.lineTo(mx + 2, ground - h * 0.5);
          b.fill();
        }
        const gx = w * 0.72;
        b.fillRect(gx - 5, ground - h * 0.42, 10, h * 0.42);
        b.beginPath();
        b.moveTo(gx - 6, ground - h * 0.42);
        b.lineTo(gx, ground - h * 0.55);
        b.lineTo(gx + 6, ground - h * 0.42);
        b.fill();
      } else if (town === "ankara") {
        const ax = w * 0.62;
        b.fillRect(ax - 2, ground - h * 0.62, 4, h * 0.62);
        b.beginPath();
        b.ellipse(ax, ground - h * 0.6, 9, 5, 0, 0, Math.PI * 2);
        b.fill();
        ridge(b, w, h, ground + 2, h * 0.08, 5, night ? "#0d1522" : "#7a8090", 6);
      } else {
        const cx = w * 0.6;
        b.fillRect(cx - 4, ground - h * 0.4, 8, h * 0.4);
        b.beginPath();
        b.arc(cx, ground - h * 0.4, 5, Math.PI, 0);
        b.fill();
        for (const px of [w * 0.44, w * 0.48, w * 0.8]) {
          b.fillRect(px - 1, ground - h * 0.22, 2, h * 0.22);
          b.beginPath();
          b.ellipse(px, ground - h * 0.23, 8, 3, 0.4, 0, Math.PI * 2);
          b.ellipse(px, ground - h * 0.23, 8, 3, -0.4, 0, Math.PI * 2);
          b.fill();
        }
      }
      if (sea) {
        b.fillStyle = gradient(b, 0, ground, 0, h, [
          [0, night ? "#0e1a2c" : wet ? "#6c7884" : "#4d7ea3"],
          [1, night ? "#060a12" : wet ? "#4a545e" : "#2f5a7d"],
        ]);
        b.fillRect(0, ground, w, h - ground);
        if (town === "istanbul") {
          // the bridge
          b.strokeStyle = night ? "#2a3550" : "#8693a3";
          b.lineWidth = 1.5;
          const y0 = ground - 4;
          b.beginPath();
          b.moveTo(w * 0.02, y0);
          b.lineTo(w * 0.3, y0);
          b.stroke();
          b.fillRect(w * 0.08, y0 - h * 0.28, 3, h * 0.28);
          b.fillRect(w * 0.24, y0 - h * 0.28, 3, h * 0.28);
          b.beginPath();
          b.moveTo(w * 0.02, y0 - 2);
          b.quadraticCurveTo(w * 0.09, y0 - h * 0.28, w * 0.09, y0 - h * 0.28);
          b.quadraticCurveTo(w * 0.165, y0 - 2, w * 0.25, y0 - h * 0.28);
          b.quadraticCurveTo(w * 0.27, y0 - 4, w * 0.3, y0 - 2);
          b.stroke();
        }
      } else {
        b.fillStyle = night ? "#0a0e16" : "#5b5f66";
        b.fillRect(0, ground, w, h - ground);
      }
    });
    g.drawImage(still, 0, 0, w, h);
    if (night && !wet) stars(g, w, h * 0.5, t, 23, 30, 0.7);
    // city lights
    if (phase !== "day") {
      const slot = Math.floor(t / 2);
      (mem.windows || []).forEach((win, i) => {
        const r = ((i * 2654435761 + Math.floor((slot + i) / 9) * 17) >>> 0) / 4294967296;
        if (r > (night ? 0.55 : 0.3)) return;
        g.fillStyle = "rgba(255,210,130,0.85)";
        g.fillRect(win.x, win.y, 1.6, 1.6);
      });
    }
    const speakers = [];
    if (sea) {
      // the ferry crosses, wake behind it
      const fk = wrap(t * 12, w + 120) - 60;
      const fy = ground + (h - ground) * 0.45;
      g.fillStyle = "rgba(255,255,255,0.45)";
      g.fillRect(fk - 40, fy + 3, 34, 1);
      g.fillStyle = night ? "#d9d4c4" : "#f2efe6";
      g.fillRect(fk - 12, fy - 4, 24, 6);
      g.fillStyle = night ? "#20242c" : "#2d3440";
      g.fillRect(fk - 14, fy + 2, 28, 3);
      g.fillStyle = "#c23b2f";
      g.fillRect(fk - 2, fy - 9, 3, 5);
      if (night) {
        g.fillStyle = "rgba(255,220,150,0.9)";
        for (let i = 0; i < 4; i += 1) g.fillRect(fk - 9 + i * 5, fy - 2, 2, 1.5);
      }
      speakers.push({ x: fk, y: fy - 10 });
      // bridge traffic
      if (town === "istanbul") {
        for (let i = 0; i < 6; i += 1) {
          const cx = wrap(t * (22 + i * 4) + i * 61, w * 0.28) + w * 0.02;
          g.fillStyle = i % 2 ? "rgba(255,240,200,0.9)" : "rgba(255,70,60,0.9)";
          g.fillRect(cx, ground - 6, 2, 1.5);
        }
      }
      if (!night) birds(g, w, h, t, 13, "rgba(255,255,255,0.8)");
    } else {
      for (let i = 0; i < 6; i += 1) {
        const dir = i % 2 ? -1 : 1;
        const k = wrap(t * (30 + i * 6) + i * 140, w + 60) - 30;
        g.fillStyle = dir > 0 ? "rgba(255,240,200,0.9)" : "rgba(255,70,60,0.9)";
        g.fillRect(dir > 0 ? k : w - k, h - 6 - (i % 2) * 3, 3, 1.5);
      }
      if (!night) birds(g, w, h, t, 13, "rgba(40,40,40,0.5)");
    }
    if (wet && !snow) rainDrops(g, w, h, t, 80, "rgba(200,210,225,0.35)", -40);
    if (snow) snowFlakes(g, w, h, t, 70);
    return speakers;
  }

  C.registerScene("village", village);
  C.registerScene("estate", estate);
  C.registerScene("street", street);
  C.registerScene("city", city);
})(typeof window !== "undefined" ? window : undefined);
