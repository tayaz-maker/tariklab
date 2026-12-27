// Product rule: no TarikLab surface plays sound, music or voice, vibrates the
// device, or autoplays media. This guards the whole shipped tree (portal source,
// every game under public/, and the built client output when present) so a
// future change cannot quietly bring any of it back.
//
// One exception, approved by the owner on 3 December 2026: SOCIAL ENGINE may make
// sound, synthesised in the browser by its own audio module. The exception is as
// narrow as it can be: that one source file and the game's built script may use
// the Web Audio synthesis APIs and nothing else on the list; no media files, no
// voice, no vibration, no autoplay. A test at the end of this file holds it to that.
//
// A second one, approved by the owner on 27 December 2026: CLOCKED keeps its own
// synthesised sound (public/games/clocked/ses.js) and a short vibration on touch
// (ayar.js, with its switch in ayar-panel.js) that is off until the player turns it on.
// Again only those files and only those APIs, and the last test holds them to it.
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
const CLOCKED_SOUND = /(^|[/\\])games[/\\]clocked[/\\]ses\.js$/;
const VIBRATION = new Set([/\bnavigator\s*\??\.\s*vibrate\b/.source, /\.vibrate\?*\.?\s*\(/.source]);
const CLOCKED_VIBRATION = /(^|[/\\])games[/\\]clocked[/\\]ayar(-panel)?\.js$/;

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
        if (SYNTHESIS.has(re.source) && (SOCIAL_ENGINE_SOUND.test(file) || CLOCKED_SOUND.test(file))) continue;
        if (VIBRATION.has(re.source) && CLOCKED_VIBRATION.test(file)) continue;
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

test("CLOCKED's sound is synthesised, starts only when a life starts, stays off when switched off; its vibration is off until asked for", () => {
  const game = (file) => readFileSync(join(root, "public/games/clocked", file), "utf8");
  const sound = game("ses.js"), flow = game("akis.js"), music = game("muzik.js"), settings = game("ayar.js"), panel = game("ayar-panel.js");
  assert.doesNotMatch(sound + music, /fetch\(|decodeAudioData|getUserMedia|https?:\/\/|import\(|new\s+Audio\s*\(|speechSynthesis/);
  // the context is created inside basla(), never while the sound is off, and basla() is called when the player starts a life or switches the sound on
  assert.equal((sound.match(/new A\(\)/g) || []).length, 1);
  assert.match(sound, /basla\(\) \{\s*if \(!SADE && !this\.acik\) return;/);
  assert.match(flow, /async function oyunuAc\(k\) \{\s*if \(!SADE && !Kayit\.izin\(\)\) return;\s*Ses\.basla\(\);/);
  assert.match(flow, /function sesDugme\(\) \{ Ses\.sus\(Ses\.acik\); if \(!SADE\) \{ Miks\.hatirla\(\); if \(Ses\.acik && G\) Ses\.basla\(\); \}/);
  // the switch is remembered on the device
  assert.match(music, /localStorage\.setItem\(key,JSON\.stringify\(\{\.\.\.secenek,acik:Ses\.acik\}\)\)/);
  assert.match(music, /once\?\.acik===false\) \{\s*Ses\.acik=false;/);
  // vibration: one call, off by default, asked for in the settings
  assert.match(settings, /titresim:false/);
  assert.match(settings, /if\(!deger\.titresim \|\| !navigator\.vibrate\) return;\s*try \{ navigator\.vibrate\(ONERI_AYAR\.titresim\); \}/);
  assert.equal((settings.match(/navigator\.vibrate\(/g) || []).length, 1);
  assert.doesNotMatch(panel, /vibrate\(/, "the panel only asks whether the device can");
  let starts = 0;
  for (const file of walk(join(root, "public/games/clocked"))) {
    if (!TEXT.test(file)) continue;
    const text = readFileSync(file, "utf8");
    starts += (text.match(/Ses\.basla\(/g) || []).length;
    if (!CLOCKED_SOUND.test(file)) assert.doesNotMatch(text, /AudioContext|new\s+Audio\b/, relative(root, file));
  }
  assert.equal(starts, 2, "nothing else starts the sound");
});
