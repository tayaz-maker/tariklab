// Product rule: no TarikLab surface plays sound, music or voice, vibrates the
// device, or autoplays media. This guards the whole shipped tree (portal source,
// every game under public/, and the built client output when present) so a
// future change cannot quietly bring any of it back.
//
// One exception, approved by the owner on 3 December 2026: SOCIAL ENGINE may make
// sound, synthesised in the browser by its own audio module. The exception is as
// narrow as it can be: that one source file and the game's built script may use
// the Web Audio synthesis APIs and nothing else on the list; no media files, no
// voice, no vibration, no autoplay. A test near the end of this file holds it to that.
//
// A second one of the same kind, approved by the owner on 26 December 2026: the car
// radio of Irrevocable, the only sound of that game. One source file and the built
// script, the synthesis APIs and nothing else; the last test holds it to that.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const MEDIA = /\.(mp3|ogg|oga|wav|m4a|aac|flac|opus|mid|midi|weba|webm|mp4|m4v|mov)$/i;
const TEXT = /\.(m?js|cjs|ts|tsx|jsx|html?|css|json|webmanifest|svg)$/i;
// Real APIs and markup that make noise or buzz. React DOM's generic attribute
// table (`autoPlay` in camelCase inside bundled library code) is not a use.
const NOISE = [
  /\bAudioContext\b/,
  /\bwebkitAudioContext\b/,
  /\bOfflineAudioContext\b/,
  /\bcreateOscillator\s*\(/,
  /\bnew\s+Audio\s*\(/,
  /<audio[\s>]/i,
  /<video[\s>]/i,
  /\bspeechSynthesis\b/,
  /\bSpeechSynthesisUtterance\b/,
  /\bnavigator\s*\??\.\s*vibrate\b/,
  /\.vibrate\?*\.?\s*\(/,
  /\bautoplay\b/,
  /["']data:audio\//,
];

// The Web Audio synthesis APIs, and the only places allowed to use them.
const SYNTHESIS = new Set([/\bAudioContext\b/.source, /\bwebkitAudioContext\b/.source, /\bcreateOscillator\s*\(/.source]);
const SOCIAL_ENGINE_SOUND = /(^|[/\\])(src[/\\]games[/\\]social-engine[/\\]ui[/\\]audio\.ts|games[/\\]social-engine[/\\]app-[0-9a-f]+\.js)$/;
const IRREVOCABLE_RADIO = /(^|[/\\])(src[/\\]games[/\\]irrevocable[/\\]radyo\.js|games[/\\]irrevocable[/\\]oyun\.js)$/;

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".git")) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else yield path;
  }
}

const trees = ["public", "src", "server", ".output/public"]
  .map((d) => join(root, d))
  .filter((d) => existsSync(d));

test("no audio or video media files ship anywhere", () => {
  const found = [];
  for (const tree of trees)
    for (const file of walk(tree)) if (MEDIA.test(file)) found.push(relative(root, file));
  assert.deepEqual(found, []);
});

// public/vendor/pixi/*.min.mjs is the official, byte-identical, unmodified
// PixiJS build (verified in scripts/pixi-vendor.test.mjs) -- it is never
// hand-edited to remove strings. Its own optional VideoSource feature (video
// textures, which no TarikLab game uses -- see the test below) references
// the DOM `autoplay` attribute name in its source, the same way React DOM's
// bundled code contains `autoPlay` (see the comment on NOISE above). Every
// other NOISE pattern is still checked against this file with no exception;
// only that exact known `autoplay` hit count, per copy of the file (the
// built `.output/public` tree carries its own copy of `public/`'s
// contents), is exempted, and re-verified every run.
const VENDORED_PIXI = /public[/\\]vendor[/\\]pixi[/\\].*\.min\.mjs$/;
const KNOWN_VENDOR_AUTOPLAY_HITS_PER_COPY = 2;
// anime.js (Racon Manager's motion, rebuilt and compared byte for byte in
// scripts/racon-vendor.test.mjs) calls the option that lets an animation start
// by itself `autoplay`. It moves elements and never touches media. Same rule:
// the exact number of mentions is pinned, everything else stays forbidden.
const VENDORED_ANIME = /public[/\\]vendor[/\\]anime[/\\].*\.min\.mjs$/;
const KNOWN_ANIME_AUTOPLAY_HITS_PER_COPY = 7;
test("no sound, voice, vibration or autoplay code in shipped source", () => {
  const hits = [];
  for (const tree of trees)
    for (const file of walk(tree)) {
      if (!TEXT.test(file)) continue;
      const known = VENDORED_PIXI.test(file)
        ? KNOWN_VENDOR_AUTOPLAY_HITS_PER_COPY
        : VENDORED_ANIME.test(file)
          ? KNOWN_ANIME_AUTOPLAY_HITS_PER_COPY
          : 0;
      const text = readFileSync(file, "utf8");
      for (const re of NOISE) {
        if (SYNTHESIS.has(re.source) && (SOCIAL_ENGINE_SOUND.test(file) || IRREVOCABLE_RADIO.test(file))) continue;
        const isAutoplayPattern = re.source === /\bautoplay\b/.source;
        if (known && isAutoplayPattern) {
          const count = (text.match(new RegExp(re.source, "g")) || []).length;
          assert.equal(
            count,
            known,
            `${relative(root, file)}: autoplay-reference count changed -- re-verify it is still the library's own word (PixiJS VideoSource, anime.js animation start), not a real use, before adjusting this number`,
          );
          continue;
        }
        const m = text.match(re);
        if (m) hits.push(`${relative(root, file)}: ${m[0]}`);
      }
    }
  assert.deepEqual(hits, []);
});

test("no TarikLab game ever calls PixiJS's video-texture / VideoSource feature", () => {
  for (const tree of trees)
    for (const file of walk(tree)) {
      if (!TEXT.test(file)) continue;
      if (/public[/\\]vendor[/\\]/.test(file)) continue; // the vendored library itself, covered above
      const text = readFileSync(file, "utf8");
      assert.doesNotMatch(text, /\bVideoSource\b/, relative(root, file));
      assert.doesNotMatch(text, /\bPIXI\.Assets\.load\(.*\.(mp4|webm|mov)/i, relative(root, file));
    }
});

test("the game frame does not grant autoplay", () => {
  const frame = readFileSync(join(root, "src/routes/oyna.$slug.tsx"), "utf8");
  const allow = frame.match(/allow="([^"]*)"/);
  assert.ok(allow, "iframe allow list present");
  assert.doesNotMatch(allow[1], /autoplay|microphone|camera/);
});

test("the portal has no vibration setting left", () => {
  assert.equal(existsSync(join(root, "src/lib/haptic.ts")), false);
  const panel = readFileSync(join(root, "src/components/game/me-panel.tsx"), "utf8");
  assert.doesNotMatch(panel, /haptic|Titreşim|Vibration/);
});


test("SOCIAL ENGINE's sound is synthesised, starts only after the player acts, and can be switched off", () => {
  const audio = readFileSync(join(root, "src/games/social-engine/ui/audio.ts"), "utf8");
  const app = readFileSync(join(root, "src/games/social-engine/ui/app.ts"), "utf8");
  // nothing recorded or fetched: no files, no URLs, no decoding, no microphone, no speech
  assert.doesNotMatch(audio, /fetch\(|decodeAudioData|getUserMedia|https?:\/\/|import\(|new\s+Audio\s*\(|speechSynthesis/);
  // the context is created inside boot(), and boot() is only wired to the player's own input
  assert.equal((audio.match(/new AC\(\)/g) || []).length, 1);
  assert.match(app, /for \(const ev of \["pointerdown", "keydown"\]\) window\.addEventListener\(ev, \(\) => audio\.boot\(\)/);
  assert.equal((app.match(/audio\.boot\(/g) || []).length, 1, "boot is called from the input listener only");
  // an off switch in the pause menu, remembered on the device
  assert.match(app, /data-a="sound"/);
  assert.match(audio, /localStorage\.setItem\(STORE, v \? "on" : "off"\)/);
  assert.match(audio, /if \(ctx \|\| !on\) return;/, "switched off means the audio context is never created");
  // no other source file in the game touches the audio APIs
  for (const file of walk(join(root, "src/games/social-engine"))) {
    if (!TEXT.test(file) || SOCIAL_ENGINE_SOUND.test(file)) continue;
    assert.doesNotMatch(readFileSync(file, "utf8"), /AudioContext|createOscillator|createBufferSource/, relative(root, file));
  }
});

test("Irrevocable's radio is synthesised, starts only after the player acts, and can be switched off", () => {
  const folder = join(root, "src/games/irrevocable");
  const radio = readFileSync(join(folder, "radyo.js"), "utf8");
  const main = readFileSync(join(folder, "main.js"), "utf8");
  // nothing recorded or fetched: no files, no URLs, no decoding, no microphone, no speech
  assert.doesNotMatch(radio, /fetch\(|decodeAudioData|getUserMedia|https?:\/\/|import\(|new\s+Audio\s*\(|speechSynthesis/);
  // the context is created in one place, ac(), and every line that calls it answers a press or a key
  assert.equal((radio.match(/new\s*\(window\.AudioContext\|\|window\.webkitAudioContext\)/g) || []).length, 1);
  assert.match(radio, /\bac\(\)\{if\(C\)\{[^}]*return\}try\{C=new\(window\.AudioContext/);
  const calls = main.split("\n").filter((line) => /rad\.ac\(\)/.test(line));
  assert.ok(calls.length > 0);
  for (const line of calls) assert.match(line, /onclick|pointerdown|keydown|tik:d=>|function kanalDegis/, line.slice(0, 90));
  // an off switch in the settings, remembered on the device
  assert.match(main, /satir\('ses',T\(rad\.acik\?'Radyo: açık':'Radyo: kapalı'\)/);
  assert.match(main, /const radKoy=\(\)=>koy\('irv\.radyo',\{acik:rad\.acik/);
  assert.match(radio, /ackapa\(b\)\{acik=b;/);
  // no other source file in the game touches the audio APIs
  for (const file of walk(folder)) {
    if (!TEXT.test(file) || IRREVOCABLE_RADIO.test(file)) continue;
    assert.doesNotMatch(readFileSync(file, "utf8"), /AudioContext|createOscillator|createBufferSource/, relative(root, file));
  }
});
