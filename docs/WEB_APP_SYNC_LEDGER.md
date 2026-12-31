# Web ↔ App sync ledger

Track **meaningful** [www.tariklab.com](https://www.tariklab.com) changes that a later **standalone native game** must match.

This is a reminder list, not a second technical report.

## Binding rules

- **Active product:** www.tariklab.com. Web ships first and does **not** wait for native.
- **Native/Godot:** paused. Do not resume unless the product owner explicitly says so.
- **Download model:** each TarikLab game will be its **own** standalone downloadable title — not one giant native TarikLab app.
- **Parity:** Web ↔ Native Content Parity is binding. Log relevant web work here; apply it later on the matching native game.
- **Canonical shared content:** private [`tayaz-maker/tariklab-content`](https://github.com/tayaz-maker/tariklab-content). Web and native **bundle copies**. Do not treat generated `catalog.json` / `designs.js` as authored source.
- **Audio:** disabled.
- **Safety:** never remove existing website games, content, data, or routes because of native work. Do not change gameplay just to create parity.

## When to append

Append after a meaningful website change to a game or shared brand/content. Skip typos, comments, CI, and docs-only work unless they redefine content or presentation a native game would need.

## Entry template

```
### YYYY-MM-DD — <game / surface>
- Web change:
- Content: yes/no
- Artwork: yes/no
- Gameplay/rules: yes/no
- UI/presentation: yes/no
- Shared-content source: yes/no
- Native follow-up: yes / no / already done
- Commits:
```

## Entries

### 2026-10-05 — Anatomy Atlas 3D entry + rendering polish
- Web change: The portal's primary learning link now opens the source-bound 3D anatomy preview; the lightweight 2D atlas remains available as an explicit alternative. Both atlas surfaces cross-link. 3D materials, lighting and desktop canvas scale were tuned without inventing or altering anatomical geometry.
- Content: no; existing nine male-reference thorax/abdomen groups and expert-review caveats remain explicit.
- Artwork: no new artwork; source meshes remain unchanged.
- Gameplay/rules: no.
- UI/presentation: yes — clearer route hierarchy, larger responsive 3D workspace, warmer material separation and controlled highlights.
- Shared-content source: no.
- Native follow-up: no — this is web-specific navigation and rendering.
- Commits: pending

### 2026-10-05 — Kıyı Eşiği v1 save recovery (candidate, not released)
- Web change: malformed v1 saves are rejected before legal/render consumers; a valid backup opens without writing. Unreadable primary/backup bytes are retained before replacement; quota or a full recovery area blocks persistence with a calm TR/EN/PL status.
- Content/artwork/gameplay/rules: no. Key `tariklab.kiyi-esigi.v1`, schema 1, formulas and serialized reachable state remain unchanged; renderer, card surfaces and dependencies untouched.
- UI/presentation: game-local accessible recovery text only; native follow-up when resumed: match the validation/preservation boundary, not a new save schema. Shared-content source: no.
- Offline: versioned entry/app/helper share `sim.js?save=2`; actual root-SW regression covers old fixed-URL cache and warm offline. Completely offline old HTML still runs its old code until reconnect; no whole-site atomic upgrade claim.
- Local: 28 targeted PASS; full suite 1,823 PASS / 1 existing opt-in skip; build/typecheck/lint PASS. One local build hit transient `.rsync-tmp` ENOENT paths; unchanged-source retry passed. Browser/CI/two-host production pending.
- Cost: four changed runtime files total 18,768 → 26,144 raw bytes; gzip-9 sum 6,870 → 9,440 (+2,570). No new art/asset/library; one new small JS module. Route/FMP before-after not measured.
- Provenance: original validation/storage code, existing game data and artwork preserved. Candidate branch `astra/kiyi-save-hotfix`; implementation `da45226`, browser gate `9906185`.

### 2026-09-23 — HANEDANIAN Kuzey Işığı Rölyefi
- Web change: Cached atlas uses a northwest rake (shadow length = height), canopy masses, field furrows, a carved river bed, and southeast road depth. Ownership is a hem, not a tile fill. Selection is a lit plinth. Scheduler and 49×49 simulation unchanged.
- Content: no
- Artwork: yes
- Gameplay/rules: no
- UI/presentation: yes (map only)
- Shared-content source: no
- Native follow-up: yes (paused)
- Commits: grok/hanedanian-kuzey-isigi

### 2026-09-22 — HANEDANIAN cached atlas + DARBE-H! illustrated interiors
- Web change: HANEDANIAN terrain is a cached offscreen atlas (blended biome masses, forest clusters, ridge systems, field parcels) blitted each frame instead of per-tile fillRect. DARBE-H! 300 SVG faces rebuilt as lit interior scenes with perspective, lamp pools and series-specific furniture. Compact HUD unchanged.
- Content: no
- Artwork: yes
- Gameplay/rules: no (49×49 world, seed, movement, save, decks, stats, RNG, 300 IDs untouched)
- UI/presentation: yes (map rendering + DARBE card faces)
- Shared-content source: no
- Native follow-up: yes (paused) — carry atlas cache look and illustrated DARBE interiors
- Commits: grok/hanedanian-darbe-visual-depth

### 2026-09-21 — DARBE-H! card art rebuild + HANEDANIAN atlas rendering
- Web change: DARBE-H! 300 SVG faces rebuilt as series-first archival collages (telex / dossier / command table / paraf / archive). HANEDANIAN map renderer retuned to dynastic atlas (hatching, contours, paper grain, distinct POI symbols, road casing, river banks). Compact HUD palette aligned; height unchanged.
- Content: no
- Artwork: yes
- Gameplay/rules: no (world seed, tiles, movement, save, decks, stats, RNG untouched)
- UI/presentation: yes (map rendering + DARBE card faces)
- Shared-content source: no
- Native follow-up: yes (paused) — carry the new DARBE faces and HANEDANIAN atlas look into a later standalone build
- Commits: grok/darbe-hanedanian-final-art

### 2026-09-19 — Global closure released under final completion override
- Web release: reviewed implementation `455d2601ef70bc4ebf9d08913f3c717cecde788c` fast-forwarded to main in the renamed `tayaz-maker/tariklab` repository; no force update.
- Acceptance: Vercel success; public root + 18 routes HTTP 200; 30 static assets and 6 root bundles byte-identical to the reviewed production build. Browser/viewport limitations are recorded in `ASTRA_GLOBAL_FINAL_CLOSURE.md`, not reported as executed tests.
- Prior IHTILAL/Apartman/shared-i18n candidate entries below are now released. No additional gameplay, content, art, save schema or namespace changes at integration.
- Native follow-up remains presentation parity only; native work stays paused.

### 2026-09-19 — Global closure resume: display IDs and language updates
- Web change: Apartman presents building-system names, resident-group names and authored decision labels instead of raw memory IDs. Legacy memory payloads are preserved.
- Classics/shared vanilla pages: first language change reloads correctly; dynamic DOM text and accessible board coordinates receive EN copy after moves. TC SIM and Hanedan critical setup labels expanded.
- Gameplay/rules: no. Namespaces/migration formats: unchanged. Artwork/audio: no.
- Native follow-up: presentation parity only, when native work resumes.
- Status: candidate only; deployed browser retest and global acceptance still pending.

### 2026-09-19 — Global closure candidate: İHTİLAL usability
- Web change: all three existing save slots selectable in-game; delete-save copy and confirmation; portal language storage synchronization; document language and pressed-state semantics; visible heat value, lock owner, card costs and meaningful ledger events.
- Save: reject non-integer/non-finite slot numbers before storage access; V1 namespace/schema and existing payloads unchanged.
- Gameplay/rules: no. Engine, card/deck data and AI unchanged. Content: UI copy only. Artwork/audio: no.
- Native follow-up: yes (paused), carry the interface safeguards into a later standalone build.
- Status: candidate on `astra/global-final-closure`, not yet production-accepted.

### 2026-09-18 — DARBE-H! targeted balance / expansion repair
- Web change: Regenerated the 300-card DARBE-H! catalog so expansion 151–300 is 90 görevli / 35 emirname / 25 ihtar, the ATK/level curve respects paraf cost (L1–4 free, L5–6 one, L7+ two), and all five 40-card desks mix free and paid officers. Teaching map and expansion trap-series (İhtar) closed. Opus flow-copy (Arşiv / paraf) untouched. VETO/GETT/İHTİLAL untouched.
- Content: yes. Artwork: procedural SVG, unchanged pipeline. Audio: no.
- Gameplay/rules: no shared duel-core rules change. DARBE catalog/decks only.
- UI/presentation: no.
- Shared-content source: no.
- Native follow-up: yes (paused) — later standalone DARBE-H! should ship this repaired catalog, not the inverted-curve dump.
- Commits: `grok/darbe-h-balance-repair`.

### 2026-09-18 — DARBE-H! full wave (duel sibling)
- Web change: DARBE-H! is live as the third VETO-H! / GETT-OH! sibling. Shared duel engine, own theme id `darbe-h`, 300 DRB cards, five crisis decks, KP, telex/briefing visual identity, procedural card faces. Canonical route `/oyna/darbe-h`. Saves/settings/onboarding isolated; no shared `tariklab.duel.*` fallback. İHTİLAL untouched.
- Content: yes. Artwork: procedural SVG (no painted webp pack). Audio: no.
- Gameplay/rules: shared generic duel rules; unique cards/decks/copy. VETO/GETT catalogs unchanged.
- UI/presentation: own theme tokens on the shared shell (ink navy / telex amber).
- Shared-content source: no.
- Native follow-up: yes (paused) — later standalone DARBE-H! should carry this catalog and isolation, not a VETO reskin.
- Commits: `grok/darbe-h-full-wave`.

### 2026-09-18 — İHTİLAL original Kalem Masası (full wave)
- Web change: İhtilâl is live. Original digital-first ruleset (five desks, ink/seal/heat, Hüküm 10, aftershocks, counter window). 204 authored files, 6 archetypes, seeded AI, 3-slot save V1, tutorial, closing report, oxblood-on-paper visual identity. Canonical route `/oyna/ihtilal`; `/ihtilal` redirects. Old teaser (ALTI OK / KIRAT / 2015 credit) removed.
- Content: yes. Artwork: no (procedural CSS/SVG). Audio: no.
- Gameplay/rules: yes — new game. Closed waves untouched.
- UI/presentation: yes — own iframe shell, not duel-core, not next-wave.
- Shared-content source: no.
- Native follow-up: yes (paused) — later standalone İhtilâl should carry this ruleset and catalog, not a board-game reskin.
- Commits: `grok/ihtilal-full-wave-original`.

### 2026-09-18 — İHTİLAL adversarial final integration
- Web change: Final audit made Hüküm pacing the normal close instead of the turn cap, made shared Isı mechanically active at 50/75 and naturally capable of reaching 100, and removed seat-dependent deck RNG. Holding two locks now writes +1 Hüküm per turn; the tutorial/help documents the shipped lock threshold and heat bands.
- Content: no. Artwork: no. Audio: no.
- Gameplay/rules: yes — lock tenure, heat tempo bands, player-scoped once/repeat guards and archetype ink tuning. A 1,296-match mirrored matrix closed at Hüküm 1,235 / time 51 / dağılma 10, median 11 turns / p95 25, with decisive archetype rates inside 40–60% and low seat skew.
- Save/state: Save V1 namespace/version unchanged. AI profile now survives reload; hostile maps/logs/memory and duplicate pending rows are bounded; duplicate card zones fail closed; 25x reload stays deterministic.
- Shared duel preflight: VETO-H!/GETT-OH! legacy settings and onboarding now migrate once into theme-specific keys; reset sentinels stay isolated.
- UI/presentation: copy truth only; visual hierarchy and layout unchanged.
- Shared-content source: no.
- Native follow-up: yes (paused) — carry the final pacing, heat, save and seeded-deck rules into any later standalone İHTİLAL build.
- Commits: `gpt/ihtilal-final-integration`.

### 2026-09-18 — Preflight integration fixes (closed waves frozen)
- Web change: DEVLET catalog icon `tc-sim-devlet` now resolves to the existing devlet glyph instead of the Labirent fallback. Sitemap lists every live play route plus `/ihtilal`. Service worker module graph includes `/games/son-kasaba/`. VETO-H! and GETT-OH! settings/onboarding persist on per-theme keys with a one-time shared-key fallback.
- Content: no. Artwork: no. Audio: no.
- Gameplay/rules: no — Waves 1–5 and VETO/GETT mechanics untouched.
- UI/presentation: DEVLET portal card icon only.
- Shared-content source: no.
- Native follow-up: no.
- Commits: `grok/ihtilal-full-wave-original` (preflight commit).

### 2026-09-18 — TC SIM: DEVLET multi-period catalog truth closure
- Web change: Catalog-facing TR/EN summary now reflects the shipped multi-period runtime (six selectable period packs plus the 1923–2030 grand campaign) instead of describing only the historical 2002–2005 vertical slice. Historical design/handoff documents retain that milestone with explicit supersession notes.
- Content: no. Artwork: no. Audio: no.
- Gameplay/rules: no — route, game id, save V2, period/policy/event engines and all gameplay files are unchanged.
- UI/presentation: copy only; no layout or component change.
- Shared-content source: no.
- Native follow-up: no.
- Commits: `gpt/post-wave5-devlet-catalog-closure`.

### 2026-09-17 — TC SIM: DEVLET content-max (Wave 5)
- Web change: Content-only Wave 5 expansion of TC SIM: DEVLET on the frozen causal core. Authored dossier events, delayed continuations, exclusive policy-path families, cadre flavor overlays, policy prose and State Form traces. Persist in existing `devletDepth.content` (`chains` / `exclusive` / `once` / `waiting[]`). Content choices do not consume the two monthly policy slots.
- Catalog: `public/games/next-wave/devlet-content.js`. Floors met: 329 authored nodes, 107 chains, 231 delayed continuations, 12 exclusive families, 20 cadre profiles, 22 dossier traces, 77 policy-prose entries. 2002 POLICIES=48 / EVENTS=62 unchanged.
- Content: yes. Artwork: no. Audio: no.
- Gameplay/rules: no (fiscal causality, entropy recovery, crisis/form math, cadre competence, save V2 frozen).
- UI/presentation: yes — agenda dossier card, policy rationale/short/medium/long/risk lines, institution cadre flavor, period-file State Form traces. No new screens.
- Shared-content source: no.
- Native follow-up: yes (paused) — later standalone TC SIM: DEVLET should carry this catalog and overlay contract, not the website controller.
- Commits: `grok/wave5-tc-sim-devlet-max-content` (not merged to main).

### 2026-09-17 — TC SIM late-life content patch (65+)
- Web change: Mini content-only patch for TC SIM. Authored life events now continue after 65 (bands 65–69, 70–74, 75–79, 80+): retirement identity, consulting vs leaving work, adult-child money/role, housing downsize vs stay, family near vs independent, club vs home rhythm, partner pace, care, grief callbacks, independence/keys, photo-box legacy. Frozen engine stays (arcs, arrears, commute, retirement math, death/inheritance, save v6, 6-week scheduler, actor-memory core, callback context guards, dossier outcome math).
- Catalog still `public/games/tc-sim/js/life-content.js` via `flags.lifeContent`. New exclusive families `late-work` / `late-home` / `late-family` / `late-circle`. Retired players no longer receive the jobless/status-dinner callbacks.
- Content: yes. Artwork: no. Audio: no.
- Gameplay/rules: no.
- UI/presentation: no.
- Shared-content source: no.
- Native follow-up: yes (paused) — later standalone TC SIM should carry the 65+ catalog.
- Commits: `grok/wave4-tc-sim-late-life-content` (not merged to main).

### 2026-09-17 — TC SIM content-max (life events, voices, delayed chains)
- Web change: Content-only Wave 4 expansion of TC SIM. Frozen engine stays: 10 life arcs, commute/arrears/CASH_FLOOR, actor memory core, 4 delayed engine events, education-leverage once-per-life, goals/opportunities, Life Dossier outcome math, save v6 keys `tlab-tc-sim-slot-1..3`.
- Catalog in `public/games/tc-sim/js/life-content.js`: 128 authored nodes, 49 multi-stage chains, 12 exclusive families, 18 auto delayed callbacks, 7 actor voices, 12 dossier trace templates. Persist via existing `flags.lifeContent` (`chains` / `exclusive` / `once` / `waiting[]`). Content delayed callbacks do not occupy `lifeDepth.pendingEffects`.
- Content: yes. Artwork: no. Audio: no.
- Gameplay/rules: no (arc math, arrears conversion, commute zones, dossier outcomes unchanged).
- UI/presentation: yes — people list/detail voice lines and help “Risk ve sonuçlar” copy only; no new screens.
- Shared-content source: no.
- Native follow-up: yes (paused) — later standalone TC SIM should carry this catalog and voice overlay, not the website controller.
- Commits: `grok/wave4-tc-sim-max-content` (not merged to main).

### 2026-09-15 — Kayıp Telefon content-max (trace + footprint buffer)
- Web change: Catalog buffer on the Wave 3 Kayıp Telefon content-max (extra notes/photos/contradiction pieces) plus bilingual contact `relation` pairs and actor/mislead rows in the existing `caseReport.traces` cap.
- Content: yes. Artwork: no. Audio: no.
- Gameplay/rules: no.
- UI/presentation: yes — contact relation now pair-renders; report traces prioritize ending/decision/privacy.
- Shared-content source: no.
- Native follow-up: yes (paused) — later standalone Kayıp Telefon should carry the buffered catalog and trace contract.
- Commits: `grok/wave3-kayip-telefon-max-content` (not merged to main).

### 2026-09-15 — Kayıp Telefon content-max
- Web change: Content-only Wave 3 expansion of Kayıp Telefon. Deduction engine, 5 critical facts, theory/confidence math, 5 endings, intimate-file list, restrained 72-pressure solve, save keys `tariklab.nextwave.kayip-telefon.slotN` and V2 schema are unchanged.
- Digital footprint: 80+ message pieces (thread overlays, not save-copied), 30+ notes/drafts, 20+ photo/media metadata items, calls/calendar/files/voice density, 9 distinct contact voices, 5 side-secret mini-threads with extra routes, exclusive siblings and seed-sensitive flavor text.
- Content: yes. Artwork: no. Audio: no.
- Gameplay/rules: no (ending priority, privacyPressure, ownerRisk, INTIMATE list frozen).
- UI/presentation: yes — found-phone chrome polish only (contact cards, photo meta, note drafts, report traces); no redesign, no iOS/WhatsApp clone.
- Shared-content source: no.
- Native follow-up: yes (paused) — later standalone Kayıp Telefon should carry this catalog and overlay contract, not the website controller.
- Commits: `grok/wave3-kayip-telefon-max-content` (not merged to main).

### 2026-09-15 — SON 100 GÜN + SON KÖY MANAGER content-max
- Web change: Content-only Wave 2 expansion of Son 100 Gün and the Son Kasaba rename to **SON KÖY MANAGER**. Engines, save keys, 2-action/day, 5-phase math, crisis formula, 3-decision/month, 24-month campaign, 8 cohorts, 6 institution modifiers, 7 investor grant/control numbers and 7 ending conditions are unchanged.
- Son 100 Gün: +80 authored events, 22 mini-arcs, 34 delayed callbacks, actor-memory and preparation-sensitive follow-ups, exclusive branches, dossier traces. Content flags in existing `flags.sonArcs`. Phase/forecast/preparation/crisis/dossier visual polish only.
- SON KÖY MANAGER: user-facing rename; canonical route `/oyna/son-koy-manager`; `/oyna/son-kasaba` remains an alias. Save id stays `son-kasaba`. 12 NPC bibles, 9 group voices, 7 investor voices, 24 chains / 105 extra nodes, Anadolu toprak/kiremit manager chrome. Content flags in existing `flags.townArcs`.
- Content: yes. Artwork: no. Audio: no.
- Gameplay/rules: no.
- UI/presentation: yes — theme polish and manager chrome only; no redesign.
- Shared-content source: no.
- Native follow-up: yes (paused) — later standalone titles should carry these catalogs, village identity and the route alias, not the website controller.
- Commits: `grok/wave2-max-content-son-koy-manager` (not merged to main).

### 2026-09-15 — Racon Manager + Apartman content-max (narrative chains)
- Web change: Content-only expansion of Racon Manager and Apartman on the existing Depth Framework. No engine rewrite, no save-schema change, no election/recovery/proposal math change. New authored NPC/household bibles, multi-stage event chains, delayed callbacks, exclusive branches and identity/politics-sensitive copy. Chain state persists in existing `flags.chains` / `flags.chainFlags` and `depth.delayedEffects`.
- Racon Manager: 16 NPC bibles; 24 chains / 96 nodes; identity-toned copy on 21 nodes; 12 mutually exclusive chains; delayed chain-echo callbacks; crew memory only (people memories still stripped on load). UI: existing olaylar list now renders chain choice buttons (`data-act="chain-choice"`). Catalog lives in `public/games/racon/content.js`.
- Apartman: all 16 catalog households deepened (14 in-game); 24 chains / 95 unique nodes; late-game 4th stages; 8 exclusive chains; resident↔resident relations; macro/election-gated nodes. Unresolved `activeEvent` auto-bekles on week close so long runs cannot soft-lock. UI: small `.apt-event` continuation card only.
- Content: yes. Artwork: no. Audio: no.
- Gameplay/rules: no (vote retain ≥42, recovery fail <38, proposalCounts −0.15/week, identity scores from job orders only).
- UI/presentation: yes — continuation labels/memory hints only; no redesign.
- Shared-content source: no.
- Native follow-up: yes (paused) — later standalone Racon/Apartman titles should carry these chains and household/NPC bibles, not the website controller.
- Commits: `grok/racon-apartman-content-max` (not merged to main).

### 2026-09-14 — Depth Framework wave 1: Racon Manager + Apartman
- Web change: Incremental systemic-depth pass limited to Racon Manager and Apartman. A small shared depth primitive supplies durable actor memory, delayed-effect settlement, event cooldowns and risk bands without replacing either game's controller or visual identity.
- Racon Manager: job orders now build a saved Racon identity, write memories to participating crew, schedule causal callbacks and show finance/police/crew risk before critical orders. End-of-run output includes a concrete loss cause and recent decision trail.
- Apartman: v2 normalization adds durable resident profiles/memories/relations, confidence, opposition/alliances, delayed proposal consequences, cooldown-backed issue selection, building phases, periodic confidence votes with a recovery window, transparent danger warnings and causal run history. New games use fourteen persistent households; legacy sixteen-resident saves remain intact.
- Content: yes (short causal callback and warning copy only). Artwork: no. Audio: no.
- Gameplay/rules: yes — identity/memory/delayed consequences in Racon; resident politics, confidence election and macro building progression in Apartman.
- UI/presentation: yes — risk previews, confidence/politics state, warnings and history summaries; existing responsive structures retained.
- Save: Apartman schema normalizes v1→v2 in place and now keeps a valid per-slot backup. Racon keeps `racon_v1` and fills the optional depth fields during its existing migration.
- Shared-content source: no (no authored card/art bundle changed).
- Native follow-up: yes (paused) — standalone versions should later reproduce the causal/memory contract, not share the website controller.
- Commits: ships with the first-wave depth implementation commit.

### 2026-09-12 — VETO-H! + portal
- Web change: Approved 300 Astra card illustrations (576×384 WebP) and prism/spectrum portal background
- Content: no (authored cards unchanged)
- Artwork: yes
- Gameplay/rules: no
- UI/presentation: yes (prism cover crop; card art `object-fit: cover`)
- Shared-content source: yes (`tayaz-maker/tariklab-content` created)
- Native follow-up: already done (`tariklab-app` tag `veto-h-native-pilot`). Native paused after this.
- Commits: web `8355384` / merge `7eec58f`; content `d6fa1d6`; app `dc610c4`

### 2026-09-13 — VETO-H! + GETT-OH! mega refinement
- Web change: Humanized TR/EN card copy (IDs/mechanics unchanged); 5 AI profiles; match action history; post-match analysis + OP graph; inspector related cards; VETO-H! campaign styles + election-night result + campaign file; GETT-OH! neighborhood identity; drag/drop with tap fallback; hover/dblclick/long-press inspector; valid-target glow; rejection copy; keyboard 1–5/Esc/Space/I/H/A; UI scale / card size / table density
- Content: yes (TR/EN display copy)
- Artwork: no
- Gameplay/rules: no (AI weights only; identities cosmetic)
- UI/presentation: yes
- Shared-content source: yes (`tariklab-content` VETO-H! authored fields + new GETT-OH! `games/gett-oh/cards.json`)
- Native follow-up: yes (paused) — later standalone titles need: humanized names/copy, AI personalities, telemetry/history, post-match analysis, card relationships, campaign styles, election-night result, campaign history, neighborhood identity, drag/drop, inspector gestures, target glow, rejection explanations, keyboard/mobile controls, UI scale, card size, table density, resolution/windowed/fullscreen
- Commits: web `509cc29` (copy) `4deb0c9` (AI/telemetry) `57edb79` (UX) `0029894` (tests/ledger); content `672bf82`; app untouched (`dc610c4`)

### 2026-09-12 — VETO-H! + GETT-OH! web design refoundation
- Web change: Shared `design.css` token contract for readable typography, spacing, card dimensions, controls, modal/inspector widths and density. Legacy chrome is loaded in a lower-priority CSS layer. VETO-H! uses cream/gold and institutional slate; GETT-OH! uses amber/tobacco/deep green.
- Setup: fixed DOM boolean handling for `aria-pressed` (previously emitted an empty attribute); selected chips now expose true/false, check marks, contrast and keyboard focus. Two-column desktop/single-column mobile setup, scrollable body, separate visible footer, focus/scroll retained on selection. Existing saved profile/campaign/neighborhood values feed the match; live AI uses the captured match profile. Cosmetic campaign/neighborhood identities remain cosmetic and are shown beside the hand.
- Inspector/history/settings: one card-name title, larger art and natural text wrapping; internally scrolling detail and mobile sheet; turn-grouped public flow with actor distinction, collapsible desktop rail/mobile dialog; labeled scale/card/density controls and display reset. Typed localized-text and numeric-stat fallbacks avoid rendering missing values as objects/null/undefined.
- Responsive: 1440/1280/1024/768/390 widths; table, hand and commands occupy separate rows so controls never cover the hand. Constrained screens scroll the table internally instead of shrinking body typography. UI scale 80/90/100/110/125 keeps text floors; card size and density persist.
- Content: yes (AI profile and cosmetic campaign/neighborhood TR/EN descriptions only; no card copy changed)
- Artwork: no
- Gameplay/rules: no (AI weights, engine, telemetry model, post-match calculations and save schema unchanged)
- UI/presentation: yes
- Shared-content source: no (no authored card/art source changes)
- Native follow-up: yes, later standalone parity for this token system, setup semantics, modal/footer, inspector, history, settings and responsive layout. Native/Godot remains paused; `tariklab-app` untouched.
- Commits: `astra/web-duel-design-refoundation` (this entry ships with the implementation commit).

### 2026-09-12 — Restore visible gameplay flow
- Oyun Akışı now opens by default as the left rail at desktop widths of 1024px and above. The table stays centered and Card Inspector remains on the right. The existing button toggles the rail; smaller screens retain the flow dialog. Both web duel themes share this fix.
- UI only; no rules, cards, artwork, audio, save schema or native changes. Future standalone parity remains pending.

### 2026-09-13 — Deck presets, repaired setup, combos and catalog-wide how-to-play
- Web change: The five VETO-H! campaign styles and GETT-OH! neighbourhoods become **real 40-card deck presets** frozen in `public/games/<theme>/decks.json` (schema v1) instead of cosmetic labels; the chosen preset is exactly what is dealt, with the match seed controlling order only. Setup is a three-step wizard (deck → opponent style → summary) rendered in place, so a selection can no longer look like a dead click. Deck contents are inspectable before the match and from a new DESTELER tab in the Card Archive. Card relationships carry a derived mechanical reason (arar / çağırır / güçlendirir / korur / tetikler / malzeme olur / aynı seri) and a pair with no derivable reason is not shown, replacing the generic "Bu kartla iyi çalışır".
- How to play: every live catalog game's teaching surface rewritten to the same beginner structure (goal, screen, loop, actions, win/loss, controls, example, common mistakes). VETO-H! and GETT-OH! get a twelve-section bilingual guide. Apartman, Son 100 Gün, Kayıp Telefon, Son Kasaba and TC SIM: DEVLET move to structured sections shared by the front menu and in-game panel; Satranç, Amiral Battı, Labirent and Tek Taş gain goal/loop/win-loss/mistake sections. Racon, Bükücü, Hanedan and TC SIM already met the standard.
- Content: yes. SND-066 / SND-080 (the source's reprints of SND-065 / SND-079) now show their own names while keeping one shared rules identity; four overlong English names shortened; RCN-091..150 rewritten from import shorthand into Turkish sentences; six cards had English rules terms removed from Turkish text.
- Artwork: no.
- Gameplay/rules: two engine fixes. A material-free special summon (`fourGraveUnits` / `revealHandUnit`) stayed legal on a full unit field and resolved into nothing, letting the AI repeat it forever — a reproducible hang. Copy limits and name locks now key off a rules identity rather than the display name, preserving the reprint pairs' shared limit exactly. Save schema unchanged; card stats, effects, traits and costs unchanged.
- UI/presentation: yes. VETO-H! charcoal-slate/cream/gold/institutional-blue and GETT-OH! deep-green/amber/tobacco palettes (colour tokens only). On phones the action dock sticks to the bottom with its own scroll so turn actions cannot fall below the fold.
- Shared-content source: yes — `tariklab-content` needs `games/veto-h/decks.json`, `games/gett-oh/decks.json` and the renamed/rewritten card copy above.
- Native follow-up: yes (paused). Later standalone titles need: deck presets as canonical content, the three-step setup, deck browser, reasoned combo block, the rewritten how-to-play for every title, and the two engine fixes.
- Commits: web `7988ebf` (decks/setup/combos) `bf2641d` (card content) `3388ad2` (how-to-play) `5dd9805` (theme/mobile/gate); app untouched.

### 2026-09-13 — Duel parity, full board, navigation and hand-card hotfix
- Web change: targeted repair of six reported defects in the two duel games. No new features, no redesign of the Astra layout, deck system, how-to-play, AI personalities or card content.
- **Human/AI rule parity**: the engine was already symmetric — both seats issue actions through the same `legalActions` → `dispatch` → `rejection` path, and nothing lets either side exceed one Normal Summon/Set per turn (two with a card granting `extraNormalMaxLevel`). Support sets have never been capped per turn for either seat. What looked like the opponent playing three cards in one turn was the **action history grouping only by turn**, so a legal sequence spread across Hazırlık / Hamle 1 / Hamle 2 read as one moment. The acting phase is now recorded on each event and shown in the flow, and How to Play states the rule in both languages. A new `scripts/duel-parity.test.mjs` proves the symmetry over 500+ matches across every AI profile and preset.
- **Complete board**: the duel table no longer scrolls internally. Opponent half, phase divider and player half are one board box at every viewport (1440/1280/1024/768/390/320), with the hand below it and the turn controls below that. Card sizes are unchanged — the room came from removing the internal scroll and tightening the board's own padding, not from shrinking anything.
- **Turn controls**: the action dock returns to normal document flow. Both pinned variants were tried and both failed — a sticky or fixed dock sits on the viewport floor and covers the hand by up to 90px however much space the column reserves beneath it. The button group is now centred in the gameplay column (0px skew at all twelve viewport/theme combinations).
- **Card Detail**: not reproducible on the current build (1,200 rendered details across both themes and languages scanned clean), but the guards are now permanent. `public/games/duel-core/render-safe.js` refuses to render nullish, non-finite, object or empty-array values as text while always keeping `0`, and the browser gate fails on any `null`/`undefined`/`NaN`/`[object Object]` reaching the screen.
- **Hand cards**: interior type scale down 1.5px (title 15→13.5px, type tag and stats 13→11.5px) with a clearer title → artwork → type → stats hierarchy, a two-line title clamp and tabular stat figures. Outer card size, artwork and information are byte-identical — the hand row measures the same 203px desktop / 185px mobile as before.
- **Navigation**: `Geri`, `Kapat` and `Ana Menü` now mean three different things everywhere. `Kapat` dismisses only the layer on screen and leaves the screen beneath it — and a half-finished duel setup — exactly as it was; reopening the wizard resumes on the step it was left on. `Geri` steps one level up and appears wherever a layer was opened from another layer. `Ana Menü` is the only control that jumps to the root. Escape follows `Geri` when there is a level above and closes the layer only when there is not. Every playable game now ships a visible way out of itself: `← Oyunlar` added to Hanedan, Labirent, Tek Taş, Satranç, Racon, TC SIM and TC SIM: DEVLET, plus an in-game `Ana Menü` for Hanedan and TC SIM (which saves before returning, so it can never lose a run).
- Content: no.
- Artwork: no.
- Gameplay/rules: no. The engine, AI weights, card stats, effects, deck presets, telemetry scoring and save schema are unchanged; the only engine-adjacent change is recording which phase an event happened in.
- UI/presentation: yes.
- Shared-content source: no.
- Native follow-up: yes (paused). Later standalone titles need the complete two-sided board, the three-way navigation semantics, the hand-card interior scale and the phase-aware action history.

### 2026-09-14 — Inspector null root cause, specific unavailable-action reasons, panel typography
- Web change: targeted hotfix to the VETO-H! / GETT-OH! `Kart Ayrıntısı` panel only. The gameplay screen is treated as locked from this pass: board proportions, hand-card outer layout, action dock placement, inspector width, page chrome, theme colours and overall spacing are untouched.
- **Null root cause (found, not guarded around).** `inspectBody` returns an array carrying a `null` in every slot an optional field does not fill. `$` has always dropped those, but the hover preview (`previewInspect`, fired after a 280ms dwell) passed that array straight to `replaceChildren`, which stringifies whatever it is handed — one literal `null` per empty slot, hence `nullnullnull…`. Only the hover path was affected, which is why click-driven passes reported the panel clean. Both insertion paths now share one `renderable()` filter, and a test asserts no call site spreads a nullable array into `replaceChildren` again.
- **Unavailable-action reasons.** New `public/games/duel-core/explain.js` turns an engine rejection code plus the live state into a specific sentence: which phase you are in and which would work, how many zones are actually free, the level-to-tribute count, the cost against the points held, turn one versus the wrong phase. Every sentence is derived from the rule in `rules.js` that produced the code; where the live state gives no specific answer the existing generic copy is returned unchanged rather than a guess. Each blocked action renders as a pair — the action's own name, worded as its enabled button would word it, then the reason — and when several actions share one blocker (usually the phase) it is stated once instead of repeated.
- **Panel typography.** Scoped to the inspector: body 16→15px, secondary 14→13px, meta 13→12px. Secondary copy inside the panel had been set to body size, which is what made the rail read as a wall; it now uses the secondary token. Hand cards, the board and the Oyun Akışı rail are untouched.
- Content: no. Artwork: no. Gameplay/rules: no — the engine, legality, AI, telemetry and save schema are unchanged; `explain.js` only reads state to word an existing rejection.
- UI/presentation: yes (inspector panel only).
- Shared-content source: no.
- Native follow-up: yes (paused). Later standalone titles need the `renderable()` child filter and the specific unavailable-action reasons.

### 2026-09-14 — Action economy, deck balance, AI fairness, match clarity and atmosphere
- Web change: the gameplay-quality pass for VETO-H! and GETT-OH!. The approved gameplay layout is unchanged — board proportions, hand placement, action dock, inspector width, rails, responsive architecture and menu structure are all as they were. Everything below is rules, content, copy or colour.
- **Action economy (the "AI plays three cards" report).** Re-traced from real matches rather than trusting the earlier "history display only" conclusion, which was incomplete. Turn one averaged five card plays and could fill all five unit zones before the opponent had moved, because only the Normal Summon had a per-turn limit — special summons and support sets had none. Two new limits, worded like the existing one and enforced by the same validator for both seats: **one Special Summon per turn** and **at most two support Sets per turn**. Traced after: specials per seat-turn max 1 (was 3), support sets max 2 (was 5), units on board after turn one 1.99 avg / 2 max (was 2.75 / 5), turn-one card plays 3.52 (was 5.05). Match length was unaffected.
- **Fairness.** `legalActions` exempted special summons from the shared validator (`action.type === "special" || !rejection(...)`), so the action list and the validator could disagree and any rule added to the validator did not reach specials. Every candidate now goes through `rejection()`. Parity tests cover both new caps per seat, and that no offered action is refused by the validator.
- **Deck balance.** All ten presets audited and rebalanced with existing cards only. VETO-H! ran 30–75% and GETT-OH! 25–77.5%; over 2400 simulated matches they now run 42.9–56.7% and 45.4–58.3%, first seat 51.2% and 50.1%, with zero illegal actions, invalid states, NaN, loops or deck-outs. Opening hands were never the problem (4.2–5 playable of five); the lists were. No cards added, no preset renamed, identities intact.
- **AI.** The `patient` profile lost to a random-move opponent (22.5%) because its attack gate wanted a 3000 ATK advantage that the scoring formula cannot produce. Retuned to its stated intent; it now wins 92.5% against random and remains the slower profile. All five profiles beat random play and stay distinct.
- **Match clarity.** Anything that was not a battle, draw, move or phase fell through to a bare "Rakip: Etki". `flow-copy.js` words every event as who did what and what it meant, reading the `reason` the engine already recorded on each move, so destroyed, banished, negated, stolen and tributed cards are all explained. Real matches now run with zero unexplained lines.
- **Onboarding.** A six-step first-duel guide anchored to the existing board, shown once, skippable, replayable from the top of How to Play. It never covers or blocks the controls.
- **Card copy.** 67 VETO-H! and 96 GETT-OH! cards re-worded into each game's own vocabulary: engine shorthand removed, and the graveyard finally called Atılan Kartlar / Iskarta as the interface has always labelled it. Wording only.
- **Colour.** Category stripes, stat-strip tint, zone tints, phase underline and a soft table centre light per theme. Measuring contrast caught a bug shipped in the previous pass: hand-card level and type text was `--muted` on the pale card face at 1.46:1, now 17.2:1 and 14.5:1.
- Content: yes (card wording and preset membership). Artwork: no. Audio: no.
- Gameplay/rules: **yes** — two new per-turn limits, applied identically to both seats. Save schema unchanged; older saves read the new counters as zero.
- UI/presentation: yes (flow copy, onboarding, colour).
- Shared-content source: yes — `tariklab-content` branch `opus/gameplay-balance-clarity`, commit `70ab4f3`, carrying both games' `decks.json` and card text. Parity verified in both directions.
- Native follow-up: yes (paused). Later standalone titles need the two per-turn limits and the validator-authoritative action list, the rebalanced preset lists, the flow narration with move reasons, the first-duel guide, the `patient` retune, and the card vocabulary.

### 2026-09-18 — DARBE-H! Repair II: T1 hand-fusion opening bomb closed, sibling defect surfaced
- Web change: DARBE-H! only. Root-caused the balance regression the prior repair's own verification found (Karargâh a replacement crown at 62.5%, İstişare a replacement dead deck, first-mover regressed to 61.8%) instead of tuning decks around it.
- **Root cause.** The shared engine's fusion-material selector defaults to `zones: ["hand", "units"]` when a card's `traits.materials` does not say otherwise (`public/games/duel-core/summoning.js`). DARBE-H!'s six expansion boss fusions (DRB-235..240) never overrode it, so a player could special-summon a 2300-2800 ATK body on turn one straight out of the opening hand for a paraf fee alone — zero board investment, zero tempo cost.
- **Fix, scoped narrowly.** Only DRB-235..240 (`scripts/build-darbe-h-cards.py`) now declare `zones: ["units"]`: their materials must already be standing on the field. Bilingual text updated to say so (TR "sahadaki", EN "on the field"). Core DRB-068..073 — the first-150 freeze — were not touched and remain byte-equivalent to the parent commit.
- **Result, independently measured over 3000 mirrored matches:** deck rate spread 26.2pt → 9.8pt, every matchup cell inside 35-66% (no hard lock, no dead deck), first-mover rate 61.8% → 59.5%, opening delta 23.6pt → 18.9pt. `scripts/darbe-h-balance-closure.test.mjs` (env-gated, `DARBE_H_CLOSURE=1`) holds this to tight bands as a repeatable gate; `scripts/darbe-h-balance.test.mjs` runs a fast 250-match version of the same gate in ordinary `npm test`.
- **No deck-list tuning applied.** Four independent samples at four sample sizes all land inside tight bands from the fix alone; cutting cards from an already-healthy deck would be tuning against sampling noise, not fixing a defect.
- **Sibling A/B (mandatory before any further DARBE tuning), instructive finding for a future pass:** the same turn-1 hand-fusion pattern is not DARBE-specific — it is the shared engine's own default. GETT-OH! hand-fuses on turn one in 858/1000 sampled matches and VETO-H! in 109/1000, both far more often than DARBE-H! ever did, yet their first-mover/opening-delta numbers are lower than DARBE-H!'s residual. VETO-H!, GETT-OH! and the shared engine are unchanged in this pass — this is recorded as a master-freeze observation, not acted on here.
- New instrumentation, reusable for any duel-core theme: `scripts/darbe-h-sim.mjs` (`playMatch`, `runMatrix`, `summarize`, `openingDelta`, `deckConcentration`, `assertHealthyMeta`), `scripts/darbe-h-diagnose.mjs` (Stage A/B/C/sibling CLI), `scripts/darbe-h-instrument.test.mjs` (harness self-tests).
- Content: no (six cards' cost wording only). Artwork: no. Gameplay/rules: yes — a DARBE-H!-only material-zone restriction on six cards; shared engine, VETO-H!, GETT-OH! and every other game untouched.
- UI/presentation: no.
- Shared-content source: no.
- Native follow-up: yes (paused). The material-zone default and its sibling exposure belong in the native port's own review; do not port the DARBE-only override as if it were a shared-engine fix.

### 2026-09-19 — Master Freeze Check before Astra: repo-truth audit, no code change
- Web change: none. Repo-wide audit only — see `docs/MASTER_FREEZE_CHECK.md` for the full record.
- **Inventory:** all 18 catalog games (`src/lib/games.ts`) reconciled against routes, sitemap, SW cache, credits.html and production; no orphan/stale/duplicate surface found. Hayat confirmed retired with no accidental exposure. SON KÖY MANAGER canonical/legacy dual-route confirmed working end-to-end in-browser. TC SIM: DEVLET's 1923–2030 scope confirmed current; the only "2002–2005" text left in the repo is a design doc that already labels itself historical.
- **Racon Manager:** the 2026-09-04 `RACON_MANAGER_AUDIT.md`'s critical findings (inconsistent cash ledger, two unlimited-money/reputation exploits, silent save corruption, residual football-manager structure) are all covered by current, passing regression tests (`racon-final.test.mjs`, `racon-apartman-content.test.mjs`) shipped in a later, undocumented-in-the-ledger pass — reconciled here rather than re-fixed.
- **Shared duel-core fusion classification (mandatory audit, not a fix):** independently root-caused GETT-OH!'s ~84–86% T1 hand-fusion rate to a single card, RCN-083, whose material spec (`{"count":2,"differentSeries":true}`) is a generic any-two-cards requirement unlike every other core fusion card in any of the three sibling themes (all of which require two *specific named* series). A 500-match attribution run attributes ~83% of T1-fusion plays in T1-fusion matches to that one card. Classified **B — measurable issue for Astra's six-gated high-protection repair**, not intentional identity, not a technical blocker, not fixed in this pass. DARBE-H!'s verified balance and the shared engine were not touched.
- **İHTİLAL:** diagnosed only, not reworked. 1,296-match balance matrix (existing test, re-read not re-run-differently) shows all six archetypes inside the enforced 40–60% band with Nöbetçi (57.2%) and Heyetçi (44.8%) at the edges — flagged for Astra's tier-2 balance pass. Live playthrough found a legible archive-styled UI, clean rendering, and an already-strong rock-paper-scissors archetype identity worth preserving.
- **Tests/build:** full `npm test` green (1,307/1,308 pass, 1 intentionally env-gated skip), typecheck clean, lint 0 errors, build succeeds, `git diff --check` clean.
- **Browser/production:** all 18 live surfaces smoke-tested (desktop+mobile, iframe-content level); production HTTP and deployed catalog bundle reconciled against current main.
- Content: no. Artwork: no. Gameplay/rules: no. UI/presentation: no. Shared-content source: no.
- Native follow-up: no code shipped this pass; the GETT-OH! RCN-083 finding and the İHTİLAL balance-edge finding are both handed to Astra, not the native track.

### 2026-09-19 — Post-launch: PWA precache and İHTİLAL interaction repairs
- Baseline: `e091644e70f5d257adb96591d0690d065416b701`; branch `astra/post-launch-upgrade-sweep`. Evidence and retained limitations: [POST_LAUNCH_UPGRADE_SWEEP.md](POST_LAUNCH_UPGRADE_SWEEP.md).
- Web change: restore generated JS/CSS precache injection with an explicit build contract; retain the current static shell, cache name and network-first module policy. Production acceptance compares the emitted SW with the build output.
- İHTİLAL: cancel stale AI callbacks on menu/new/load; modal keyboard containment, Escape and focus return; card/archetype focus preservation; screen-entry scroll reset; narrow mobile label/header repairs; visible terminal save/quota status in existing TR/EN copy.
- Dependency: js-yaml 4.3.1→4.3.2, surgical lock-only advisory patch.
- Content: no. Artwork: no. Audio: no. Gameplay/rules/balance: no. AI decision policy: no. Save schema and namespaces: unchanged.
- UI/presentation: yes. Shared-content source: no.
- Native follow-up: paused. Future standalone İHTİLAL should preserve session-scoped AI work, accessible modal focus, and save-result feedback. No native repository was changed.

### 2026-09-19 — HANEDANIAN identity and canonical catalog route
- Baseline: `9e747ebf6de55cfb0eb526d0c56b63e4320259cf`; branch `astra/hanedanian-ihtilal-upgrade`. The current production/main baseline is newer than the original mandate's `e091644…`; its PWA and İHTİLAL lifecycle repairs are retained.
- Web change: rename the current catalog entry to **HANEDANIAN**, canonical slug `hanedanian`, route `/oyna/hanedanian`. Existing `/oyna/hanedan` canonicalizes to the same title and iframe through the play-route alias; the catalog still contains one entry for this game and 18 live games overall.
- Discovery and copy: TR/EN portal catalog, credits, sitemap and current documentation index point to the new identity and its strategy-map premise. Credits now correctly distinguish the new game’s Turkish-only runtime from the bilingual portal and other games, and its auto/previous/manual archive from numbered independent campaign slots. Frozen historical records and unrelated authored content are not rewritten.
- Artwork: retain the existing original crown/dynasty portal icon under the internal `hanedan` icon key. The site-wide TarikLab brand, OG cards and favicon are unchanged. Audio remains disabled.
- Save namespaces: no other game's key or slot data is renamed by this catalog change. The new game and legacy compatibility are documented in [hanedan/README.md](hanedan/README.md).
- Compatibility: the shared and React English catalog dictionaries retain `hanedan` as an alias of the current `hanedanian` translation, so cached callers do not revive stale branding. The i18n coverage gate now reads every current catalog slug instead of a frozen partial list, with a separate exercised legacy-alias translation check.
- Verification for this surface: 42 docs/catalog/go-live/credits/i18n/sitewide checks pass; direct execution of the catalog resolver confirms both old/new names select the same unique entry and the SON KÖY MANAGER alias is unaffected. Whole-game/browser/offline acceptance is recorded in the upgrade's release report rather than inferred from catalog tests.
- Shared-content source: no shared artwork or content bundle changed in this pass. Native follow-up: paused; any future standalone build should use HANEDANIAN as its product identity and retain the explicitly documented legacy access path.

### 2026-09-19 — HANEDANIAN strategy runtime and İHTİLAL decision flow candidate
- Web/gameplay: independent HANEDANIAN world, economy, settlement/army/scout/AI/trade/diplomacy/campaign modules replace the active old runtime. Original HANEDAN and save keys remain in the explicit legacy route. New art is procedural canvas/SVG; no borrowed game assets or new dependencies, audio stays disabled.
- Persistence/offline: new IndexedDB auto/previous/manual archive and validated checksum envelope, export/import, journal recovery and stale-write protection; dedicated complete-package worker versioned from build content. No cloud save or cross-origin automatic transfer.
- İHTİLAL: clear role/goal/legal-action/result, engine-derived preview, delayed queue, automatic continuation; legal-counter filtering and post-counter victory resolution repair the engine. Existing card values, AI policy, manual save schema and slots remain. User explicitly permits further engine redesign if real usability evidence requires it.
- Validation: full suite 1,415 passed, 0 failed, one existing opt-in skip; typecheck/build passed, lint zero errors. Vercel preview READY. Actual browser/mobile/offline acceptance is blocked, campaign duration is below target, and production is not changed. See [release candidate QA](hanedanian/RELEASE_CANDIDATE_QA.md) for evidence and remaining gates.
- Shared-content source: no. Other games' mechanics: unchanged. Native follow-up: paused; future ports need the new deterministic simulation and save/worker contract, and must retain old-save access rather than falsely converting campaign models.

## Release candidate campaign pacing and acceptance gates (in progress)

- Continue PR #33 on `astra/hanedanian-ihtilal-upgrade`, starting at `9a5b2550a96438e4efe306c7335e887bbd3fb123`; production/main baseline `9e747ebf6de55cfb0eb526d0c56b63e4320259cf`.
- Replace stockpile-only victory with six developed regions, settlement specialization, consumed local investments and real cross-region supply, followed by route-specific regional finale. Building timers and 12× remain unchanged. Optional campaign metadata preserves existing v1 saves.
- Standing supply orders use ordinary caravans, ownership, capacity and travel rules; demobilization allows upkeep reduction after major wars. No free production or instant logistics.
- Add deterministic campaign probes and dedicated Chromium acceptance jobs, including native touch and genuine service-worker/IndexedDB offline reload. Results are pending; these changes are NOT release approval.
- Native/Godot remains paused. No shared art or audio changes.

## Release-candidate verification progress

- All 60 legal campaign probes completed all three routes; 60 adversarial policy
  probes produced no victory. Earliest normal victory is minute 39,000 (10.83h at
  1×); AI stayed within seven settlements and all resources remained finite.
- Chromium verified both desktop sizes and 360×800 touch gameplay through actual
  founding expeditions and save/continue, with no console errors or horizontal
  overflow. İHTİLAL first action, persistent effect feedback and match conclusion
  passed on desktop/mobile; screenshots reviewed. Engine redesign unnecessary.
- Fixed a real manual-save/close race that could reopen the menu after dismissal.
  Offline, twenty-minute mobile soak and final production validation remain gates
  until their dedicated CI runs complete. Latest public main is still baseline.

## P1 regression found during candidate closure

Latest full Chromium regression exposed a 320px VETO-H board briefly widening to
570px during card travel and viewport resize. The design stylesheet overrode the
motion containment from `table.css` with `overflow: visible`. Restore horizontal
clipping on the table workspace while retaining vertical depth and the hand's own
scroll area. Existing overflow assertions remain unchanged; full duel/sitewide
Chromium must pass before integration.
## 2026-09-19 — HANEDANIAN production presentation pass

- The shared `/oyna/:slug` HTML-game chrome is reduced from 44px to a 36px command strip for every catalog game; mobile keeps only the back affordance and language control visible.
- HANEDANIAN now uses a compact command HUD, a contextual three-step first-run guide, clearer tile decision framing, and a richer procedural atlas treatment without adding image payloads.
- Simulation, campaign balance, saves and audio policy are unchanged. Web-only presentation work; no native parity action is required.
# 2026-09-20 — Global interactive-language + TR/EN closure

- Audited the 18-game production catalog, portal and Resources against the shared identity → importance → forecast → causal result → next-decision contract.
- Added a presentation-only HANEDANIAN EN layer that reacts to the outer shell language without writing save state, consuming RNG or revealing unscouted information.
- Replaced retired action-cap and single-building descriptions with the current focus/capacity/effort/site-management mechanics.
- Added one data-driven decision brief to the shared duel inspector for VETO-H!, GETT-OH! and DARBE-H!; card rules remain the source of truth.
- Preserved the sealed JITEM teaser and the bilingual personal attribution note.

### 2026-09-22 — Ultimate visual candidate
- Web change: continuous shaded HANEDANIAN material field, traced ridge belts and dark noble chrome; DARBE original noir WebP scene plates in existing SVG transports and larger art in hand/archive/detail.
- Content: no
- Artwork: yes (60 original DARBE scenes, 300 editions)
- Gameplay/rules: no
- UI/presentation: yes
- Shared-content source: no
- Native follow-up: yes (paused); carry visual architecture when native resumes.
- Commits: astra/hanedanian-darbe-ultimate-visual (candidate; not merged)

### 2026-09-26 — HANEDANIAN living atlas and point logistics
- Web: original zoom-aware procedural capital/town/fortification/POI miniatures; atlas-baked road, river and crossing relief; separate live ownership and observed/unobserved route cues.
- Gameplay: owned points can transfer between towns via a paid courier; source contribution persists until arrival, transfer legality is rechecked and cancelled couriers refund on return. Claim capacity reserves pending slots.
- Reliability: diplomacy-aware threats; correct founder production forecast; accessible SVG/DOM directory with the same tile/order flow; safe Pixi context-loss fallback and renderer cleanup.
- Save/schema: HANEDANIAN schema 1 and storage keys retained; optional courier fields validated; old campaign and pending-order saves remain readable.
- Assets: original code geometry only (A023); no new runtime dependencies or sound. Shared native content unchanged; native remains paused.
- Proof and release owner: docs/ASTRA_ULTRA_RUN_STATE.md and this checkpoint's PR handoff.
### 2026-09-30 — mobile DEVLET release unblocker (#103)
- Measured CI wide-to-narrow Regions failure: closed save details; visible Pixi overlay at x=23, width=320, right=343. TR and EN reproduce; open panel itself fits the viewport.
- Overlay now clamps to the remaining viewport width. Shared save panel stays below the real header, preserving the summary close target and scrollable content; old keys/schema and rules unchanged.
- Chromium TR/EN × 320/360/390: immediate resize, panel open/close, save/reload and Regions→Foreign→Regions PASS; 1,510 full site responsive checks PASS. Targeted tests 18/18; build/typecheck PASS, lint 0 errors/58 baseline warnings. Node 22 full run: 1,554 pass / 2 fail / 1 skip; failures were the DOM-less save fixture and authorized runtime UI hash. Narrow follow-up fixes both (11/11 relevant tests); full CI rerun required.
- Web-only UI/lifecycle fix; native paused. Production proof follows green protected CI.

### 2026-09-30 — ordered CI release integration (#101)
- #103 passed every protected job on fffc2b34 and merged as fc21dc91. TR/EN at 320/360/390 on both www.tariklab.com and tariklab.tayaz29.workers.dev passed real save/reload, panel close, immediate resize and Regions/Foreign transitions.
- Updated #101 on that exact main; shared/workflow/script changes still select the full browser/campaign/balance matrix. No test or soak gate is removed. Web-only tooling; game rules, saves and native pause unchanged.

### 2026-09-30 — HANEDANIAN release candidate (#102)
- Integrated the existing Living Atlas candidate with reviewed #103 and #101 content. Shared mobile save fix and complete CI routing are retained; HANEDANIAN save format and native pause are preserved.
- #101 merged as 513127f4 after every protected CI job passed. Full tests and real browser/campaign evidence are required on the new #102 head before its merge.
### 2026-09-26 — İHTİLÂL basin currents
- Single-player fictional basins now carry local information/trust/tension/capacity; directed effects travel along real adjacency with visible delay, filtering and one attenuated onward hop. Capacity aid never duplicates.
- Original procedural SVG/Pixi geometry shares the simulation's route/layer model. Closing rehearsal, arrival ledger and basin resilience connect decisions to the ending; no audio, external art, real map/person/institution or new dependency.
- Solo v1 key/envelope retained with validated optional network state and old-save fixtures; neighbour targeting, save recovery, terminal continuation, keyboard focus and renderer cleanup hardened. Legacy two-seat archive untouched; native remains paused.
### 2026-09-26 — Racon courtyard consequences
- Web: inherited save-order keys rejected; original fictional street labels, directed delayed neighbour effects and exact network-only closure rehearsal; pure render model with lazy Pixi / semantic SVG+DOM parity.
- Saves: existing three-slot RACON/1 contract and opaque street/item IDs preserved; optional bounded flow queue/history added. Audio/assets/new dependencies: none; A025 records code geometry.
- Native remains paused. Release handoff: `astra/racon-neighbourhood-consequences`; port the same rules/model only when native work resumes.

### 2026-10-04 — JITEM upstream #21 vendor/source sync
- Upstream #21 merged as `0c1fc08db3f050ebf34e237ef4fd1018ba223293` after Decision atlas run [37209063810](https://github.com/tayaz-maker/jitem-derin-ag/actions/runs/37209063810) succeeded on `11c567425c799b92a6442f1acdc77d180ec2c635`; merge used that expected head.
- Built the exact clean upstream SHA after `npm ci` with the unchanged embed builder. All 30 generated files match an independent rebuild; all 31 deployed-output files (including SOURCE.json) match the vendor directory. No compiled file was hand edited.
- Updated SOURCE.json, the integration-test source pin and the stale product identity SHA. Save key `jitem-derin-ag-v3`, schema 5, historical content, calculation rules and TarikLab shell are unchanged. No new artwork/media or gameplay scope; native remains paused.
- Reproduced the silence guard false positive in Pixi's unused video-alpha probe (`autoplay=false`); added only the exact generated chunk SHA-256 plus one-reference pin. All other noise/media checks still run. Targeted integration/silence 7/7, typecheck, build:dev and changed-test ESLint PASS.
- Upstream browser CI covers TR/EN × 1440/390/320 and lifecycle/save/fallback. Vendor browser/physical GPU/production checks remain release work; local browser installation was unavailable. Generated Pixi shader whitespace is preserved byte-for-byte; non-generated diff checks pass. SON KÖY work remains isolated.
- Full local JS run: 1,589 PASS / 1 FAIL / 1 existing skip (235 s); the sole failure was the reproduced Pixi probe guard, then corrected and rechecked 7/7. The separately completed TypeScript phase passed 54/54. Final-head CI must re-run the complete gate; `ci-changes.mjs` selects full browser, DEVLET, duel, campaign and balance checks.

### 2026-09-26 — TC SIM historical starts
- Web change: added fixed 18 April 1999 and seeded 1980s solo life routes through 1 January 2026; preserved Günümüz and `tc-sim-save` compatibility.
- Historical event cards carry event-specific official source URL, publication/access date, institution role and supported claim; uncited dated choices are explicitly fictional life prompts.
- Added deterministic choices and delayed life effects; browser coverage targets 1440, 390 and 320 px.
- Rebased on the #101 merge (`513127f`); retained main's phone `weekPlanHtml` decision layout and decision-network week close.
- Scope: TC SIM historical core only; no DEVLET #100, Pixi CI infrastructure or JITEM changes.
- PR: codex/tc-sim-historical-starts.

## 2026-10-04 — sıralı release kapanışı

- Web releases: #105 `7315055785fa90a46e87c1264c23cfdbb60b3d7b`, #107 `82c731c91b40894060936d9299a61644c970241f`, #106 `d1ea695b76fba15c284690c07cf818316cd97f10`; each merged after 7/7 successful checks.
- Both production hosts matched all Racon/JITEM/TC SIM game files (6/31/38). Per-host browser acceptance: 34 Racon checks, four JITEM restore/renderer scenarios, ten TC SIM starts/legacy/reload/delayed/final scenarios at 1440/390; no console errors or horizontal overflow. Durable hashes/results and screenshot artifact links: `docs/evidence/2026-10-04-release.json`.
- Shared security release: exact React Start 1.168.60 and transitive server-core 1.169.39; npm 10-compatible lock and version-only notices regenerated. No protection bypass or game redesign. JITEM remains upstream #21 `0c1fc08`, key `jitem-derin-ag-v3`, schema 5; source content/rules retained.
- Native remains paused. Test-only production proof branch stays outside main; physical GPU, lint dependency advisory and existing TC SIM lower-card layout limits are recorded in closure/status. Novella LATER; separate SON KÖY WIP untouched.

### 2026-10-04 — Çete Savaşları / silent outcome moments
- Explicit completed jobs project actual before/after state into a pure deterministic receipt; first success, closed contract, multi-crew operation or five-level threshold only. Ordinary actions, save load and clock ticks do not announce.
- Original CSS/SVG night blocks, ledger and connection traces; existing palette/fonts, no assets/audio/canvas. 2.2s visual, close/Escape, focus/hover pause, static reduced-motion, polite persistent announcement.
- Cash, reputation, pressure, net energy, crew commitment and newly set/extended reaction clocks come from the engine. No invented trust score or guaranteed future reward. Existing save key/schema 15 and all engine rules unchanged.
- Native standalone parity: presentation-only adapter/component to port later; native remains paused. CI verifies canonical legacy-save restore, focus, repetition, responsive geometry and deployed bundle evidence.

### 2026-10-04 — Wave 1 decision traces and permanent state artwork
- HANEDANIAN sealed order/queue progress; İHTİLÂL measured basin record/metric level; Racon street commitment/door-light-pressure marks. Separate game vocabularies/layouts, shared transient lifecycle only.
- Rules/content/save schemas remain unchanged. The only offline infrastructure change includes HANEDANIAN's new shared presentation dependency in its atomic package and content hash.
- Original-source register and paired before/after evidence contract: `docs/WAVE1_OUTCOME_ASSETS.md`. Native remains paused; no external assets or audio. Novella LATER; SON KÖY WIP untouched.

### 2026-10-05 — HANEDANIAN canonical HTML offline repair
- Release failure: Workers canonical `index.html` redirect was stored as a redirected HTML Response, then HANEDANIAN navigation reload failed. Main run `37246439763` / artifact `11319313487`; www Wave1 passed9/9.
- Scoped SW repair preserves HTML bytes/status/headers while removing only redirected HTML response metadata. Atomic install/versioning and user saves remain unchanged; native remains paused, no gameplay or asset change.
- Native redirect unit RED→GREEN; offline/version17/17, typecheck/lint/build PASS. Local HTTP browser baseline-negative/fixed online+offline/save fixture and required CI are pending; production is not yet accepted. Details: `docs/HANEDANIAN_OFFLINE_REDIRECT_FIX.md`.

### 2026-10-04 — separate map redraw performance
- İHTİLÂL/Racon retain base geometry and separate decision overlays, skip unchanged framebuffer resize, coalesce hidden updates, and choose same-model SVG under explicit memory/pixel budgets. No rule/content/save/asset changes.
- Instrumented actual renderers, paired 320/390/1440 screenshots/costs and all-live-route cold costs cover this scope. Inventory: `docs/MAP_PERFORMANCE_ASSET_AUDIT.md`; implementation/evidence contract: `docs/MAP_STATIC_CACHE_CHECKPOINT.md`. No asset deletion or claim of unmeasured network savings.
- Native paused; same presentation-only cache policy is a later parity task. Novella LATER; SON KÖY WIP untouched.

## 2026-10-05 — A1 HANEDANIAN release repair candidate

- PR #113, head `cac09e1341e6dbfd72ee41298557f88052ddf8c9`: redirected cached HTML is normalized; all mandatory download bodies finish before atomic package writes. No gameplay, save, shared content/artwork or native changes.
- Local targeted23/23, lint and build PASS. Real Chromium reproduces the minimal old redirect failure and passes patched 19-file online/offline save reload. Workers preview1440/390/320 passes exact-worker/two-reload/zero-error checks, artifact `11321769395`; preview is not production evidence.
- General CI and normal gated merge/two-host production closure remain pending. #111 is blocked until A1 closes. Native remains paused; B7 excludes generated raster trials from production.

## 2026-10-05 — A1/A3 closed; A2 and D5 independent release heads

- #113 merged normally as `375b83752df3d5e16c960797cf99634af0405d31`; exact head had9/9 checks plus Vercel SUCCESS. Main CI37256148777 also SUCCESS. Dedicated production run37256148798/job111593543370 passed www+Workers ×1440/390/320, two real reloads each, actual farm queue/seed/paused-clock save preservation,19/19 cached package, console/page/HTTP/network errors and horizontal overflow0.
- Artifact11322886877 contains24 screenshots/six traces/two results;33,774,583B exceeds32MiB local transfer limit. Browser assertions/logs are verified; these production pixels were not locally inspected. Physical GPU remains unverified.
- #111 rebased onto repaired main; head `eb5913d97ffe387033b315c1560ee25a691f263d`. Local68 targeted tests, lint and production build PASS. Fresh CI pending; no merge. Original map code unchanged from prior tested head; only fixture description and per-host artifact splitting changed in verification support.
- D5 #114 head `316355d72153e1804a906f3e2d5d62f2cd349577`: isolated three-file brace-expansion lock/consumer regression/evidence patch. Baseline2 PASS/12 FAIL → patched14/14 PASS; build/typecheck/lint/IP gates PASS. Fresh CI required. Shared run-state/ledger kept here to avoid overlap with #111. No application, save, gameplay, NOTICE or native change.
- B1–B10 accepted new art remains0/900; failed original vector probes are isolated outside production. B11 legal engine fixtures21/21 pass; reported browser/legacy-save P1 remains unconfirmed. C–F work and independent human gates remain open.

## 2026-10-05 — A2 production closed, D5 dependency release

- A2 #111 merged `a534289490f502f68e12d91803fbc3883de7d790`; exact-head10/10 checks plus Vercel SUCCESS; main run37258787799 SUCCESS. Browser job111601394043 passed Wave1 thirteen cases and Çete seventeen cases on each public host, and VETO/GETT legacy saves/300-card archives. Dedicated HAN run37258787888 passed six two-reload/save cases across both hosts and1440/390/320.
- HAN host-split artifacts11323133708/11322919338 were downloaded, digest-verified and six reload-2 screenshots inspected. Full evidence/limits: `docs/evidence/2026-10-05-a2-han-production.json`. Large production Wave1 artifact11323759638 exceeded32MiB local tool limit; CI assertions/logs verified, not locally inspected pixels. Racon mobile fullPage capture discrepancy stays open; physical GPU/full old-cache cohort are not claimed.
- D5 #114 exact head316355d passed8/8 checks plus Vercel and merged normally as `0383d24dce3e45fc1db16773da8b3a135bf51b6e`. Only development lockfile, real-consumer regression and source evidence changed; no app/native/save/rule/NOTICE change. Main run37260245958 SUCCESS: both hosts passed Wave1 13/13 and Çete 17/17; VETO/GETT archives/legacy saves and 24 deterministic UI scenarios passed. Workers/Vercel deployment checks for this exact merge SHA were SUCCESS. `npm audit` was not run after automatic approval review rejected metadata export; no bypass or broad security-clean claim.
- B1–B10 remain0/900 accepted art; three300-card semantic preparation branches are drafts, not release PRs. E anatomy discovery is documented separately; foundation and final360 have not started. No new visual scope merged.

### 2026-10-05 — B10 restored hand capture readiness candidate
- Test/evidence scripts require fixture UID + per-card manifest source/dimensions and bounded visible-image decode before each VETO/GETT legacy screenshot. No game/data/art/save/native changes; native remains paused.
- Visible placeholder/broken/absent images fail; clipped/offscreen lazy art is not forced. Existing duel browser gate now exercises deterministic readiness fixtures without changing workflow budgets.
- Local helper/CI guard tests 28/28, changed-script ESLint, typecheck, build:dev and production build PASS (migration step skipped under its existing no-DATABASE_URL contract). Local Chromium crashed at launch (SIGSEGV); browser CI and production proof remain pending. The identical legacy capture flow is shared by local CI and production callers. Owner Astra, PR none. Scope/evidence: `docs/DUEL_VISIBLE_ART_READINESS.md`.

### 2026-10-05 — #116 proof release closed
- Normal merge `9e50404c0573e1cf9e2dd7e623c9c8bd98b95e56`; exact-head8/8+Vercel and own main37270312084 SUCCESS. www+Workers each24 duel UI scenarios, VETO/GETT300-card archives and unchanged legacy saves; actual origins/11 hashes checked;8 production PNGs opened, artifact11328870080 digest verified.
- Test/evidence-only change; application, artwork/content and native output unchanged. Native remains paused. Full900-card redesign, offline upgrade and human gates stay open; see B10 checkpoint JSON for scoped evidence.
### 2026-10-05 — TC SIM job-start outcome (unreleased branch checkpoint)
- Web change: actual next-week job completion separates immediate cash/focus deltas from prospective salary/workload in one visible result panel outside collapsed inspectors/ledgers; silent 2 s CSS emphasis, static reduced motion and focus-preserving close.
- Content: presentation copy only (TR/EN/PL draft); Artwork: original CSS only; Gameplay/rules/save: no; UI/presentation: yes; Shared-content source: no new external asset.
- Native follow-up: yes, only after web release; native remains paused. Browser/offline/build transfer gates and PL native review remain open; no release claim.
- Commits: branch `astra/tc-sim-job-start-outcome`, based on `9e50404`; see `outputs/tc-sim-job-start-outcome/CHECKPOINT.md` in this checkpoint.

### 2026-10-05 — #117 TC result and #118 bounded rule proof released
- #117 normal merge `539df6ee8cd3fe1e56b4a7833bffcc8953765488` after9/9+Vercel: actual job-start result, rules/save unchanged. Dedicated production37276537798 attempt2 passed22 cases per host with four exact hashes; six PNGs inspected. First attempt rejected previous-main bytes before deployment completion; no gate changed.
- #118 normal merge `23fb636cbfb0c30ad86fb52467982785e1e298b5` after9/9+Vercel: test/workflow only, no artwork/content/native change. Production37277755646 passed12 cases per host,50 runtime/data hashes, eight PNGs inspected; all four DRB effects triggered in legal synthetic UI fixtures. Broader affected-save/natural-match allegation remains bounded OPEN.
- #117 own-main general CI was cancelled by the existing successor-push concurrency; #118 current-main full CI37277755938 SUCCESS; the cancelled #117 run itself is not labelled PASS. TC desktop narrow-label P1 has production DOM evidence and a separate CSS-only candidate; no full visual/i18n acceptance. Native remains paused.
### 2026-10-05 — TC SIM dashboard readability P1 (unreleased local checkpoint)
- Web presentation only: clear residual dashboard named areas/placement after the existing management desk moves panels; Inbox/Key people should use full row width. Parent production DOM confirmed the 7.609 px title defect.
- TC stylesheet only; shared engine/CSS, rules, data, save, localization and artwork unchanged. No native work; any native parity follow-up waits for a verified web release.
- 29 targeted tests, production build and typecheck PASS. Old-CSS/candidate browser comparison, full suite, CI and production remain open; see `outputs/tc-dashboard-row-layout/CHECKPOINT.md`.

### 2026-10-05 — #119 TC dashboard title release closed
- Normal merge `be160c95eb5283e5ed2ce8bf139ef7aa714d329d` after9/9+Vercel; main37282054896 SUCCESS. TC CSS-only8 lines/+324B; all game/rule/save/shared styles and native output unchanged, native paused.
- Dedicated37282054880 attempt2 passed22 cases on each public host, exact CSS/app/outcome hashes,76 dashboard measurements and12 non-dashboard null per host;1440/390/320, warm-worker offline reload and synthetic-v1 migration. Both ZIP digests checked,6 PNGs opened. Attempt1 stopped on old CSS before deployment readiness; no gate or timeout changed.
- Existing mixed EN/PL body copy, all-route old-worker/archive-save review and full visual/art quality remain open. Detailed IDs/digests/cost samples are in `docs/evidence/2026-10-05-tc-dashboard-layout-release.json`.

### 2026-10-05 11:52 UTC — approved card references and active priority
- Documentation checkpoint only; verified A1–A3/#113/#111 remain merged with two-host proof; main be160c95/full CI37282054896 SUCCESS. #116–119 immutable release evidence is retained.
- B3 exact approved targets recovered and visually inspected privately; reference pixels are not copied into web/canonical/native repos or used as asset material. Reference emblems, people, lettering and compositions are excluded.
- New art acceptance remains0/900. B10 pack/cohort validation and separate game-specific procedural surface work are in progress, not production. Latest user prioritizes B; unrelated local TC i18n b32a4dd is preserved/deferred. Native remains paused.

### 2026-10-05 — Grok card-art ownership handoff (documentation only)
- User assigned VETO/GETT/DARBE 900-card art/frame/generator/assets to Grok; Astra retains later immutable-data/engine/save/quality/release review and non-card scope. No new art or production output in this checkpoint.
- `docs/GROK_CARD_ART_HANDOFF.md` links exact published 300×3 semantic drafts, source hashes, canonical/shared-art sync, private references and build/manifest/offline acceptance. All 17 preparation tests passed; no art approval or human/GPU test claim.
- Shared-content repository remains `tayaz-maker/tariklab-content`; native paused. Existing #112 and preparation/probe branches preserved; old-source differences/GETT alias and pack overwrite risks explicitly retained.
- A1–A3 and TC #117/#119 are already released; current main `be160c95` and CI/two-host evidence cited in handoff. Final 360 report is gated on remaining products plus Grok production releases; no autonomous broad post-report fix wave.

### 2026-10-05 — TC SIM week-control translation P1 (unreleased local checkpoint)
- Web copy only: EN week-review button, time/focus label and week heading; missing PL time/focus label plus EN aliases to preserve the existing Polish overlay. Original TR keys, all game files/rules/save/card content and native remain unchanged.
- Real phrase/body API RED reproduced missing labels; 64 targeted tests, production build, typecheck and changed-script lint PASS. Existing 22-case browser gate now records exact visible controls before/after the decision and both offline reload paths; two changed dictionaries join the four unchanged game fingerprints.
- Browser/full suite/CI/two-host production are NOT RUN for this candidate. PL wording remains a draft requiring native review; no full-i18n closure claim. Native follow-up only after web release; see `outputs/tc-week-control-i18n/CHECKPOINT.md`.

## 2026-10-05 — Grok ownership / non-card release evidence
- Documentation-only: preserves #112/source branches; Grok owns all900 illustrations/frames/generators/assets, Astra later invariant review. No new card/runtime/workflow edits in this evidence PR.
- #120 merge1700e6a: exact-head9/9+Vercel; built22/22, www+Workers22/22 each, six released hashes and88 control records/host. Narrow TC control translation; full body/nativePL open.
- #121 merge9b4e169: exact-head9/9+Vercel; built37/37, www+Workers37/37 each, five hashes and148 measurements/host; save backup/raw retention/quota/warm offline proof. Main37314184406 still pending; own #120 main superseded/cancelled.
- First production runs rejected exact old assets before deployment; only failed jobs rerun after successful deployments. No gate/timeout/hash relaxation. Exact artifact/result/screenshot digests in release JSONs.
- B11 natural50matches/6,342actions produced no target summon/activation opportunity; not activation-resolution acceptance. P1/affected-old-save boundary open. E1/C1/C3 handoffs are discovery, not implementation; F remains unstarted until product+Grok releases, then report/classify only.

## 2026-10-05 — E1 Atlas foundation isolated implementation
- Separate static learning product `/atlas/yapi/` with original bounded SVG, content/source schema,13 broad structures, adult variants, front/back, layers/search/zoom and three-stop lesson. Portal/Resources add plain links; no game catalog/engine/save/card content changes. Native remains paused.
- TR/EN/PL draft copy, educational/accuracy/scope notices and per-field factual sources travel in one verified offline package. Independent expert and native Polish review are not performed; this is not a complete or clinically validated atlas.
- Atlas-only worker/build emission follows the root offline plugin so portal precache excludes Atlas. Hash/body regression closes stale incremental geometry; own package never edits root/card caches. Opus#123 file intersection is empty.
- Local52 Atlas tests/full1,874 PASS+1 existing skip/typecheck/build; actual HTTP package integrity checked. Real browser/CI/two-host production are still required and will be recorded at release, not inferred from unit evidence.
- User priority: Atlas first; no new save-recovery work. Grok/Opus card surfaces stay external-owned. Final360 site review transferred to another agent and removed from this workstream.

### 2026-10-06 — Atlas unified full-body expansion candidate
- `/atlas/3d/` now combines the existing lightweight 2D front/back atlas and source-linked 3D models in one workspace, with male/female switching and shared structure detail. The 2D silhouettes remain schematic; the 3D meshes are actual source geometry, not AI-generated anatomy.
- Expanded 3D source inventory: male BodyParts3D 4.0 (CC BY 4.0) and female Human Reference Atlas v1.5 (CC BY 4.0). The converter records source SHA-256, source mesh IDs and per-file hashes. 50 optional compressed geometry files are system/sex split and fetched only when selected; the verified core offline package is about 7.25 MiB. Attribution and missing anatomical coverage are explicit in the sources page and UI. No clinical completeness or expert validation is claimed.
- This candidate changes only the atlas and its packaging/tests plus a narrow ESLint exclusion for vendored 3D library code. Games, cards, rules and save formats are unchanged. No native output. Final 360° review remains assigned outside this workstream.
- Local gate before release: atlas 7/7 tests, production build, typecheck and lint (0 errors) passed; real Chrome 1440/390/320 2D/3D male/female scenes passed without page errors or horizontal overflow. Full-suite/CI/two-host production results must be recorded separately; this paragraph is not a release claim.
- Release audit: six existing core geometry files and two pinned Three.js distribution files are intentionally ignored because the tracked, hash-verified `assets/atlas-3d/` chunks reconstruct them during build. The build/test scripts prove their bytes; do not duplicate them in Git. The silence regression now pins the restored Three.js vendor hashes while continuing to scan first-party code. A clean checkout, CI and both hosts must still prove the resulting files are served before release is called complete.
- First exact-head `atlas-3d-proof` CI found a stale browser contract in the previous nine-structure proof script (`document.body.dataset.ready`, old system names). The candidate now runs the actual unified 2D/3D/offline Chromium test at the workflow's 8096 origin. Old assertions were not treated as product success; new exact-head CI is required.

### 2026-10-06 — Atlas unified release verification
- PR #127 merged to main as `56ff6008a992761d6bb657d50dadc3b87ae5bd23`. Corrected exact-head `atlas-3d-proof` run `37381434543` and `atlas-foundation` run `37381434562` passed; the broader `ci` run `37381434466` was still in progress at this checkpoint and is not called green here.
- Both `www.tariklab.com` and `tariklab.tayaz29.workers.dev` served byte-identical `app.js`, `unified.css`, expansion manifest, `sw.js` and a sampled female geometry file with a fresh versioned request. The earlier unversioned 404 during deployment was stale edge state; a fresh request returned 200 on both hosts.
- Real Chrome at 390px opened the published female 3D model (11 visible selected groups), switched to female 2D, had no page error or horizontal overflow on both hosts. This verifies the narrow release surface, not complete anatomical accuracy or a final 360-degree site audit.

### 2026-10-06 — TC SIM life-to-2030 candidate (not released)
- Historical 1980s and 18 April 1999 starts now continue through 1 January 2030; old 2026-final scenario saves upgrade without replaying resolved events. Present-day start remains the default and the existing `tc-sim-save` key is unchanged.
- Annual World Bank Türkiye CPI observations (1980–2025), 2025 net-minimum-wage calibration and the TL/YTL denomination boundary produce illustrative period amounts. Gameplay still runs in stable purchasing-power points; 2026–2030 future prices/events are explicitly fictional, not forecasts. This is not a measured catalogue of wages or product prices.
- Added larger but bounded weekly decision capacity, top-level inbox/calendar/bank/relationships/body access, readable full-size desk panels and first-step guidance. Added adult consensual intimacy choices, delayed fictional pregnancy branch into the existing parenthood chain, engagement, wedding costs and variable gifts, repayable bank credit, era-gated small businesses and goods, and a schematic body/commute view. No explicit sexual scene or adult content involving minors.
- Existing three abstract city zones gain district-style labels and a commute diagram. Real city/mahalle names were not fabricated because job, housing and commute data do not support distinct city economies yet. Licensed brands were not introduced; goods use descriptive generic names.
- Local targeted 54-test suite, typecheck and Chrome 320/390/1440 smoke are release-candidate evidence only. Full CI, merge, production and the separate non-card game visual backlog remain open.

## 2026-10-06 — TC SIM shared visual palette
- Unified TC SIM base/desk surfaces, text, borders, selected rows and gold focus via shared CSS tokens; other games retain fallback colors. Existing layout/content/engine unchanged by this pass.
- Build and typecheck PASS; targeted core/screens/responsive/expansion tests 35/35 PASS. Browser smoke BLOCKED: available Chromium exits with SIGSEGV before a page opens.
- Scope limitation: this checkout has 13 navigation views and lacks the separately rendered inbox visible in the supplied screenshot; full current-production coverage is not claimed. Earlier working-tree changes remain uncommitted and preserved.

### 2026-10-06 — palette release transfer from preserved 3069d4f
- Original commit is local-only and absent from main/#131. Applied only its two CSS deltas to the current main lineage; retained all newer content, mechanics and every earlier ledger entry. The conflicting root palette uses the explicitly requested 3069d4f values. No #131 changes are included.
- Infrastructure is a separate parent PR. Fresh TC + DEVLET responsive/historical and unit/build gates must pass before product merge. Previous source-checkout validation above is historical evidence, not current release proof.

## 2026-10-07 — TC SIM canonical page shell

- Cause: `arrangeLifeDesk` applied shared management-layout/workspace classes only to seven list/detail views. Their global `:has(.management-layout)` CSS also changed the header, sidebar, width, padding and typography; full views kept a different shell.
- All fourteen menus now use the existing wide TC frame, header, navigation and workspace. Scenario/status and page heading remain full width. A common `tc-page-regions` contains main content and an optional 320px detail region (270px at narrow desktop); mobile retains the existing detail dialog behaviour.
- Shared desk selection, filtering and original action nodes are retained inside the content region. No palette values, game content, mechanics, persistence or navigation destinations changed. TC SIM DEVLET and shared CSS/JS are untouched.
- Browser release gate now records/snapshots all fourteen menus at 1440/390/320, compares header/sidebar/workspace/heading geometry and checks overflow and unchanged storage. Exact-release fingerprint gate additionally verifies desk.js. Existing action, localization, offline and responsive gates remain enabled.
- Validation: local build and typecheck passed. Actual browser and production results are recorded in the associated PR; merge is conditional on passing checks.
- Live browser baseline additionally measured native scrollbar shifts: at a 1363px viewport, inbox width 1363px vs dashboard 1348px; Ben also changed sidebar 164→176px and header 153→149px. Canonical shell reserves native desktop scrollbar space to remove the remaining 15px short/long-page shift.

## 2026-10-07 — TC SIM production typography polish
- Base: main `2e04165a9ad65d26f17dd032f5e10e442b99d678` / merged #135; canonical shell tracks, sidebar, workspace, inspector width and navigation preserved.
- Scope: presentation only in `public/games/tc-sim/styles.css`. Shared caption/meta/body/title/section/page roles (12/13/14/15/17/24px), 500/600/650 weights, readable copy rhythm, consistent panel/control spacing, quieter explanatory notes and nested dividers. Existing palette, text, game logic, saves, starts and economy unchanged.
- Reviewed all 14 desktop route screenshots from exact #135 CI artifact; main issues were tiny metadata, over-bold labels, touching panels, oversized default subheadings and technical-note emphasis. The selected-record desk and ledger now consume TC-specific type roles without changing the shared DEVLET stylesheet.
- Local verification: targeted tests 33/33 PASS; production build PASS. Local Chromium executable absent; official installer returned an invalid archive, so browser validation is delegated to the existing exact-head TC CI gate, without adding a new framework or suite.
- Release policy: FAST MERGE after relevant TC/build validation, stable head and no product regression; known browser startup infrastructure failures and unrelated running campaign checks are not blockers. Production visual acceptance: USER VISUAL QA PENDING. Historical economy wave remains deferred.
- Candidate `2de81ca`: exact TC browser gate PASS (22 cases, 42 shell measurements, 7 fingerprints); all 14 desktop screenshots inspected. Historical browser gate exposed a real click obstruction: compact navigation z-index 12 covered event overlay z-index 10. Corrected only the TC event/help stacking tokens to 110/120, above the existing inspector layer 100; no geometry or logic changes. Existing historical click test is retained for regression coverage.

## 2026-10-07 — TC SIM historical economy and canonical date

Base #135/#136 UI accepted at 7f7da9e57e0f004082bb3d1a7a09ff0d5ba3f98d, preserved. Normal 2017-04-18 start (18 years old, birth 1999-04-18); single civil date and birthday/period clock; dated Ministry net-wage budget scale, compact old TL, period-filtered consumption catalogue; existing business and credit engine gains period uncertainty/demand and skill/fatigue/arrears context. No artwork, audio, other-game or UI redesign. Model/source distinctions, migration assumptions and validation are in `docs/tc-sim/HISTORICAL_ECONOMY_2026-10-07.md`. User production acceptance pending. Native work remains paused.

### Same-wave production smoke correction

PR137 smoke caught a hardcoded creation select that omitted the working 2017 scenario. The form now derives options from HISTORICAL_STARTS, displays the period description outside the seed-only field, and has a real app-render/submit/save regression for the 2017 date and birthday. Existing saves are untouched.

General CI later exposed three stale inventory/count fixtures and a genuine migration idempotence ordering issue: life phase normalized before canonical age. Canonical date now precedes phase normalization; existing no-op reload invariant is retained. Authorized economy source hash and 62-item catalogue fixtures are refreshed, not disabled. General browser-regression reproduced the known PGLite/server-startup infra error.

## 2026-10-07 — TC SIM exchange, gold and business growth

- Base main 6fe1fac (#137/#138). #135/#136 shell, styles, navigation preserved.
- 114 TCMB dated quarterly/exact-start bulletins, 345 World Bank gold months, source URLs/hashes and explicit methodology. EUR cash gate/DEM conversion, eight active currencies, four gold weight options.
- Existing wealth/save ledger gains quantity/cost/value/P&L and capped history. Synchronous integer-cash buy/sell with fee/spread, no over-selling, no future historical observations. Existing abstract portfolios remain untouched.
- Existing business engine gains capacity/employees, separated operating expenses, secured credit, paid restructuring, downsizing and debt-aware liquidation/bankruptcy. Net worth includes business equipment less debt.
- First broad suite: 495/496 PASS; sole archive fixture failure was unstaged new imports, corrected by adding the new files to the index. New exchange/growth cases 7/7 PASS including actual save migration, era restrictions, anti-roundtrip, repeated monthly settlement and insolvency. Final targeted verification follows before release.
- Local Chromium executable absent: INFRA BLOCKED, no test/assertion removed. Production visual acceptance stays with user; no body visualization work.

## 2026-10-07 — TC SIM body visualization

- Verified baseline main `42a9a76b2f30c1eec3b29ceff898427048784bcd` (#139) and matching Vercel production READY before work.
- BEDEN-only presentation: lightweight adult-proportioned SVG front/back, six keyboard/touch selectable regions, global health/energy/stress hierarchy, player-known active/managed/chronic/resolved conditions, and the existing rest/exercise/conditional body-care actions.
- No regional diagnosis inferred: engine exposes no localized injuries or sleep/fitness scores. Gold means selection, not pathology. Hidden conditions and exposure counters never enter the visual model. UI selection is ephemeral and does not write saves.
- Body Engine, formulas, save schema and #139 economy sources unchanged. #135/#136 canonical shell, typography tokens and palette retained; no audio/native/Atlas changes.
- Mapping, hidden-state invariance, selection/keyboard, actual app action equivalence, legacy/current save regressions and existing body gameplay: 37/37 PASS. Build and typecheck PASS. Existing targeted browser gate extended with all six regions, SVG keyboard selection, front/back, unchanged save and 1440/390/320 geometry checks.
- Local Chromium download returned a truncated archive (INFRA); CI browser evidence required before closure. Production visual acceptance remains USER PENDING; final comprehensive mobile QA deferred.

## 2026-10-07 — TC SIM Turkish life and marriage depth

Baseline #140 main `f895560d62a360695f71a0d37e052cd9e898c269` and matching production READY verified. Existing relationship/household/parenthood systems audited DONE/PARTIAL/MISSING in `docs/tc-sim/TURKISH_LIFE_MARRIAGE_2026-10-07.md`.

Optional family/isteme, delayed engagement preparation, civil/small/hall wedding alternatives, existing bank-funded wedding, actual quarter-gold gifts, honeymoon and yearly shared-budget reflection extend the existing household event chain. Existing consent/adult, protection budget and pending follow-up gates strengthened. Old saves do not receive invented marriage history. Economy and Body Engine sources, shell/style and other games unchanged. Targeted scenarios 45/45 PASS; full TC, build/typecheck and targeted browser gate required before release. USER VISUAL QA PENDING; no city/neighborhood wave.

## 2026-10-07 — TC SIM şehir ve mahalle yaşamı
- #141 production/main doğrulandı; mevcut konut/iş/ulaşım/ekonomi motorları üzerine 3 şehir / 9 bölge eklendi.
- EV konum şeması, dönemsel kira/ulaşım, iş erişimi, eğitim yükü, sosyal ziyaret ve mevcut işletme yerel maliyetleri ortak locations helper üzerinden bağlandı.
- Eski saves seçimsiz bütçeyi korur; taşınma haftalık/finansal kapıları, borç ve ortak ev korunur. Kaynak/varsayım ayrımı CITY_LIFE_2026-10-07.md içinde.
- Audio kapalı; canonical shell, #140 body ve #141 wedding akışı korunur. Native/Godot işi açılmadı.

## 2026-10-07 — TC SIM gameplay language and notifications
- #142 exact main/production READY verified. Natural Turkish labels, shared read-only decision feedback, known-case urgency and same-week notice deduplication added.
- All menus and 431 event definitions audited; existing authored voice retained. Methodology remains available in details.
- Engines, saves, event effects, canonical shell/styles and other games unchanged. Validation and boundaries recorded in `tc-sim/GAMEPLAY_LANGUAGE_2026-10-07.md`.
- USER VISUAL QA PENDING. Stop after release; no weekly decision balance wave.

## 2026-10-08 — TC SIM gameplay balance / dashboard final pass
- #137–143 preserved; main/production 3b6130f verified before work.
- Debt-cap conversion no longer creates unrecorded money. Business owner production and minimum workshop rent balanced in existing settlement. Large decisions consume 2–3 existing time slots; repeat gates enforced.
- Dashboard keeps last-week feedback and places long-term metrics in details; actual city label fixed. No CSS/shell/save-schema or other-game changes.
- Reproducible long-game matrix, exploit tests and evidence: `tc-sim/BALANCE_FINAL_2026-10-08.md` and `BALANCE_RESULTS_2026-10-08.json`. Visual/gameplay acceptance USER PENDING; no next wave.

## 2026-10-08 — TC SIM final mobile hardening

Preserved PR #135–144 main `51ee5ccf5b249c7a18df7b3dba2340b8025c4c34`. TC-only mobile CSS fixes readable header actions, 44 px controls, conditional creation fields and whole map labels. Added five-viewport browser audit to the existing fast targeted workflow. All 14 menus, detail/body/map interaction, finance/business controls, week advance and isolated save reload covered. No mechanics/content/save/native/audio changes. See `docs/tc-sim/MOBILE_FINAL_2026-10-08.md`; release evidence in PR. Production visual acceptance: user pending.

## 2026-10-08 — JITEM production quality

Verified main/production #145 `99c7ddb94b5f32b25c7186cd76e3a15bdf2d9836`, READY. Built isolated JITEM runtime from reviewed upstream PR #22; no compiled JS edited manually. Restores existing resource/support decisions with real previews; fixes mobile event tab blocking, 1024px columns, embedded help/end scrolling, unrelated source links and refused-move feedback. Clarifies fixed historical events versus game outcomes and evidence confidence. Keeps source catalogue, artwork, schema-5 saves and production embed/locale contract. Upstream 281/281 tests, build/typecheck PASS; integration 2/2 and portal build/typecheck PASS. Browser matrix and final release evidence recorded in `docs/jitem-derin-ag/PRODUCTION_QUALITY_2026-10-08.md`. TC SIM #145 and other games unchanged. No native/audio work. Stop after JITEM production smoke; user performs visual/play acceptance.

## 2026-10-08 — Çete Savaşları production quality
- Canonical source: portal `src/game` and `src/components/game`; baseline #146 `501bc339145d1c49bdd79ce7567164a7699536ef`.
- Fix payout/trading exploits, district decay/income accuracy; expose existing strategic district decisions and crew availability. State/save version 15 and existing assets remain.
- Targeted regressions and responsive TR/EN browser gate added; details: `docs/CETE_PRODUCTION_QUALITY_2026-10-08.md`.
- No TC SIM, JITEM, HANEDANIAN or native changes. Audio remains disabled.

## 2026-10-08 — HANEDANIAN production quality

Baseline main/production #147 `74e414e991b789735b428ff0e50def21cb042cbb`. Fix expedition starvation and displaced upkeep, prevent empty expedition outcomes, expose permanent dynasty effects and paid heir choices before long campaign goals. Preserve schema-1 saves, existing map/art/campaign/AI and atomic offline packaging. Scoped engine/UI regressions, 9 long campaigns + 9 exploit policies, five-width browser gate. See `docs/hanedanian/PRODUCTION_QUALITY_2026-10-08.md`. No TC SIM, JITEM, Çete, other-game/native/audio changes. User retains live acceptance.

## 2026-10-08 — Racon Manager production quality

Baseline #148 main/production `a1c5123a4f979aa6a773970e0f65773b91d3ca43`. Guard paid story effects and repeat rewards, restore negative evidence, sequence delayed chapters, remove retreat bonus and captured investment recovery. Show paid choices and complete recurring cash outlook with existing design tokens. Preserve save schema, map/crew/rival mechanics, assets and portal integration. 80 targeted tests, deterministic long campaigns and five-width browser gate; see `docs/racon/PRODUCTION_QUALITY_2026-10-08.md`. No other game/native/audio changes. Owner retains live acceptance; no automatic next wave.

## 2026-10-19 — TC SIM D0 debt conservation

Baseline main `9851711081b4ab64ace5626dee1b1310702b1af3`. Route icra down payments, installments, early payoff, seizure and stall withholding through one claim/source settlement rule; reserve active claim arrears from generic recovery. Preserve unrelated debt and retain enforcement overflow as negative cash under the existing 300,000 TL arrears ceiling. Optional claim `sourceArrears` falls back to the remaining claim for legacy V5/V6 saves; SAVE_VERSION stays 6. Deterministic regressions cover both audited 600 TL defects, collection overlap, unrelated arrears, assets, rounding and save round trips. UI, art, other games and native remain unchanged. Release validation is recorded in the PR; physical-device acceptance remains with the owner.
## 2026-10-19 — TC SIM owned housing valuation

Integrated with D0 main `41edc2a46e166fcb71f46faf90cb1426b79411f7` through a merge commit, without rewriting branch history. Include owned semt holdings in the existing net-worth property total, using the existing semt normalizer on an isolated wrapper. Rented homes are excluded, duplicate asset IDs count once, and existing debt principal/arrears remain deducted once. No cash posting, UI, prices, new credit mechanism or save schema change; SAVE_VERSION remains 6. Re-pin the full 56-source baseline for the sole runtime change in wealth.js. Regression coverage includes the 285,000 TL purchase, sale, occupancy, mixed registries/debt and V5/V6 save/load. D0 accounting remains intact; combined housing/icra and V5/V6 regressions are included. Release remains gated on fresh passing CI/browser QA. Physical-device acceptance remains with the owner.

## 2026-10-19 — TC SIM observed bank history foundation

Baseline main `078dbc9dc9e1f0ca7b8ba0943f0113050eb41a4e`. Add optional, bounded `flags.bankRecord` observations for new personal-credit opening/closure, actual debt installments and cash default. A fictional 0–100 game indicator starts only with an observed event; V5/V6 debt creates no invented payment history. Funded monthly payments count once; uncovered payments/default override that period's positive observation, including arrears-cap overflow. Borrow/early-close cycles do not improve the score. Existing debt, cash, eligibility and interest mechanics remain unchanged. Expose read-only TR/EN/PL status within the existing bank panel; no new screen or asset. SAVE_VERSION remains 6; optional fields are sanitized at the existing load normalization boundary. Re-pin the full 57-source guard solely for bank-record.js and the state/bank-business/wealth hooks, preserving D0/housing changes. Deterministic 720-week observation, save/load and debt-conservation regressions accompany the change. Release must follow #174/#175 and fresh passing CI/browser QA; physical-device acceptance remains with the owner.

## 2026-10-19 — TC SIM EN/PL presentation QA

Baseline main `078dbc9dc9e1f0ca7b8ba0943f0113050eb41a4e` after #173. Load a TC-only phrase overlay for icra, adult risk, army, neighborhood stalls/housing and existing help. Preserve Turkish source and mechanics; use numeric-only runtime templates without changing displayed amounts or counters. PL source dictionaries include both Turkish originals and the English fallback, with generated output rebuilt by the existing tool. Correct the TC-only English save help to reflect three existing slots. Actual phrase, DOM text/attribute and PL-body API regressions cover all existing icra/risk/army decision titles/details, authored rows and help. No save/schema, game-state, RNG, asset or other-game changes. Merge after #173 and #174, integration with current main and fresh passing CI/browser; physical-device acceptance remains with the owner.

## 2026-10-19 — TC SIM actual month-close cash card

Integrated with housing main `078dbc9dc9e1f0ca7b8ba0943f0113050eb41a4e` after #173; both housing valuation and receipt postings retained. Add one existing-style dashboard panel for the last closed month's actual cash flows, net balance movement, separately recorded debt/installment cash payments (a subset of outflows), closing loan/arrears balance and live weekly rights. Loans/asset flows are disclosed as cash flows, never profit; netted transactions retain their existing net cash representation. Debt reclassification is shown separately. All four existing cash-write paths feed fixed-size totals before mutation; forecasts and the 120-row display ledger are not receipt sources. Optional finances.monthCash/lastMonthClose normalize neutrally in V5/V6; unknown first months are partial, no historical reconstruction; SAVE_VERSION remains 6. Reuse the existing calendar boundary and period money formatter. No financial amounts, game rules, styling, new screens or other games changed. Merge only after fresh passing CI/browser QA; physical-device testing remains with the owner.

## 2026-10-19 — TC SIM Bankalar screen separation

Stacked on #176 integrated with canonical main `6a33742df9fb3b2d992581382fd44d24fe2243e6`; release must follow #175/#176. Add Bankalar beside Para using existing navigation, full-width panel layout and controls. Move existing bank-credit/early-payment, investment/deposit and exchange panels intact; keep valuation, debt, transaction and realized month-close reports in Para. No separate balances/accounts, new pricing, financial mutations, assets or SAVE_VERSION change. Read-only historical identity/service cards cite official Ziraat, İş Bankası and Garanti sources, use the exact 10 June 2019 Garanti rename boundary and avoid inventing a day for İş Bankası's documented 1997 internet launch. Historical context is explicitly separate from modeled game offers. New copy/help is authored TR/EN/PL. Tests cover routing, unique control ownership, unchanged real credit postings, legacy saves and date boundaries. Existing browser matrix adds Bankalar keyboard/accessibility, 1280/390 widths, localization and offline module checks. Full frozen source inventory stays pinned; merge remains blocked pending dependency integration and fresh CI/browser PASS. Physical-device acceptance belongs to the owner.

### Bankalar browser release correction

PR #177 built-browser outcome matrix passed, but the subsequent mobile financial interaction script still navigated to Para before seeking the moved USD/gold controls. This was an outdated test route, not a deployment mismatch or failed exchange engine. Route exchange/investment interaction tests to Bankalar, retain the real buy/sell/save assertions and return to Para for unchanged business controls. Add Bankalar to the mobile audit and explicit 1280 px coverage; strengthen the accounting-screen exclusion assertion to use the real data-exchange attribute. No game runtime, save, balance, guard hash or financial formula changed. Fresh CI/browser execution remains required.

## 2026-10-19 — TC SIM interest-bearing mortgage foundation

Stacked after #176/#177; canonical main `04fd0b706d7d202913e0d51cb6c435ccd95823d6`. Reuse the existing 30% down-payment housing purchase and linked property/debt registry. New contracts add an optional format-1 mortgage payload: 120 months at a disclosed fictional fixed monthly game rate of 0.50%, integer annuity installments, separate accrued unpaid interest and principal, bounded one-time restructuring, extra repayment/full payoff and observed missed/default outcomes. Legacy V5/V6 mortgages retain their original interest-free payment; SAVE_VERSION stays 6. Unfunded installments never erase principal; overdue is a schedule measure, not an additional liability. Interest is charged only on principal, never on prior interest. Sale, payoff, net worth, budget commitments, debt pressure and actual month-close debt totals include accrued interest once. Restructuring keeps every liability and computes a rounded amortizing payment without a hidden final balloon; no debt forgiveness. Existing Bankalar/Emlak panels/handlers/styles are reused, with TR/EN/PL terms and status. Deterministic amortization, debt/cash conservation, 720-week wealth profiles, old/new save round trips and real UI replay tests accompany 1280/390 TR/EN/PL browser cases. Full enforcement/court/property loss remains a separate approved phase. No real legal/bank interest rules are claimed. Release is gated on predecessors and fresh mandatory CI/browser PASS; physical-device acceptance remains with the owner.

## 2026-10-19 — TC SIM observed credit eligibility

Stacked on the interest-bearing mortgage PR; independent of its amortization calculations. Reuse the existing bank-record score and income/payment-load gates. Actual cash arrears, positive pending enforcement claims or mortgage overdue amounts block new credit, while repayment/restructuring and cash purchases remain available. A disclosed fictional 40/100 game threshold limits larger borrowing; clean legacy saves with no observed history remain neutral. After current arrears are cleared, a small personal loan remains subject to the existing affordability checks, allowing real funded installments to rehabilitate history without a permanent credit deadlock. Borrow/early-close cycling still earns no score. Apply the same read-only policy at personal-loan and mortgage UI/backend gates. New mortgages also reuse the existing regular-income and debt-summary calculations, with a disclosed fictional 50% total monthly loan-payment ceiling; the personal-credit 40% rule is retained. No rates, balances, fees, saved fields or SAVE_VERSION changes. TR/EN/PL explanations and browser button/save checks accompany neutral V5/V6, claim closure, real mortgage delinquency and recovery regressions. D0 debt invariants and the full frozen source guard remain in place. Release requires predecessor integration and fresh mandatory CI/browser PASS; physical-device acceptance remains with the owner.

### 2026-10-19 — TC SIM enforcement review checkpoint
- Reuse existing icra openCases and decision UI for one objection, timed court review, settlement during review and a confirmed unpaid claim. Only live owed is confirmed; no valid debt is forgiven or recreated. Duration/300 indexed-budget cost explicitly fictional game rules, not Turkish legal advice or fees.
- Suspend both asset seizure and actual stall withholding during review; afterward retain existing notice/installment/haciz/D0 accounting. Existing family debt behavior unchanged; no new family liquidation.
- Optional format-1 review trace inside existing case payload; SAVE_VERSION 6 and V5/V6 notices preserved. TR/EN/PL and existing 1280/390 browser matrix extended.
- Depends on #179 after #178. This is only the objection/review increment, not full foreclosure, criminal trial, lawyer or wage-garnishment completion. Next: secured-property loss with one conserved liability; then tax/SGK/pension connections. Salary negotiation, family financial liquidation, economic crises and new disasters remain excluded.

### 2026-10-19 — TC SIM court browser modal regression
- GitHub #180 TC job-start / built log (job 118073666645) failed at outcome-browser line 398: the saved family_late_night dialog legitimately intercepted dashboard navigation after an objection activated the next eligible event.
- Test now asserts the saved occurrence, reloads with the visible dialog, chooses truth through the real event button, verifies history/cash/debt and then navigates/settles. No forced click, removed overlay, cleared event, timeout increase or game logic change.
- Real UI regression reproduces objection → pending event → reload → choice → payment. Existing TR/EN/PL ×1280/390 assertions retained. SAVE_VERSION 6 unchanged.

### 2026-10-19 — TC SIM prospective social insurance / fiscal links
- Optional format-1 socialInsurance tracks completed catalog wage-job weeks prospectively, once per week/reload. Jobless, retired, serving, detained or deceased lives earn no modeled coverage. No invented past contributions or statutory day conversion; this is explicitly a game record, not an SGK statement.
- Existing retirement eligibility/amount rules retained for V5/V6 compatibility; eligibility report exposes observed coverage separately from legacy work experience. No new payroll deduction: net salary remains net.
- Existing settled business tax and pension are read-only alongside coverage on the current career panel; no second tax collection or speculative profit reported. TR/EN/PL and 1280/390 browser coverage extended. SAVE_VERSION remains 6.
- Remaining: actual employer contribution/payment/legal coverage simulation is not claimed; no real Turkish rates or eligibility claims introduced. Mortgage foreclosure/full enforcement remain separate unfinished finance scope. Excluded salary negotiation/family liquidation/new crises/disasters untouched.

### 2026-10-19 — TC SIM insurance browser navigation correction
- #181 job 118089512829 timed out at outcome-browser line 384: Career was inside the collapsed mobile More navigation after switching to Banks. It was hidden, not blocked by an event or missing from the game.
- Use the existing visible More button before Career, matching existing Bank navigation. Keep all six TR/EN/PL ×1280/390 coverage/financial/save assertions. No force click, timeout change, UI or game engine modification.

### 2026-10-19 — TC SIM secured mortgage enforcement + actual acceptance
- Defaulted modern mortgages now open a claim backed by the actual loan, prioritized over recurring living-cost arrears so enforcement cannot starve. No second loan/claim liability. Legacy interest-free V5/V6 loans retain their existing terms.
- Existing notice/review/cash collection reused. Only linked collateral sells at an explicitly fictional 80% game value; interest-first settlement, player surplus and D0 deficiency/cap overflow conserve liabilities. Unrelated arrears stay intact. Early repayment, delinquency cure, voluntary sale or one existing restructure reconcile/withdraw the claim; no phantom future foreclosure.
- New actual advanceWeek acceptance: 3 seeds ×5 profiles ×720 weeks, separate 1200-week/25-game-year run and actual job-loss→notice→foreclosure chain. Real choices and periodic save/load, no mid-run funding/health/event/clock resets. Failed fixture setup was corrected before reported acceptance. Not physical-device or full legal-system proof.
- Existing TR/EN/PL ×1280/390 browser gate adds real foreclosure click/save/reload; same UI, SAVE_VERSION 6. The full court/evidence/lawyer process and statutory SGK detail remain PARTIAL/MISSING, not silently completed or deferred.

## 2026-10-19 — TC SIM prospective wage collection (dependent on #182)

- Reuse the existing icra notice, payment accounting and salary settlement. Optional existing-dashboard decision arranges collection of 20% of actually posted net wages after the notice deadline. This is an explicit fictional game arrangement, not statutory Turkish wage attachment or a complete court order.
- No upfront fee, new tax/SGK withholding, loan forgiveness, pension attachment, cash creation or change to existing installment/foreclosure defaults. Every payment reduces the same source claim; unrelated arrears remain. One period marker inside existing case payload survives reload; SAVE_VERSION 6 and neutral V5/V6 notices preserved.
- Existing UI/components and TR/EN/PL overlays reused; browser matrix adds arrangement click/reload and zero immediate charge at 1280/390. Domain tests cover source conservation, actual month close, exhausted cash, paused income, legacy notices and early payoff. Full court/attorney/evidence and statutory SGK remain PARTIAL; involuntary wage attachment remains distinct from this arrangement.
- Frozen 61-source guard is consciously re-pinned only for icra/time hooks. No other game, art, atlas, site optimization or excluded mechanics changed.

## 2026-10-19 — bounded compulsory wage attachment after #183

- Reuse the existing wage payment writer for an automatic order after an unanswered unsecured notice expires, including the renewed period after review. Supported private wage jobs from the modeled 2003 gate use at most one quarter of actual net salary; existing voluntary20% arrangements remain unchanged. Official ÇSGB source and fictional scope/timing distinctions are retained in docs/tc-sim/FINANCE_LEGAL_GAPS_2026-10-19.md.
- Mortgage foreclosure and surcharge/cap-overflow D0 settlement remain on their existing paths. No second salary/SGK charge, pension/public wage attachment, debt deletion, new screen or SAVE_VERSION change. Existing payload stores compulsory flag; V5/V6 notices remain loadable.
- TR/EN/PL existing case label/banner; real browser matrix adds actual week-close automatic transition and reload at1280/390. Full61-source guard retained, re-pinned only for approved icra hook. Full court and legalSGK still not DONE.

## 2026-10-19 — bounded court evidence, counsel and source-fine finality

- Existing icra decisions now offer source-record inspection (one weekly action, no money), one optional500 game-budget legal-support fee, and one two-week extra review after the first decision while the notice deadline is open. Current source debt/claim is shown in the existing cases panel with an explicitly dated snapshot label. Review uses live unpaid debt; no random waiver or second obligation. This is a bounded game review, not statutory appeal/trial completion.
- Reproduced existing defect: paying1500 fine left the source risk file pending, allowing the identical fine to reopen. New fine claims carry sourceCaseId and mark only their fine representation as assigned; risk proceedings remain pending, any residual arrears remain collectible. Legacy source identities are not guessed.
- TR/EN/PL and real1280/390 UI matrix cover inspection/counsel cost/reload, existing modal resolved via real choice. Four new regressions cover repeated-fine prevention, no-charge evidence, one fee, bounded appeal/live balance, invalid decisions and V5/V6. SAVE_VERSION6 preserved; full61-source guard re-pinned only for approved icra changes.

## 2026-10-19 — prospective modeled service days and employer records

- Add optional version1 service metadata inside existing socialInsurance: observed days, last modeled contract and bounded per-job employer proxies. Supported private catalog jobs from2020 only; four decision weeks allocate8/7/8/7 days, a stated game assumption giving30 for a full modeled month. Actual official partial-month reporting is calendar-based, not this allocation. No past coverage inferred from old weeks or experience.
- Reuse completed-week dedup/exclusions. Unsupported job/year, unemployment, detention, service and retirement add no modeled days. No premium payment or official employer filing is invented. Current net salary has no second charge.
- Existing pension age/abstract480-or240-week criteria now accept the greater of old experience and modeled service equivalent, never their sum; old entitlements preserved. Not statutory Turkish retirement eligibility. Existing Career panel receives authored TR/EN/PL service/status/contract counts.
- Tests cover30-day modeled month, job switch, reload, excluded work/history, future format, pension double-count prevention and three-language read-only output. Browser matrix checks actual persisted days and panel1280/390. SAVE_VERSION6 and full61-source guard retained with only approved life/social-insurance changes.

## 2026-10-19 — Package 2 detained work consistency (depends on #186)

- Reuse existing detention boundary: no job energy/stress, commuting load or family experience while detained; existing education and non-work consequences remain. Salary, coverage, career progression and actual worked experience now agree. Release restores work, with existing once-per-week dedup.
- Deterministic V5/V6 migration/reload/release tests verify cash neutrality, salary, coverage, experience and SAVE_VERSION6. No schema, UI or finance feature added. Full frozen inventory retained; only authorized life.js bytes re-pinned.
- Finance release remains gated on #186 fresh required CI and canonical deployment; this dependent change must not merge first.

## 2026-10-19 — Package 2 detention and occupational health

- Reproduced high stress during detention taking occupational overwork44→47 and creating an overload warning despite no worked week. Reuse existing detention boundary in body-systems.js to remove only the automatic occupational contribution. General stress, under-recovery, inactivity, care, delayed cases and release-time work remain. No new health model or UI.
- Deterministic V5/V6 migration/reload/release tests first failed on the old engine, then passed after the two-line runtime change. Cash and SAVE_VERSION6 unchanged; full frozen61-source guard retained and re-pinned only for body-systems.js. Independent from #186/#187 runtime edits; merge serialization still required.

## 2026-10-19 — Package 2 unavailable weekly career decisions

- Proven bypass: canApplyDecision rejects non-rest activity during detention, but weekly job-offer, resignation and home-move actions still changed work, money and time. Reuse existing isDetained in canUseWeeklyAction only; no new state or rules. Event-driven relocateHome remains distinct from player moveHome; education enrollment retains its explicitly tested zero-slot design.
- V5/V6 migration/reload/release regressions cover declined action atomicity, restored decisions and existing one/two-slot costs. Existing UI, fees, salary, loans and SAVE_VERSION6 unchanged. Full61-source guard kept, re-pinned only for this approved life.js change. Release follows #187 and #188 with canonical reconciliation and fresh mandatory CI.

## 2026-10-19 — unpublished bounded work recovery preparation

- Critical health can use existing300-budget Body care to begin a two-decision-week recovery plan with modest+4 health, preserving old care effects otherwise. Existing health-warning clinic choice remains separate, costs250 and is reused by browser QA. Workload, commute, experience, career progress, overtime and observed-work coverage pause; job and existing monthly salary arrangement remain. No new premium, benefit or debt rule. This is an explicit game policy, not a legal sick-pay or medical prognosis claim.
- Optional body.workRecovery version1(startWeek,untilWeek=start+2) persists acrossV5/V6; absent old state stays absent, unsupported/malformed/future records reject. A date alone never returns critical health to work; recovery ends only after minimum time and health above existing critical threshold. No schema/SAVE_VERSION bump. Existing education commitments and general illness/stress/health consequences remain.
- Existing Body risk/detail slots show authoredTR/EN/PL recovery status, no new screen/style. New real advanceWeek/save/load tests and1280/390 browser scenarios prepared. This branch includes #187–189 dependencies and is not a fourth open PR. Browser execution and canonical reconciliation remain required before release.

## 2026-10-19 — #190 browser fixture sequencing recovery

- Exact built-browser failure: tc-sim-job-start-outcome-browser.mjs536 attempted Body navigation while event-backdrop correctly blocked it. Domain reproduction proves care→health_warning/clinic→job_security_warning/recover→no active event, cash9450. This is a legitimate queued event, not infrastructure or a UI regression.
- Browser scenario now asserts the chained career event, selects its real recover button and waits for modal closure before reload/navigation. No forced click, overlay removal, event reset, game-code change or skipped check. Domain/save regression protects the chain. Prepared V5/V6 overlap acceptance is included with this necessary head update, avoiding a separate CI restart.

## 2026-10-19 — Package 3 promise-to-reputation preparation
- Separate feat/tc-sim-promise-reputation branch from canonicale96a207. Existing social-obligation success/failure already updates NPC trust and memory, but omitted circle reputation. The exact-once resolution now calls the existing bounded reputation evidence recorder using the same source-case ID and NPC circle. No new screen, action, save field, finance or schema.
- V5/V6 real fulfillment and deadline-event tests cover fee/trust/memory/evidence, isolated circle, save/reload and atomic refusal on replay.49/49 targeted social/depth3/frozen-source testsPASS; lint/typecheck/buildPASS. Full61-source guard retained, re-pinned solely for the approved social.js diff.
- This is prepared, not DONE/released. Browser QA, canonical reconciliation after191/192 and mandatory CI remain required before merge. No new PR opened while current releases finish.

- Prepared real Chromium TR/EN/PL×1280/390 kept/broken promise cases using the existing People action and due-event buttons; verify circle evidence, NPC memory, exact fee and no reload replay. Execution remains required; not claimedPASS.

## 2026-10-19 — Package 3 partial friend-loan accountability (prepared)
- Separate branch from canonical52e57f0; depends on Package2/#190 closure before merge.
- Existing 1000TL friend loan wrote lent_1000 memory, but delayed collection only accepted lent_2500. Both existing loan sizes now use the same collection/forgiveness and six-week social follow-up; no new debt ledger or save fields.
- Amount-neutral existing event copy with EN/PL mappings. Exact-once collection, saved NPC memory and follow-up tests cover both sizes. Existing reference promise/broken-promise delayed scenarios retained.
- SAVE_VERSION6/UI/financial engine unchanged; 61-source frozen guard re-pinned only for the authorized events.js diff. Browser/required CI and canonical dependency remain release gates.

- Added real Chromium TR/EN/PL×1280/390 partial-debt collection/reload/memory/follow-up assertions to the existing TC browser gate. Draft PR needed to trigger that workflow; no PASS claim before execution.

## 2026-10-19 — Package 3 network source liveness
- Independent branch from released191 a5de48b. Proven V5/V6 defect: deceased Burak remained in getNetworkContacts and could supply a new reference/favor. Filter deceased contacts, guard new favor/opportunity creation, and suppress new Burak/Selin source offers. Existing memories, cases, favors, cash and debt are retained; no retroactive cancellation.
- Before-fix V5/V6 tests failed with dead contact still active; after-fix47/47 social/depth3/frozen testsPASS, lint/typecheck/buildPASS. Living/dormant/circle behavior and save/reload retained.61-source guard re-pinned only for approved depth3-systems/events changes. No new save fields/UI/copy.
- Chromium/mandatoryCI remains release gate. Ordered after192/193, with canonical reconciliation before merge. This does not claim criminal records or a statutory court simulator are complete.

## 2026-10-19 — prepared PR-only TC ownership routing
- Measured bottleneck follow-up, separate branch and no fourth PR: TC test-only files and the TC outcome harness were classified as generic scripts, causing unrelated campaign/duel browsers on PRs. Added narrow pull_request ownership exceptions; management-desk unit guard covers both TC and DEVLET, and the Polish dictionary is loaded by data-game route.
- All npm tests still run, all required jobs/gates preserved, shared EN/i18n-runtime/workflows/unknown helpers still select full, and push/main retains the original full classification. No runtime/game/save/assets changed.
- Real193 diff CLI comparison: PR routes TC+DEVLET, main remains full; routing/required-gate tests27/27PASS. No wall-time gain claimed before an actual completed after-run. Pending checks on existing192/193/194 must not be restarted solely for this preparation.

## 2026-10-19 — CI preview and deployment readiness
- Separate infrastructure-only branch: measured five CI runs and retained raw queue/job/step evidence in docs/ci/CI-RECOVERY-2026-10-19.{md,json}. No execution speedup claimed.
- Exact built Wrangler preview avoids Nitro fixed10s proxy deadline; bounded real HTTP readiness detects exit. TC production browser waits for all7 candidate fingerprints before launch, retaining its original strict assertion.
- Required job names/gates, test sets, historical/soak coverage, gameplay/UI/assets/SAVE_VERSION unchanged. Readiness/routing/required-gate tests32/32PASS; full CI and actual preview evidence remain release gates.

## 2026-10-19 — Package 3 source-linked noncustodial fight verdicts (prepared)
- New fights alone prospectively capture a confirmed game-event fact and schedule a hearing; old cases, health, police reports and detention never receive inferred convictions. Existing event/calendar choice flow supplies ordinary or one extra review, then an explicit final decision. Unverified evidence produces no new claim. This is bounded authored gameplay, not statutory criminal procedure; custody sentencing, criminal counsel and broader offences remain outside this increment.
- Only final proven new-case decisions open the existing1500-TL enforcement claim. Existing immediate fight cost and legacy fine/debt/mortgage accounting remain. Payment closes the linked source without deleting the retained final record. One-time living-mother memory/trust consequence and a one-week new-job delay for26gameweeks; successfully starting a new job removes that delay, preserving history. At most32 retained recent verdicts.
- Optional flags.criminalJustice(version1,records) and source payload justice(version1,stage,evidence) persist through existing V5/V6 storage; new criminal-hearing calendar case joins the existing scheduler. SAVE_VERSION6 remains. Full frozen inventory intentionally62 with the new focused helper; other games remain guarded. Existing UI is reused; TR/EN/PL copy and six Chromium viewport/language cases prepared.
- Targeted source/review/clearance/detention/replay/career tests8/8 and combined finance/health/save/language/frozen70/70PASS. Fresh lint/typecheck/build, actual Chromium and canonical dependency integration remain gates. Release after #194 and #196; no claim that Package3 is fully closed.

## 2026-10-19 — Package 3 bounded risk disengagement
- Existing heat had no player-selected exit path. Reuse the weekly RISK_DECISIONS list and risk record: one action starts thirteen consecutive clean decision weeks; completion reduces heat by one, grants a living mother's bounded trust/memory consequence, and never pays cash or clears cases/debts. New risky action or detention cancels the plan. Same-week replay cannot advance it; skipped weeks reset continuity.
- Optional risk.disengagement(startWeek,lastWeek,cleanWeeks) validates prospectively through existing V5/V6 normalization; absent old saves stay absent, malformed/future progress rejects. SAVE_VERSION6 unchanged. This is an explicit authored game recovery policy, not legal rehabilitation/expungement or a conviction model.
- Before implementation five deterministic cases failed; afterward5/5 and existing risk/actual TR/EN/PL translation API cases14/14PASS. Existing medical/detention callbacks retained.61-source frozen guard re-pinned only for risk-layer.js. Actual Chromium TR/EN/PL×1280/390 real decision/save/reload cases added to the existing browser gate; browser PASS is still required.
- Separate from pending #195 and #194, to merge only after their canonical reconciliation and mandatory gates. No new screen, finance engine, salary, crisis, asset or card changes.

## 2026-10-19 — final verdict custody and return-to-work integration
- Same source-linked fight lifecycle: first conviction remains noncustodial; repeat final fight convictions invoke an explicitly authored two-game-week custody policy, disclosed before hearing. Detention alone never creates a sentence. Optional custody(sourceCaseId,startWeek,untilWeek) requires a retained final source record and bounded valid dates; malformed/future/unproven custody is discarded.
- Existing isDetained work/commute/decision/service gates include proven active sentences. Completion records servedWeek once, reopens ordinary work, preserves conviction/debt, and lets the existing job-start reentry hook restore opportunities. A pending accepted job is deferred with its original source until release; queued early start is removed and direct completion during sentence rejects. No salary benefit, debt cancellation, new screen or statutory sentence claim.
- V5/V6, repeat vs first verdict, work/salary pause, exact release, pending-job deferral and malformed-custody tests4/4PASS; combined legal/risk/recovery/real-translation28/28PASS. Real browser scenario uses actual first fine payment, second fight, hearing/review, two custody advanceWeek calls, service-counter pause and reload for all TR/EN/PL×1280/390 contexts. Required Chromium remains a release gate. This closes the bounded custody/reentry part of the same Package3 verdict increment; full criminal law remains outside the claim.

## 2026-10-19 — Package 3 canonical acceptance / final-custody stall gate

Canonical #197 source passed 156 targeted and 17 real long-play acceptance tests; released-head Chromium passed. Additional city integration reproduction proved that final custody still allowed `tendShop`: the old stall gate read only pretrial `detainedUntil`. Reuse the existing `isDetained` predicate in `quarters.js`, which already distinguishes final source-backed custody from unproven detention. Army handling, delegation, prices, UI text, saves and debt are unchanged. V5/V6 regressions prove no cash/time/attendance mutation while serving, then ordinary attendance after release. Existing TR/EN/PL 1280/390 Chromium court scenarios now check the stall disabled during custody and perform a real visit after release; legitimate social follow-up is resolved before navigation. Frozen inventory stays 62 and only this authorized runtime source changes. Local 199/199 targeted, 17/17 long-play, lint/typecheck/build PASS; real Chromium and required CI remain release gates. Canonical report: `docs/qa/TC-SIM-PACKAGE3-ACCEPTANCE.md`. Package 3 is not declared DONE while this repair or production gates are pending. No Package 4 implementation yet.
## 2026-10-19 — Package 4 preparation: observed work fuel within the existing car budget

Independent branch based on canonical 1c38718; depends on #198 closure and Package 3 canonical acceptance before merge. Existing car budgets (3200/5200/9200 TL) are retained as conservative monthly affordability forecasts. Game policy allocates 60% to four possible observed work-commute weeks, 40% to the fixed reserve (insurance not implemented separately yet). Actual fuel posts through the existing life-week idempotency guard and monthly-cash ledger only for a valid working, non-retired, non-army, non-detained/non-sentenced, non-recovering car owner with a nonzero pre-car commute. Same-week replay/reload cannot post twice. Month close bills only the fixed reserve; it does not charge fuel again. Public work-transport fare is zero while a car is owned; social visit tariffs are unchanged. No historical usage is invented for V5/V6, no new persistent fields or SAVE_VERSION change. This models work fuel, not personal travel mileage, real petrol prices or statutory insurance premiums. TR/EN/PL actual-ledger copy is included. Existing Chromium TR/EN/PL ×1280/390 scenarios add an actual week advance and fuel/reload assertions. Local targeted and long-game results are recorded in the PR; actual Chromium/required CI remain gates. No Package 3 closure or fuel release is claimed prematurely.

### #199 reconciliation after #198 / proven Polish label regression

Reconciled with canonical d980a14, retaining the final-custody stall gate and its V5/V6/Chromium regressions. Both failed built browser runs (39329321633 and 39329644969) asserted English `Work commute fuel` versus expected Polish at line614. Cause: contentLang deliberately falls back to English for Polish content; vehicleExpenseLabel now prefers the actual selected getLang. The regression stub models getLang=pl and contentLang=en; assertions remain strict. No deployment-race claim, retry, forced click or test relaxation. Canonical Package 3 combined 199/199 and 17/17 long-game PASS; Vercel d980a14 READY and production browser39331805289 PASS. Main CI39331805304 was still running at this checkpoint, so final release closure remains gated.

### Package 3 canonical closure on d980a14

Canonical combined 199/199 +17/17 actual long-game PASS; production Chromium39331805289 PASS on www/Workers; Vercel canonical READY and Workers quarters/criminal-justice byte hashes match. Package 3 DONE within the explicit authored game scope; full statutory criminal law remains partial and physical-device acceptance UNKNOWN. Main39331805304 site-wide Cete browser was still in progress; no claim that unfinished job passed. Updated the single canonical report `docs/qa/TC-SIM-PACKAGE3-ACCEPTANCE.md`. Package 4 #199/#200 remain gated by fresh current-head CI and upstream reconciliation.
## 2026-10-19 — Package 4 preparation: separate vehicle insurance allowance

Dependent on the observed-fuel branch, #198 and Package 3 closure; not an independent release. Reuse the fixed 40% vehicle reserve: half is the monthly insurance allowance, half upkeep; the forecast total and four-week maximum remain exactly the old catalog budget. Premium posts once through the existing month-close guard and ledger, remains due for a parked owned vehicle, and stops prospectively after sale without refunding past costs. No new persistent policy fields or save version. TR/EN/PL ledger labels and V5/V6/no-duplicate regressions included; Chromium adds an actual month close and reload. This is a game-budget insurance premium allowance, not a verified real tariff, legal policy, opt-in coverage or implemented claim/indemnity system. Coverage/claims must not be marked DONE. Existing vehicle loss/forced sale, debt and other financial engines remain unchanged. Targeted 133/133 PASS; full PR validation is recorded separately. No new disaster mechanic.

## 2026-10-19 — Package 4 district risk visibility preparation

Reuse the existing district social/commercial-footfall coefficient and existing voluntary `risk-shortcut` action: social>=1.15 yields +2 attention, otherwise the legacy +1; absent location stays +1. The existing threshold2, 1800 TL earnings, subsequent detention and 1500 TL detention cost remain. A busy selected district therefore allows one earning before the existing consequence instead of two. Merely living/moving/working in a district never produces heat, a case, guilt or a charge. This is authored game visibility, explicitly not measured crime rates or a legal assertion. No random weekly incidents or new disaster. Map selection uses the existing context-note component to explain +1/+2 before action, with direct TR/EN/PL copy using actual getLang. Successful illicit choices retain the explanation in existing bounded memory; old pressure is never erased by moving. No new persistent fields, source inventory or SAVE_VERSION change. V5/V6 replay, cash/debt, investigation-not-conviction and existing13-week recovery remain protected. Local204/204 targeted and17/17 long-game PASS; lint/typecheck/build and actual Chromium are required PR gates. Existing real Chromium matrix adds selected-map explanation, no-overflow, actual decision, pressure/cash and reload assertions. This independent branch must reconcile after #199/#200 before release.

### Package 4 combined acceptance preparation after #199

#199 released as14e50edd00eff73d479bc936844a92e0845d6129; source exactly matches the integrated fuel tree. #200 retargeted to main with canonical parent; source unchanged,143/143 +17/17 rechecked. Separate integration merges insurance and district visibility, retaining all Chromium scenarios and ledger entries;273/273 targeted +17/17 long-game PASS. Canonical/production closure still requires current-head CI and sequential release. Integration is a checkpoint branch, not another open PR. Claims/indemnity and physical QA remain explicitly outside DONE claims.

## 2026-10-19 — Production finance fingerprint coverage recovery

Canonical #199 www browser39334966484 job118342038736 failed at22:31:06 UTC: expected one actual fuel row, observed zero. Workers job118342038894 passed. Vercel production dpl_CH2TSqwgxKXwnpVSs78WVQFaugP1 for14e50ed became READY only at22:32:31.616 UTC, after the failed browser assertion. All original7 fingerprint assets are byte-identical between d980a14 and14e50ed, so the readiness gate could accept the previous deployment while life/wealth/location finance modules were stale. Current www/Workers life.js and wealth.js match canonical bytes. Retried only the failed completed www job once after this proof; no gameplay patch or forced click.

Small CI-only repair adds life.js, wealth.js and locations.js to exact candidate fingerprints (7→10). Strict origin/HTTP/redirect/hash checks, bounded readiness, all browser scenarios, main full regression and required job names remain unchanged. The stale-asset loop now verifies each added module; readiness request count derives from the full path list plus the rejected attempt. No tests removed/skipped; no speed gain claimed. Seven targeted CI tests PASS; lint/typecheck/build are PR gates. No game, save or asset optimization changes.

## 2026-10-20 — JITEM prior-help/betrayal source sync

Upstream PR #24 merged at 3e8131c1a7f1f1ae43b9090ffc42a05d551c43a8. Exact clean-checkout integration build changes only assets/runtime.js; SOURCE.json pins that commit and the SHA-256 receipt. Existing actor help remains one-shot but no longer suppresses a later betrayal's existing talk/leak consequence. Upstream 283/283 tests, lint/typecheck/build and real Chromium atlas 7/7 + product 8/8 PASS (run 39406612540). Existing key jitem-derin-ag-v3/schema 5, visuals, sources and shell preserved. Product integration requires its own current-head CI PASS and post-merge production hash verification. IHTILAL stays live pending verified transfer and archive gates; no source or user saves removed.

## 2026-10-20 — JITEM historical actor liveness sync

Upstream #25 merged at 1171d15aff54a2758c46c514455bb2795014572f. New build from this clean SHA adds only the existing dead-actor guard to the generated memory loop; other generated assets remain byte-identical. Existing history, faction knowledge, source-backed delayed events, save key/schema and visual design remain preserved. Source tests 285/285, lint/typecheck/build PASS; real Chromium atlas 7/7 + product 8/8 PASS, run 39408656535. SOURCE/runtime receipt and product integration tests bind the exact SHA. This product sync depends on #203; reconcile with its merged main and require current-head CI before merge. IHTILAL is not archived/unpublished.

## 2026-10-20 — JITEM support payoff eligibility sync

Upstream #26 squash merged as 37c5416e7a49b2ecc998f0d1071a7484d6e508c0 after 288/288 tests, lint/typecheck/build and Chromium 7 atlas + 8 product + 12 support payoff cases PASS on head 2657665d6a5574ffb6ae106bb5db054e6453fa05 (run 39414832356, artifact 12261440776). Built from that merged source with lockfile-matched installed dependencies. Only runtime.js differs among generated assets. SOURCE receipt and integration pin updated; schema 5, save key, visuals, content, routes and shell preserved. Product release and live semantic acceptance require current-head CI and post-merge verification. No IHTILAL/Kiyi removal or transfer code.

## 2026-10-20 — JITEM three ADAPT groups

Standalone #27 (2a07f673fff67779326ec38fa561d59c3850dae4), #28 (042e5f489ad35dc29d723595e681a87d185181d6) and #29 (e1d5bf742d012ef9355f7d822fa31bc896cd7c8d) passed their exact-head CI and squash merged. They add only validated plan saves with previous valid backup, deterministic simultaneous due outcomes and unavailable personal-contact handling, and existing relationship risk in the existing ally rumor roll. No engine replacement, new saved-state fields, visuals, content or portal layout changes. Final upstream: 307 tests, lint/typecheck/build and 63 real Chromium cases PASS (run 39423394167, artifact 12264883127).

The unchanged embed builder changes only runtime.js among 30 generated files. SOURCE.json and integration source pin bind the runtime to merged source; save jitem-derin-ag-v3/schema 5 remain. Prior #26 production close is recorded separately: TarikLab main cfa6d8c run 39417501337 fully PASS, www 36/36, Workers 32/32, both 31/31 hashes. This sync still requires its own current-head CI, merge and production evidence. IHTILAL remains live until all three ADAPT groups are accepted in production; Kiyi Esigi/Racon sources untouched.

## 2026-10-20 — IHTILAL safe archive after ADAPT production acceptance

JITEM #27–29 are accepted in product #206, canonical a31c85940f1fa5e54b68ca4887dfdc5631a072ff. Real Chromium www72/72 and Workers72/72, both31/31 file hashes PASS (run39426926311; www artifact12265808619, Workers artifact12266182758). Source e1d5bf742d012ef9355f7d822fa31bc896cd7c8d and runtime31deba68d1bcc5cd7cef9c813bd033a11b3cc1a40c95fee3c74918a998ad18f4 are unchanged by this archive. Local direct Workers HTTP403/error1010 is recorded separately from exact-origin Chromium PASS.

Named archive/ihtilal-pre-retirement-20261020 ref was created at a31c859 and read back from GitHub before this PR. Manifest retains 47 source/dependency/provenance files, including all18 IHTILAL files, the old card engine, shared runtime/Pixi, locales, Kiyi Esigi and Racon bytes. No source/assets/save keys are removed. The live catalog and Resources remove IHTILAL in TR/EN/PL; the existing old URL opens the preserved game with a localized archive notice and optional JITEM link. Active sitemap entries retire; the existing module network-first/offline fallback remains with portal cache v6.

Archive acceptance adds six real Chromium TR/EN/PL desktop/mobile cases and a strict production/ref receipt gate; existing game/campaign/save/language gates remain. One pre-existing test skip is unchanged. Native stays paused, audio stays disabled, physical-device acceptance belongs to the user. This separate archive PR requires its own exact-head full CI PASS before retirement and deployed archive/hash verification afterward. Kiyi Esigi remains live; Astra workspace untouched.

## 2026-10-20 — Wave 1 save repair integration

Integrated tested checkpoint aa490ba onto post-archive canonical 7c0643c65aa376fc292786b0303feb56a8082ec1 without conflicts. SON KOY accepts legitimate long histories; SON 100 GUN reports actual storage success and retries without repeating decisions; KAYIP TELEFON repairs recoverable UI pointers; AMIRAL BATTI validates nested saves and preserves invalid raw data. Existing save keys and formats remain. BUKUCU QA retains real-slot and saved-RNG fixtures; its runtime is unchanged. Added source and clean-built TR/EN/PL x 390/1280 save acceptance to required browser CI. No native/audio/card work. Exact-head CI and post-merge production acceptance are separate gates.

## 2026-10-20 — Wave 1 decision repair integration

Prepared checkpoint 5a6fc1a after save repairs: legitimate zero treasury survives DEVLET ticks, terminal actions remain no-op, Kapı Nöbeti uses the focused issue's system and consumes follow-up effects once. Existing fields/keys/schema, visuals, content and completed TC SIM remain. Targeted159/159 and Chromium source42/42 plus clean-built42/42 passed after the IHTILAL archive integration. Dedicated source/build workflow adds acceptance without reducing existing CI budgets. The runner now writes inside RUNNER_TEMP on CI. Final reconciliation with merged save main, exact-head CI, portal and production proof remain gates. IHTILAL production receipt is recorded separately.

## 2026-10-20 — Kiyi Esigi archive preparation

Retain the original coast runtime, map model/Pixi fallback, validated v1 saves, bounded corrupt recovery and source provenance. Catalogue status becomes archived, live Resources entries retire in TR/EN/PL, existing routes stay playable with the localized archive notice; the unrelated JITEM link remains specific to IHTILAL. Portal cache v7 retires stale active navigation without changing localStorage or game caches. Separate six-case coast Chromium acceptance preserves primary/backup/recovery and action/reload; existing IHTILAL and coast recovery gates remain. Release depends on both Wave 1 merges and final archive-reference/production verification; no source deletion or game rewrite.

## 2026-10-20 — Racon A preparation

Share district payment eligibility with the existing cash forecast, include eligible district/city shares and project street-manager loyalty before district pay. Existing amounts/order/costs unchanged; dirty-to-clean transfer remains excluded from income. A newly raised seal survives to the next weekly closing, preserves prepared jobs and still permits withdrawal. Same existing card, source/UI/map/save contract; new render copy gets TR/EN and scoped PL entries. 91 Racon +19 i18n tests, source/build60 existing browser checks each PASS. Independent preparation only; post-Wave1/Kiyi reconciliation, new locale/long-run and exact-head CI remain gates. No native/audio/card work.

## 2026-10-20 — Racon B preparation

Preserve injury/absence through fatigue; gate the existing three manager roles on ready/tired status without deleting assignments. Close unavailable police/tip papers using loaded state; remove closed-contact shield/tips, keep normal raid risk and paid current-week protection. Weekly tips and visible full shutter price are once-only and atomic. Existing coefficients, indictment interval, map/UI/content/save fields remain.121 scoped tests, source/built18 locale cases each, existing source/built60 menu checks each, built map47 and old long-run suite PASS; new saves remain readable by pre-repair main. Independent stacked preparation only; A and final integration/release gates remain required.

## 2026-10-20 — Cloudflare independent production release

Baseline main 9b5a06e349131d912baee1a7bb5ba86ced4a9b1e. Racon B production run
39466070754 failed exact index.html bytes because active Worker 1a0557a0 still
served A; verified main candidate de08ead6 was uploaded, not promoted. Main CI
39462047238 and TC 39462047566 PASS; candidate acceptance 39464279187 PASS.
Pin Wrangler, declare the existing Worker/domain/runtime configuration, preserve
dashboard secrets/variables, and gate production publication on exact current
main CI. Add reusable two-host acceptance with unchanged byte/gameplay checks.
No game engine, save format, art, audio or native changes. Vercel cleanup remains
gated on live acceptance; project deletion/domain transfer require separate approval.

### 2026-10-20 — PR #214 DARBE dependency provenance

- Pin only the exact reviewed package/package-lock blobs for Wrangler 4.151.3 and the two Cloudflare release commands. All protected gameplay files and inventory remain pinned to the immutable DARBE baseline.
- Machine-readable provenance records the 85 added tooling lock entries; every existing non-root lock entry remains byte-equivalent after JSON parsing. No game, save, art, audio or native content changed.
- Release still requires exact-head CI and exact-main CI/TC plus both-host production acceptance. Local 127.0.0.1 EPERM failures are environment restrictions, not a test PASS.

### 2026-10-20 — Release CI timeout repair

- Main a082c67 CI run 39475014254 exceeded the 25-minute serial browser budget during deployed Duel verification; prior steps and TC passed.
- Split the same browser commands into eight independent suites. Preserve every command, original path condition, timeout and evidence upload; isolate artifact names per suite. The required build gate still rejects any failed, skipped or cancelled dependency.
- No gameplay, save, card, asset, dependency or release-guard change. General CI optimization follows production acceptance.
- Align TC push trigger with the unchanged release guard: every main SHA must produce its own push-event TC result, including CI-only changes. PR path routing stays unchanged.

## 2026-10-20 — Exact-main release and CI execution reuse

- PR #215 merged as `2a1dd2b9d4632a3ee7e09861cfc697d27dcf03ee`; its push CI and TC both succeeded. Existing Cloudflare Worker `tariklab` published version `bae61bc1-017e-45b9-804d-4bf625ec586c` using `npm run deploy:cloudflare`. Two-host production acceptance run: https://github.com/tayaz-maker/tariklab/actions/runs/39483289751 .
- Measured full main CI before optimization: 12m45s, including 9m06s npm test and 2m28s deterministic duel stress. All 2277 Node tests and 61 TS cases passed (one existing skip).
- Build once with exact run/SHA artifacts; exact lock/OS/architecture/Node dependency cache; four critical unit shards and fail-closed affected-game routing. Preserve source browser/save/mobile commands and the strict mandatory aggregate. Full original regression, exhaustive populations and 500/theme stress remain nightly/manual. Production regressions execute after deployment against both hosts with the successful exact-main build artifact.
- Workers Builds waits within a finite budget for its own main CI/TC; failed, stale, missing-at-timeout or unavailable checks still refuse publication. No game mechanics, save format, assets, dependencies or secrets changed. Native remains paused.

## 2026-10-20 — Retire Anatomy Atlas and DARBE-H!

- CI PR #216 merged as `1bec07db9b0825d3c898ab6d8014d165f90d12f3`. Its exact-head CI passed in 5m37s (previous measured main: 12m45s); TC passed in 7m24s, ESIK and Workers preview passed. Main CI/TC also passed. A Cloudflare main build failed while fetching Git, before install/build/deploy; a safe retry was initiated without changing guards.
- Removed Anatomy Atlas models, compressed transport chunks, data, offline packages, UI/catalog/credits links, dedicated tools/tests/workflows and DARBE-H!'s 300-card application, illustrations, definitions, fixtures, production proof tools and exclusive documentation. Removed stale game entries from shared translation inventories. Historical mixed-game audit prose remains; dead Markdown links are retired.
- Protected VETO-H!/GETT-OH! card definitions/images and shared rules/actions/effects/save modules byte-for-byte. Moved their imported SVG primitives from the retired source directory to `scripts/duel-card-art/primitives.mjs`; preserved the HANEDANIAN portion of the mixed art QA tool. PixiJS, JITEM's texture atlas and HANEDANIAN map/atlas scheduler remain. No dependency proved exclusive to the removed products.
- Two tiny generated offline-worker tombstones unregister only the old Atlas scopes and navigate those clients home. They never delete any cache/save data. The root worker refuses retired product URLs before runtime-cache fallback. Legacy save keys/settings remain untouched.
- Validation: typecheck, build, lint (zero errors), retirement-scope tests, shared engine/art/save tests, real HTTP redirect guards, 144 duel viewport checks, 24 deterministic gameplay scenarios and four additional PL desktop/mobile art/save/reload cases. Native remains paused.

- Further reference audit: removed 52 historical root screenshots (26,514,223 bytes), three unreferenced image-generation artifacts (1,410,687 bytes) and the unreferenced standalone HTML prototype (43,003 bytes). No runtime/build/CI input reads these files; screenshot tools generate their own outputs. Ignore those generated output directories to prevent regrowth. Retain ambiguous uploaded `attachments/image.png`, active art packs, common guides and audit prose.
- Updated the offline plugin test to expect its two explicit retirement tombstones while retaining every original shell/HANEDANIAN assertion; the redirect regression initially found this emission-inventory mismatch.

### 2026-10-20 — Scoped engine loading and lossless source transport

Measured unrelated DEVLET content loading in Kapı Nöbeti, Kayıp Telefon and Son Kasaba. Scope only module imports to the document's existing game id; preserve all gameplay suffix bytes and the original frozen aggregate through a narrowly pinned import-prefix provenance check. Unknown consumers and Node tools retain every engine. Compress source-only card transport packs and English extraction inventory losslessly; unpacked 600 card images, two backgrounds and generated Polish dictionaries remain identical. No save keys, schemas, mechanics, production secrets or hosting integrations change.

## 2026-10-20 — Racon C partial checkpoint and release handoff
Rendering-only localization and investor/high-risk longrun policies saved as unfinished C work. Extended longrun determinism PASS; full C browser/regression acceptance remains pending. See docs/checkpoints/TARIKLAB_HANDOFF_2026-10-20_1720_TR.md. No release or new merge in this checkpoint.

## 2026-10-20 — Racon C language and long-run completion preparation

Recovered the literal truncated source block in checkpoint bc781136 from accepted B's exact renderer; no engine behavior was reconstructed. Preserved canonical Turkish story/save data while localizing crew roles, assignment state, dynamic police papers, save status and navigation/accessible labels in TR/EN/PL. Existing global Polish label collisions are avoided with authored Racon navigation labels. A new six-cell real Chromium test assigns a manager, pays current-week protection, verifies localized dynamic paper with the original saved story, saves and reloads all gameplay bytes (only the normal wall-clock save timestamp changes). Existing 105 focused tests, source60 viewport checks, region6 and police18 checks plus extended deterministic long-run policies passed. Integration, clean built acceptance and current-head CI/production remain release gates. Native/audio/artwork and v1 saves remain unchanged.

## 2026-10-20 — Racon C daily-atmosphere language closure

Observed24 existing daily-atmosphere lines leaking Turkish into EN/PL. Rendering now uses the authored translations while flags.bugun and all serialized story content remain Turkish. The real manager/police language matrix verifies translated weather and unchanged canonical saved weather at390/1280 in all three languages. No procedural choice, RNG call, coefficient, UI layout, art or save format changes. Final focused124 and source6/clean-built6 language acceptance PASS; full release gates remain mandatory.

## 2026-10-20 — Racon C current-main integration

Integrated the existing C preparation onto current main 26ad7185a0b0c72b1721b5cb5b4b294a918acaa6, preserving A/B fixes, retired-product cleanup, scoped engine loading, lossless transport and CI/Cloudflare build reuse. Resolved the Polish dictionary against current-main shared entries; C presentation remains limited to the existing crew, navigation, papers, saves and daily atmosphere. Promote production acceptance to stage C so both hosts must also pass the TR/EN/PL language matrix. No game mechanics, coefficients, artwork or serialized saves changed. Exact-head CI, main CI/TC and two-host production receipts remain mandatory.

## 2026-10-21 — Master quality savepoint for Astra

Observed visible EN/PL leaks in TC SIM dashboard/job-start, Peg terminal/record, Apartman management copy and core Çete PL labels are repaired in their existing presentation layers. Targeted game/save/browser evidence is recorded in per-game audit checkpoints; no serialized gameplay, coefficients, art, audio or save formats changed. Master full built/two-host/offline closure remains pending, including a confirmed fresh-profile root service-worker registration gap for Racon/Peg. Upstream JITEM locale PR #30 and its explicitly non-release candidate sync remain separate. Racon C exact-main two-host plus all post-release suites completed PASS at007ce1e (run39499739364). User requested this savepoint before Astra continuation; no pending or failed CI is treated as merge approval.
## 2026-10-21 — Bükücü archive and lossless source package

Move Son Mahalle Bükücü from the active catalog and TR/EN/PL Resources to the existing archive route contract. Preserve its original source and all slot/legacy save bytes; old bookmarks remain a recovery entry, never a live catalog item. Preserve İHTİLÂL and Kıyı Eşiği archive manifests and sources. Add a deterministic extreme-LZMA2 tar archive outside public/, containing original game files, localizations, provenance and shared dependencies with a complete SHA-256 inventory and restoration instructions. Retain runtime copies needed by existing archival saves and strict historical tests; no archive package is deployed. No shared gameplay, artwork, audio, save schema or CI/release guard changes.

## 2026-10-21 — Archive production and final quality integration

Bükücü archive PR #219 merged as f7da2f1854a0ab04cef571ca5537e6d9011ea942 after exact-head CI39501694314/TC39501694303 PASS. New-main CI39503325672/TC39503325577 PASS; existing Worker published version31396bdd-70cc-4ff9-abef-fecb3c5c26bb. Supplemental archive acceptance passed both hosts:36 real archive/save/reload cases,66 exact source/Resources/sitemap hashes per host, and private compressed package404. Durable receipt: docs/archive/evidence/PRODUCTION_2026-10-21.json. Cloudflare run39504371943 passed both primary production jobs; its post-release suites were still running at this integration checkpoint.

Fresh-profile Racon/Peg wrappers now register the existing guarded root service worker. A real built-only failure traced to Cloudflare's game-index redirect; exact cached canonical game navigation is reused offline without changing cache names, deletion policy or saves. Source12/12 and actual built12/12 PASS, with real save/continue/action, cache preservation and same-language offline reload. The built regression is added to the existing responsive command; CI safety gates are unchanged.

Existing TC/Peg/Apartman/Çete presentation fixes are retained. TC generator closure now preserves shipped translations, including46 older source-less phrases; observed Polish navigation, friend-meeting and month-end labels are authored and regeneration-tested. Source6/6 and integrated built6/6 real job-start/save/load PASS. Çete's observed Polish HUD, details and primary job controls use its existing translation API. State, RNG, economy, game formats and visual assets are unchanged. The D-package evidence map distinguishes completed domain/map/mobile acceptance from optional future product polish and physical-device acceptance.
## 2026-10-21 — Canonical JITEM locale integration

Upstream PR #30 passed Decision atlas CI39501126952 and merged as006c7e73af0f2bf4fa208ae3a46556bf903f5e33. Rebuilt the portal embed using that exact upstream commit and its own lockfile; runtime SHA-256 is687d785f05eb69153811815b41e7060b33d96e3d771a37b00047bcc4852e0ee3, with the other29 generated assets including atlas-pixi unchanged. Removed the prior pending candidate marker and aligned canonical source/product/integration receipts. Source and built TR/EN/PL×390/1280 portal acceptance each passed6/6 with31 exact file hashes, a real budget decision, schema5 save/load and language-switch preservation. Polish portal retains the authored English game fallback. Main now includes Bükücü archivalf7da2f1; current-head CI and exact-main production remain release gates. No upstream gameplay, save format, atlas art, audio or native changes.

## 2026-10-21 — Master V2 release integration

Archive release f7da2f1854a0ab04cef571ca5537e6d9011ea942 is fully accepted: Cloudflare workflow39504371943 completed SUCCESS, including both exact-main hosts and every post-release suite. Canonical JITEM PR #221 then merged as a4e8b2619dcd508f5e96c7f4e5e4b86736b2f111 after all18 exact-head checks passed (CI39503861504, TC39503861573); the quality branch now includes that canonical embed without rewriting its runtime.

Final quality closure also covers retained redirected navigation responses from an older root worker: real Chromium reproduced the old offline failure, and the new worker serves the same retained response body/headers with save and cache sentinels intact. HANEDANIAN's existing atomic package now includes its four real locale/Pixi loader dependencies (23 files total), including their bytes in its version hash; current-built TR/PL offline preserves the manual IndexedDB save and loads without asset errors. Its observed recovery controls, uppercase resource HUD and goal button use the existing EN/PL presentation map. Actual recovery TR/EN/PL3/3 and PL gameplay320/1440 2/2 passed. TC's visible weekly-time intro paragraph and Apartman's observed metric/cost labels receive scoped Polish copy corrections. No engine, economic coefficient, save format, canonical narrative/state, artwork, audio or hosting settings changed. Independent read-only integration review found no release-blocking issue. Final integrated matrix, PR #220 mandatory CI and exact-main production acceptance remain required before claiming this quality release complete.

Final integration source acceptance passed96/96 cells (16 live games ×TR/EN/PL ×390/1280) with237 exact static response hashes and zero errors. The same product tree built successfully; typecheck passed and lint reported zero errors. Strict master acceptance now uses all16 explicit save namespaces:13 resumable products must produce a nonempty primary save; Peg/Lab retain their score-only contracts and chess its existing no-save contract. Çete reset confirmation now uses authored TR/EN/PL copy, verified through six open/cancel cases with state preserved. Final built96+32offline acceptance is running; draft PR publication does not claim that pending result or production success.

## 2026-10-21 — Complete candidate acceptance and canonical JITEM production

The integrated candidate product tree passed the complete96-cell built matrix and32 real offline reloads, with all13 resumable games requiring primary saved progress. The original full run's14 games were green; only the two duels were rerun after correcting the Turkish continuation label and Chromium's unavailable SW-image CDP body handles. The latter are read through the same browser/SW with unchanged status/origin/content-type/exact SHA256 assertions; no asset/hash check was skipped. Composed evidence is docs/evidence/MASTER_CANDIDATE_2026-10-21.json; original failure receipts are retained. Source96/96, final build, typecheck and lint zero-errors remain valid because subsequent changes are acceptance scripts/evidence only.

Canonical JITEM is now accepted on production main a4e8b2619dcd508f5e96c7f4e5e4b86736b2f111: mainCI39506238480 and TC39506238578 PASS; Workers build b700400a-fe0d-40d1-802f-6c91ff4df42a/version0494f6bc-738f-428a-88c0-2597e2728d14 SUCCESS. Both hosts passed31 exact canonical hashes and6 real decision/save/language/reload cases each. Durable receipt: docs/jitem-derin-ag/evidence/PRODUCTION_2026-10-21.json. Polish uses the documented English game fallback; an authored source-claim sentence remains Turkish and complete narrative translation is not claimed. The final #220 exact-head CI, merge and exact-main production gates are still required.

## 2026-10-21 — Çete scoped interface-copy closure and semantic acceptance

Canonical main7a6273bc703735c7acb8831c234249186bddc2ff completed CI39524306860, TC39524307035 and HANEDANIAN redirect gate39524306917 attempt2; Cloudflare workflow39525759328 passed all8 jobs. Both production hosts have composed96/96 render and32/32 offline acceptance. The www receipt has269 direct exact asset hashes; the interrupted Workers receipt reconstructs268 verified asset paths from accepted rows, with explicit derived-manifest provenance. Four fresh-profile Çete TR/PL390 supplements require the actual named player HUD/action and unchanged primary-save hashes. The early blank Çete capture was a hydration/screenshot race, not proof of an offline gameplay failure.

That strict screenshot also exposed real residual interface-copy gaps: Turkish offline/install text and tutorial controls, and English Polish-mode starter/contract/crew help. This separate candidate translates only those surfaces through the existing useLang/t API. All four tutorial steps and skip, offline badge/accessibility/install instructions, contract bonus/deadline, starter help and dynamic-count crew requirement now have authored EN/PL copy; original TR fallbacks, event handlers, tutorial progress, save formats, game data, cache policy and assets are unchanged. English job names, tier titles and authored story/contract prose retain their existing documented fallback; complete Polish narrative coverage is not claimed.

The master harness now waits for the actual Çete input or gameplay HUD, then verifies the named player HUD and authored primary action after warm and offline reloads. Header-only content cannot satisfy those checks. Asset body reads and same-browser fallback fetches are bounded at20 seconds; timeout is fatal, and exact status/origin/URL/content-type/SHA256 checks remain intact.

Focused evidence lives in work/cete-final-evidence/screenshots/cete-ui-closure/: source6/6 TR/EN/PL×390/1280, initial built6/6, then only EN/PL4/4 on the final build after shortening the translated badge to avoid mobile wrapping. TR copy is unchanged and its prior built2/2 is retained. Every case preserves primary progress; built cases perform real warm/offline reloads and require actual gameplay DOM. iPhone user-agent and browser install-event fixtures exercise both install-copy variants; no physical-device installation is claimed. All eight EN/PL tutorial-step keys were additionally checked through the real translation function. Typecheck/build, focused ESLint and seven master contract tests PASS. New-candidate CI, merge and exact-main production acceptance remain pending; the previous main's production PASS does not certify this new source candidate.

## 2026-10-21 — TC SIM 2.0 A: remembered navigation and live status

Kept all 16 screens and original actions. Added per-category disclosure menus, localized search, desktop collapse that expands the workspace, bounded mobile navigation, keyboard return focus and opt-in last-screen recall. UI preferences live in a separate bounded local key; V5/V6 game saves are not rewritten by navigation. Existing panel disclosures remember the player's choice. The all-screen status strip reads canonical cash/net worth, debt installments/arrears, health/energy and weekly rights. The bank shortcut now opens Banks. Existing goals, history, decisions and month-close content remain.

Baseline Chromium on this Mac: 390/1440 first ready 237/165 ms, 1,826,146 transferred bytes, 73 resources, no overflow/errors. Candidate 12 TR/EN/PL × 320/390/1280/1440 checks cover search, collapse, focus, recall, overflow and identical serialized saves. These are local descriptive timings, not a statistically significant performance claim. Build/typecheck/lint and focused tests pass; release still requires exact-head CI/TC and exact-main two-host acceptance. No native/audio, other games, language package or Cloudflare configuration changes.
### 2026-10-21 — TC SIM 2.0 regional cities and illustrated maps (PR C candidate)
- Web change: 23 named playable regions across İstanbul (8), Ankara (8) and İzmir (7); legacy Avcılar/Bayrampaşa/Batıkent and Sırt/Kıyı/Çeper remain valid. Independent housing, living, work, customer, education, family-travel and voluntary illicit-job visibility parameters; no real crime-rate attribution.
- Gameplay: regional property/rental/shop actions reuse existing cash, decision, March rent, vacancy, inspection, debt garnishment and social systems. City moves preserve work/education/business guards; remote regional shop visits pay travel. Fixed saved contracts and V6 format unchanged. Existing purchasing-power/period wage-CPI display retained; no nominal inflation minting.
- Artwork/UI: user's three supplied illustrations revised via built-in image generation. Visual geography and compression QA complete; label-free 1536×1024 WebP assets total 1,702,984 bytes, only selected city loads. Exact HTML labels, keyboard controls, mobile number/label legend; independent map presentation module. Provenance: docs/tc-sim-2-region-map-provenance.json.
- Verification: dedicated per-region actions/save/quote/transport/customer tests plus prior city/semt/shop/March tests; integration/browser/production acceptance owned by main TC SIM 2.0 workstream.
- Shared-content source: artwork generated from user references locally; parity follow-up must bundle these exact WebP assets when native resumes. Native remains paused; audio remains disabled.

### 2026-10-21 — TC SIM 2.0 regional UI integration and browser acceptance
- The actual Home view now renders the corrected selected-city illustration and routes all 23 HTML region selectors to matching rental, purchase and shop offers. Earlier fictional art remains in a collapsed, lazy gallery; earlier region controls and save IDs remain reachable. Browsing does not write game saves; keyboard focus survives region/city rendering.
- Map captions, accessible descriptions and legacy map controls have explicit TR/EN/PL copy; geographic labels retain exact spellings. Mobile uses numbered anchors plus a readable button legend. Final visual review fixed desktop Ümraniye wrapping and the small-screen compass/marker collision.
- Verification: 809 TC SIM deterministic/source tests PASS. Whole-game Chromium acceptance: 12/12 cases across TR/EN/PL × 320/390/1280/1440 px; every region selected, matching offers present, one active city image in DOM with lazy loading, no early loading of other cities, no console errors/overflow/touch-target or label-overlap failures. All cases preserve saved bytes while browsing and complete one real Ümraniye property purchase through V6. All three cities' labeled screenshots visually reviewed; stylized relative geography only, not survey accuracy.
- Native follow-up: same regional data and exact optimized WebP assets when native resumes; currently paused. No audio, other game, infrastructure or archival changes.
## 2026-10-21 — TC SIM 2.0 B: accounts, cards and observed month close

Added optional V6 banking state with three named institutions, separate personal/business accounts, bounded histories, internal cash/deposit transfers, card statements/minimums/default and lender-linked personal/vehicle/home/business loans. Reuses existing credit, mortgage, business and icra paths. Commands commit isolated drafts only after validation; account revisions reject replay, unsafe amounts/overdrafts roll back. Wallet, deposits, card debt and net worth are counted once. Enforcement can reach deposits; inheritance retains deposits and deducts card liabilities once. V5/V6 cash and investment contracts remain unchanged; only an explicit separate legacy bankBalance migrates, once.

Banks now leads with actual account controls and moves the institution source directory into an optional disclosure. Existing loan/investment actions remain. Monthly receipts distinguish actual cash postings, internal transfers, bank movements, opening/closing cash/deposits/wealth, financing cost and mortgage interest paid. Business tax, interest and principal are informational components of its existing net settlement, never duplicate expenses. Migrated wealth comparisons are marked partial. New contracts are guarded by deterministic conservation, replay, partial failure, card default, negative-wallet, safe-integer, inheritance and reload tests. Final candidate CI and exact-main production acceptance are still required.

Final source acceptance passed 12/12 TR/EN/PL × 320/390/1280/1440 cases with real account opening, cash deposit, self-transfer, withdrawal, rejected overdraft, keyboard operation and save/reload; all 17 checked static assets matched both direct and browser-loaded SHA-256 fingerprints. The complete TC SIM and management-desk regression passed 818/818 tests after repinning the 66-source simulation guard. The existing TC workflow now includes deterministic banking/estate tests and built banking browser acceptance with screenshots and receipts. Build/CI/production results remain separate gates; source acceptance does not certify deployment.

### 2026-10-21 — TC SIM 2.0 local A+B+C integration
- Combined remembered navigation/status, all 23 region maps/actions and multi-bank accounts without replacing their earlier entries, styles or CI acceptance steps.
- The shared status now includes card minimums and card/mortgage overdue from their canonical records. A mortgage enforcement notice represents the same loan, and card default transfers the liability into existing arrears; neither is counted twice. Rendering remains read-only.
- Focused integration verification: 43 status, bank conservation/default, mortgage enforcement and release-guard tests pass, including two new status regressions. Full integrated build/browser and release gates remain separately recorded by the main workstream. Native remains paused and audio disabled.

CI follow-up: bank form fields now use at least 16px text on mobile to avoid input-focus zoom. The real banking browser harness checks this for every visible input/select/textarea, including expanded product forms. Source 12/12 cases and all 17 exact fingerprints passed again; banking deterministic tests passed 30/30 and full lint reported zero errors. Removed an unnecessary test-regex escape and two unused test imports; no economic behavior changed.

Independent integration review found that retained cash mortgage extra/payoff controls, voluntary property sale and enforcement settled accrued interest correctly but omitted it from the new monthly detail. These paths now record only the actual interest settled; net sale proceeds, principal, remaining deficiency and cash postings are unchanged. Focused banking/mortgage/enforcement/month-close tests passed 61/61, including partial collateral proceeds, repeat rejection, receipt save/reload and unchanged single-count bank repayments. The 66-source guard was repinned and its four checks passed; focused lint has zero errors.

Regional integration follow-up: earlier Avcılar, Bayrampaşa and Batıkent options retain the localized current-home marker after move/reload. Navigation remembers the legacy disclosure, and its acceptance test only opens a closed panel. A focused renderer regression confirms exactly one home marker and unchanged saved district data.

Banking production evidence now checks current remote main both before and after the run and binds all 17 expected local assets to immutable Git blobs before comparing hosted and browser-loaded bytes. A SHA label alone cannot certify a modified candidate. Two target regression tests reject moved/missing/unavailable main, wrong commit and modified expected assets; these and ten existing CI-scope tests passed, with focused lint clean. No game runtime or hosting configuration changed.

The final offline V5/V6 language pass found the top Banks shortcut retained Turkish in English mode. Reused the existing bankText helper for that one label and added an actual rendered TR/EN/PL shortcut assertion; navigation, stories and serialized state are unchanged.

### 2026-10-21 — TC SIM reference UI across all 16 screens
- Replaced the TC-only presentation shell with the owner's reference geometry: 258 px sidebar (64 px icon mode), 58 px brand bar, two-row operations, seven-part status strip, navy surfaces and gold selection. All existing views share the same shell/tokens; bank fields, tables, disclosures and dialogs inherit its palette. The TC portal route hides only its duplicated outer bar so the embedded game matches standalone geometry.
- Added remembered category groups, real existing-content quick links, full navigation search, mobile overlay with focus containment/Escape/backdrop, TR/EN/PL controls and reduced-motion styling. Preferences stay outside life saves. Existing mechanics, 23 regions/maps, V5/V6 formats and other games remain untouched. Native is paused and audio disabled.
- Added reproducible real Chromium acceptance for TR/EN/PL × six widths × all 16 views, measuring invariant common chrome, overflow and unchanged saved bytes; existing gameplay suites now reveal category disclosures through real clicks. See `TC_SIM_REFERENCE_UI_ACCEPTANCE.md` for commands, reference measurements and acknowledged icon/texture differences. Final build, CI and exact-main two-host receipts are separate gates.
- Same-PR extension: city maps now use direct named labels at all sizes; numbered markers and the repeated selector below the image are removed. Municipal-reference review corrected Bebek/Beşiktaş shoreline anchors and retained inland Ümraniye; compact label offsets use leaders and an explicit approximate-map caption. All three unchanged illustrations preserve their aspect ratio. All 23 current region IDs and earlier saved IDs/holdings remain intact; region acceptance now covers five widths and every on-map selection, including keyboard, overlap, bounds, two-line names and legacy reloads.

### 2026-10-21 — Cloudflare release guard GitHub HTTP 403
- Opened the two failed production build logs in the existing Chrome session. Both builds finish successfully, then `scripts/cloudflare-deploy.mjs` stops before Wrangler because the unauthenticated GitHub release-guard request returns HTTP 403. The first build fails during its twelfth wait; the retry fails on the initial request. The old logs do not include the GitHub response body, so the precise 403 subtype is not proven.
- Minimal fix: use a Cloudflare Builds `GITHUB_TOKEN` secret for authenticated GitHub reads and report the failing path/status with a safe configuration hint. Token values are never logged. Current-main, exact-SHA, successful CI/TC and final main recheck remain mandatory; no workflow, retry, game or deployment-target changes. A repository-scoped token needs Contents: read and Actions: read. The native Cloudflare build token is a separate credential.
- Per the owner’s emergency instruction, no tests/builds were rerun, no CI was awaited and no merge or new deployment was performed. This change is handed off as a separate PR; the merge operator must configure the build-only secret before deployment. Native remains paused; audio remains disabled.

### 2026-10-21 — Cloudflare Deploy Hook branch metadata
- A one-use hook scoped to the existing `tariklab` Worker / `main` cloned the correct `9db8263d85d6e209a1dcc074f8fa7a10063ef117` HEAD, but Cloudflare supplied `WORKERS_CI_COMMIT_SHA=main`. Build `8aa88c32-e92c-4e44-9d88-5c5c385e5aa5` stopped at the metadata equality assertion before GitHub verification or Wrangler. The hook was removed immediately after its single authorized invocation; its address was not logged.
- Accept only the observed `main` branch literal in that metadata field for a main-branch build. Immutable Git HEAD remains the candidate; any supplied commit hash must still match HEAD. The GitHub current-main, exact-SHA successful CI/TC checks, existing Worker configuration and immediate pre-Wrangler main recheck are unchanged. Invalid refs and stale hashes still fail closed.
- Focused build-identity, release-guard and wait regression checks cover hook/push metadata, non-main branches, stale commits, failed/pending/missing CI/TC and moved main. No game, save, UI, Worker target or Vercel changes. Publication and two-host acceptance remain blocked pending this fix’s merge; automated successor-build coordination is a separate remaining release task. Native remains paused and audio disabled.

### 2026-10-21 — TC SIM canonical menus and compact shared interface
- Audited all 16 existing screens and menu options; retained their functions and added five necessary presentation routes for separate City Map, Time/Focus decisions, Goals, Save Management and Settings (21 total). See TC_SIM_MENU_INVENTORY.md for category/content ownership and reference analysis.
- Separate City/Home, move housing and mortgage controls to Home, regional stalls to Money, Work to Work/Development; remove cross-screen cash-history and lineage duplication. Keep all original action dispatchers, economic values, region IDs and V5/V6 storage. Browser history/direct links and memory-only form drafts preserve navigation state without saving; explicit load still uses the existing loader.
- Removed the unreferenced seven old fictional JPEG illustrations and obsolete legacy gallery markup. Three current maps remain byte-identical; all existing regional/fictional contracts remain intact. No other game, hosting, CI workflow or guard behavior changed.
- Applied one common compact rem typography/spacing scale to every screen; preserve mobile touch targets and 16px editable fields, reduced motion, focus and navy/gold shell. Menu/content ownership and immutable-engine tests plus real Chromium route/language/width acceptance accompany the change. Final check results are recorded in the PR; merge and Cloudflare publication remain with ChatGPT. Native remains paused; audio disabled.
- Local final evidence: 315 menu transitions (TR/EN/PL × five widths × 21 routes), 42 routes at 200% text, 12 CI UX contexts and 390/1440px portal Back/deep-link/reload passed. Regional acceptance passed 15 contexts and all 23 actual rent/move transactions with original costs and save/reload behavior. The accepted production build matches all 83 TC source/assets byte-for-byte; lint (0 errors), typecheck and build passed. No merge or deployment performed.

Existing job/outcome acceptance passed all 126 browser cases across resumed segments after updating obsolete reload/evidence-screen expectations; all 22 opening/offline cases and 102 operation scenarios passed. The committed script retains the complete default sequence.

### 2026-10-21 — PR #229 CI root-cause follow-up
- Examined failed CI run 39630795363: `changes` first reports `public/games/tc-sim/js/app.js:1541: trailing whitespace`; required `build` only reports its failed `changes` dependency. Removed that whitespace and checked the entire PR diff against the base, rather than only uncommitted changes. No workflow/gate changes.
- TC run 39630795375 independently fails the mobile test's week-advance assertion. Its menu loop ends on Yearbook; the old optional historical-choice selector silently skips the unresolved choice now owned by Decisions. Navigate to Decisions, require the real rest choice, and assert the pending historical event clears before testing week advance. Existing pending-choice protection, game mechanics, 21-screen layout, maps and V5/V6 formats remain unchanged.
- Focused validation: full PR whitespace check, scoped ESLint and 14 menu/immutable-engine/lifetime UI checks passed. The previously failing mobile browser suite passed at 320/360/390/430/1280/1440px, including every canonical menu, historical-choice resolution, week advance and save/reload. No full regression, merge, deployment or CI wait.

### 2026-10-21 — PR #229 remaining canonical-menu CI expectations
- Read CI run 39633117006 failed unit/TC/responsive job logs. Wave A expected the retired Emlak label; 3A.1 searched that missing label and dereferenced undefined.view. Both now assert the exact Araç ve Eşya / emlak mapping; Home remains a distinct route. No economic assertions were relaxed.
- The historical browser's current-day branch searched Dashboard for weekly actions. It now opens the canonical Decisions screen before clicking the enabled decision; persistence and legacy-save assertions remain intact. The full default CI start/language/viewport matrix is retained.
- Responsive failures were specifically TC TR/EN long-scroll guards: compact Market could scroll only 423/440px, below the existing >500px guard. Use Career's 58 real rows for long-content sticky navigation, keep all scroll/viewport/active-item guards unchanged, then return to Market for the original economic interactions. TC test navigation now reveals the real category/drawer before clicking; DEVLET behavior is unchanged.
- Targeted local validation passed: 12 unit/immutable-engine checks, 9 affected current-day Chromium cases (TR/EN/PL at 1440/390/320px, decision/save/reload/legacy migration), and the actual portal's TR/EN correctionFlows plus responsive desk/focus flows. Scoped ESLint and full PR whitespace check passed. Runtime/design/economy/banking/maps and V5/V6 source bytes are unchanged by this follow-up. No full regression, merge, deployment or long CI polling.

### 2026-10-21 — TC SIM Phase 1: canonical education goals
- Verified Phase 0 report at `codex/tc-sim-gameplay-audit-2026-10-21`, commit `3895838e1ccf0a586eab8ee37275e0dce27a3806`, against main `243d636485be382811ab8ef33329e57119dafb5d`.
- Goals/arcs now read canonical education points. The bounded quarterly focus reward adds four real points through the existing tuition/graduation path; legacy `progress` never becomes diploma credit. Weekly network processing is idempotent across save/load.
- Targeted education, focus and existing education/career tests: 45 PASS. No screen/layout, bank, region, save version, other game, hosting or deployment change. Native paused; audio disabled.

- Integration preparation #230: compared with main `243d636485be382811ab8ef33329e57119dafb5d`; cumulative order #230. Preserve prior package behavior, tests and ledger; no merge/deployment or CI polling. Source fingerprints recalculated from this exact stage.

### 2026-10-21 — TC SIM Phase 2: persistent savings intention and honest story promises
- Confirmed Phase 0 B02/B05 on current main. The deposit option now creates a bounded, persistent savings goal without taking money or inventing a bank asset; its progress reads wallet/personal deposits. Existing surviving goal notes migrate narrowly, without retrospective refunds.
- Credit-limit and late-clinic choices explicitly describe plans rather than a completed limit change/confirmed appointment, in TR/EN. Existing choices, consequences and stories remain.
- Validation: 21 targeted content/life-depth/promise tests PASS, including V5/V6 round-trip, refresh persistence, stale resolution, bank/wallet/net-worth conservation and truthful intentions. No layout/new screen, banking rewrite, other game or deployment changes. Native paused; audio disabled.

- Integration preparation #231: compared with main `243d636485be382811ab8ef33329e57119dafb5d`; cumulative order #230 → #231. Preserve prior package behavior, tests and ledger; no merge/deployment or CI polling. Source fingerprints recalculated from this exact stage.

### 2026-10-21 — TC SIM Phase 3: context-aware story recurrence
- Confirmed Phase 0 B03 and narrowed changes to moving_help_mehmet, night_call_mehmet and family_late_night. Existing seen/cooldown memory now requires a new relevant, player-known NPC milestone after resolution; missing/deceased actors are excluded and the family-door story requires age <30. No events, choices or due chains removed/reordered; no new event engine/save schema.
- Validation: 45 targeted context/social/life-echo tests PASS. One existing audit policy at seed41, before/after 240/480/960 weeks plus deterministic replay: moving repeats 11/23/47 → 1/1/1; night calls 15/30/60 → 1/1/1; door story 12/24/48 → 1/1/1. Total events 258/508/1002 → 259/508/1006; longest empty streak remains 1 week; after-run empty totals 1/3/5. No state errors; full event replay identical. New known context reopens each story in focused tests; hidden context does not.
- No screen geometry, banking/economy, region, other game, merge or deployment change. Native paused; audio disabled.
- CI follow-up: retained the full management-desk aggregate pin for the authorized story bytes, and per-file engine/UI pins. Two old fixtures assumed resolving one event left no newly eligible organic event: drain real pending choices before advancing the calendar/reconciliation loop. All original year/age/relationship assertions remain. Focused core/household/context/menu/management checks: 42 PASS.

- Integration preparation #232: compared with main `243d636485be382811ab8ef33329e57119dafb5d`; cumulative order #230 → #231 → #232. Preserve prior package behavior, tests and ledger; no merge/deployment or CI polling. Source fingerprints recalculated from this exact stage.

### 2026-10-21 — TC SIM Phase 4: NPC milestone identity and fair rotation
- Confirmed Phase 0 B04: text instead of milestone IDs and calendar-week modulo starving the second single/tight NPC. Network updates now use recordNpcMilestone, typed state patches and known IDs. Tick ordinal rotates the current available living roster; a bounded last-week flag prevents repeat ticks after reload.
- V5/V6 normalization maps old known text only to a unique exact network milestone on the same person. Unknown/ambiguous text reveals nothing; no secret or relationship is fabricated. Existing memory bounds remain.
- Validation: targeted NPC/depth3/liveness tests PASS across 4 families × 3 network modes, complete roster rotation, same-tick/reload idempotence, safe legacy knowledge, known vs hidden yearbook entries, and unavailable/deceased actors. No UI/layout, banking, regions, other game, merge or deployment change. Native paused; audio disabled.

- Integration preparation #233: compared with main `243d636485be382811ab8ef33329e57119dafb5d`; cumulative order #230 → #231 → #232 → #233. Preserve prior package behavior, tests and ledger; no merge/deployment or CI polling. Source fingerprints recalculated from this exact stage.

### 2026-10-21 — TC SIM Phase 5: yearly directions and real weekly goals
- Confirmed Phase 0 C01: selected annual priorities were ignored by weekly focus. Existing selections now supply at most two goals in the same Goals rows; currentGoal follows their unfinished canonical progress. Education points, work tenure/performance or existing business level/months, public child/partner/family bonds, health, liquidity/debt and actual independent housing/budget determine progress.
- Changing selection breaks commitment without erasing history or bypassing reward cooldown. Explicitly clearing the existing Character form selects free life and round-trips in V5/V6; legacy automatic suggestions remain available until an explicit choice. Cash alone caps family-home preparation at 50%; separate housing with a deficit still cannot complete the sustainability step. No new route/form/layout or success reward.
- The previous UI-only aggregate source freeze is replaced with equivalent per-file reviewed fingerprints, including unchanged shell CSS/navigation, so independent authorized gameplay patches can compose without exempting untouched files.
- Validation: 26 targeted annual-goal/network/expansion/menu tests PASS; scoped lint 0 errors (4 existing warnings). Package 5 is reviewed after packages 1/2 and verified together locally before handoff. No bank/mortgage/enforcement rewrite, region, other game, merge or deployment change. Native paused; audio disabled.

- Integration preparation #234: compared with main `243d636485be382811ab8ef33329e57119dafb5d`; cumulative order #230 → #231 → #232 → #233 → #234. Preserve prior package behavior, tests and ledger; no merge/deployment or CI polling. Source fingerprints recalculated from this exact stage.

### 2026-10-21 — HANEDANIAN Phase 1: optional hourly local contributions
- Confirmed local Phase 0 C01 against main 401122f. Existing region button offers one paid contribution or a cancellable hourly order for the current phase. Same 1,500-per-resource cap, 500 reserve, quotas, game clock and guarded command; no free resources or new screen/CSS.
- Optional project boolean round-trips in schema 1; missing flag stays manual. Targeted local contribution/progression/save/UI: 43 PASS. Audio disabled; native paused. No other game, CI, merge or deployment change.

### 2026-10-21 — HANEDANIAN Phase 2: four existing AI priorities
- Reused the existing thinkAI/execute loop. Merchant, expansionist, opportunist and ambitious now differ in paid development, troop mix/size, trade/truce propensity, expansion site choice and target distance; fortress/raider and eight-rival world remain.
- 24 focused personality/core tests PASS: all four controlled identities differ, exact common costs are paid, eight-rival save/reload and chunked simulation are deterministic. No schema, map, CSS, other game or CI change. Based on Phase 1 #235; no merge/deployment.

- Integration review: score candidate sites once against the existing point cache; identical ordering/RNG, avoiding repeated full-world scans during AI decisions.

- Exact-head CI follow-up: the original legal acceptance bot failed TL-CAMPAIGN-1/dominion by ignoring incoming attack warnings. Move the existing later-stage paid-truce reaction into this owning personality stage; only the network policy reacts through guarded diplomacy, without injecting resources/treaties or relaxing victory assertions. The single failing seed now wins at 40,560 game minutes with all requirements satisfied, finite economy and no early victory. Later conquest-stage rechartering remains separate.

### 2026-10-21 — HANEDANIAN Phase 3: paid AI siege and recoverable side-town loss
- AI records successful scout arrivals in optional validated faction intelligence. Attack/recall estimates use fresh same-owner snapshots; bounded siege preparation uses existing paid barracks/train queues, actual travel/combat, protected capitals, player grace and a 720-game-minute raid cooldown.
- A lost active/completed regional centre can be rechartered to a qualified own town for the existing 15 influence, preserving sunk quotas and disabling its old local order. No refunds, free troops or new combat formula.
- Focused conquest/personality/UI 21 PASS; existing core/logistics/progression assertions also PASS during this stage. Covers real paid siege completion and capture, unknown/stale intel, cooldown, V1 reload and quota-preserving relocation. Existing CSS/map/offline infrastructure unchanged. Based on Phase 2 #236; no merge/deployment.

- Combined acceptance found overdistributed siege preparation. Keep a single paid siege centre and six-unit faction budget, retain the seven-town AI boundary and require 6,000 game minutes between conquests; raids still obey the shorter existing new cooldown. The legal campaign policy now responds to actual threat warnings with paid truces and can recharter a conquered centre. No victory assertion/guard relaxed. Added explicit conquest-cooldown/boundary test.

### 2026-10-22 — HANEDANIAN Phase 4: persisted relations inform fair AI targets
- Existing score plus bounded real gift/truce/vassal/bond/war/claim/trade/aid history affects all factions' target priority, alongside known strength and distance. Active peace remains an absolute veto; friendship is not invulnerability and hostility is not forced suicide.
- Only actual external delivery grants at most small capped relation credit per 720 game minutes; own circular trade grants none. No invented alliance breach, betrayal or eliminated dynasty; existing contracts are honoured.
- Relation/conquest/logistics 19 focused tests PASS (including the added own-town counterexample); real target switches, treaty veto, exact delivery, bounded V1 roundtrip and legacy-byte preservation. No new schema/screen/economy formula, other game or infrastructure changes. Based on Phase 3 #237; no merge/deployment.

### 2026-10-22 — HANEDANIAN Phase 5: bounded chronicle and factual victory summary
- Important existing milestones, regional stages, treaties/vassals, major battles and captured/lost towns now enter an optional 64-entry campaign chronicle. Founding, first outcomes and victory survive routine report churn; no rewards or historical dates are fabricated. Existing Divan report card contains the disclosure; existing victory card/dialog uses the saved actual victory conditions. No CSS, map or navigation change.
- Old V1 records may omit both chronicle and victory facts; the interface states missing dates honestly. Same checksum/IDB/journal/manual/previous/export/import and atomic 23-file offline package; no save format/version or hosting changes.
- Combined targeted suite: 102 PASS. Build/typecheck/scoped lint PASS. Two seeds × three legal routes: 6/6 victories; passive/expansion/circular policies: 0/3 victories, finite economy, no early wins. Local contribution policy: 1,747→932 accepted player commands with 18 standing orders; quotas/costs unchanged.
- Existing real Chromium built acceptance: 20 checks PASS across 1280/1920/360/390, map gestures, paid actions, actual SW/IDB offline reload, backup recovery and import/export. New mechanics at 390/1440 PASS: paid hourly contribution/cancel, offline manual reload, chronicle persistence and guarded victory snapshot/UI. Screenshots inspected; no new 20-minute soak or physical-device claim.
- Based on Phase 4 #238 with prior package changes preserved. No merge or Cloudflare deployment. Native paused; audio disabled.

### 2026-10-22 — Astra TC-2: factual terminal life dossier
- New terminal dossiers read the existing report career/education snapshots after active-state cleanup. Existing archived or missing legacy dossiers are read without rewriting/backfilling.
- Dossier-only financial assessment includes wallet plus personal deposits; commercial funds, property and unused credit stay outside liquidity. Live economy, estate, inheritance and succession are unchanged.
- Targeted regressions cover terminal snapshot, own-account transfers, debt, excluded assets and V5/V6 archive roundtrips. No UI/layout, save-format, HANEDANIAN, JITEM, CI or hosting changes. Native remains paused; audio disabled.

### 2026-10-22 — Astra TC-1: child-goal care payoff
- The existing three-week child relationship commitment now accepts actual parent-care rather than mother calls or pregnancy/budget planning. Its one +3 trust / −2 tension bonus goes to a living resident care-dependent child; ties use weakest trust then stable ID, without multiplying by child count.
- Generic mother-family payoffs, real child relationship choices, the 12-week cooldown, one-time processing and relationship bounds are preserved. No action, NPC, target or save field added.
- Targeted coverage exercises three production weeks, partial-streak V5/V6 reload, target changes, actual reconciliation, economy equality and recipient/boundary guards. No visual/layout, HANEDANIAN, JITEM, CI or hosting change. Native remains paused; audio disabled.

## 2026-10-22 — JITEM final polish canonical portal sync

- Upstream #34 and #35 merged at `c09fd1a0c4c1ba586e0383d569a959c623162ca7`; clean checkout, own-lock `npm ci`, existing `scripts/build-jitem-embed.mjs`.
- Only the generated JITEM runtime changes: role-correct TR/EN T1–T3 hints and decision-record-based final explanations. SOURCE.json and the integration assertion pin the exact merged SHA and runtime digest. CSS/assets, schema 5, atlas, ending selection and mechanics remain unchanged.
- TC-2 #241 and TC-1 #242 are already merged; this sync does not reapply their changes. HANEDANIAN and other games are unchanged. Final publication remains gated on exact-main CI/TC through the existing release guard.

## 2026-10-22 — JITEM permanent retirement

Removed JITEM from the live TR/EN/PL catalogue and production asset tree. Old play URLs return to the catalogue. Same-origin save values (primary, backup, legacy; schema 5) remain untouched. Shared HANEDANIAN/Pixi and TC SIM modules remain byte-identical. Exact standalone/portal recovery sources and SHA-256 manifest are retained in `docs/archives/jitem/`; native/Godot work remains paused. Merge and Cloudflare publication are coordinated separately after required CI passes.

## 2026-10-22 — Görev B: dokuz eski oyunun güvenli arşivleme adayı

TC SIM: DEVLET, Kayıp Telefon, Son 100 Gün ve koddan doğrulanan altı Kart & Masa
oyunu aktif katalog/Resources/sitemap'ten çıkarıldı. Production public-assets
paketinde yalnız dokuz özel klasör hariç tutulur; kaynaklar ve ortak modüller
korunur. 1.450 dosyalık kalıcı arşiv, SHA-256 manifesti ve kurtarma talimatı:
`docs/archive/LEGACY_GAMES_B_2026-10-22.md`. Orijinal TC SIM ve HANEDANIAN
kaynakları byte-identical; kullanıcı kayıtları yerinde. Native/Godot duraklatılmış,
ses kapalı. CI/Cloudflare güvenlik kontrolleri aynı; merge/deployment yapılmadı.

## 2026-10-22 — PR #245: arşiv sonrası CI beklentilerinin düzeltilmesi

`5e2e8d7` üzerindeki başarısız loglar: duel işi kaldırılan `/oyna/veto-h`
iframe'inde Kart Arşivi bekliyordu; responsive işinin 870 kontrolü geçti,
ardından root-offline alt testi kaldırılan Tek Taş iframe'ini bekledi.
Üst build gate'i yalnız bu bağımlılıkların failure sonucunu doğru biçimde reddetti.
Duel zorunlu işi artık aynı build üzerinde arşiv/yönlendirme/410 ve eski gerçek
kayıt fixture'larının korunmasını doğrular. Offline testindeki iki oyun ve 12
TR/EN/PL × ekran hücresi korunur; Tek Taş yerine yayındaki Son Köy ile gerçek
oyun eylemi, kayıt, cache ve dil kontrolleri çalışır. Required gate/workflow'lar,
oyun kodu, kalıcı arşiv ve manifest değişmez; merge/deployment yapılmaz.

## 2026-10-29 — Çete Polish localization work in progress

Continue draft #246 without changing game mechanics or saves. Polish clinic controls and explanations, shop controls and section headings, and the Çete disclaimer are now authored in Polish. The working terminology glossary is `docs/cete-savaslari/PL_TERMINOLOGY.md`. Shop item names/descriptions and other panels still use English or Turkish fallbacks; full Polish coverage is not claimed. The initial PR's built TR/EN Chromium quality matrix passed locally, but the earlier intermittent missing-main failure was not reproduced and its root cause remains unconfirmed. Final candidate CI, comprehensive localization, offline and full save/reload acceptance remain required.

## 2026-10-29 — Çete Polish catalog and screen work in progress

Draft #246 continues with Polish presentation-only copy for current shop items, job tiers and missions, contracts, starting neighborhoods, property and investment catalogs, street/crew and life screens, and the outcome card. The existing Turkish game data, log payloads, mechanics and saves remain unchanged; other panels and persisted dynamic log messages still require translation and complete acceptance. Catalog coverage is checked against current IDs; local source Chromium checks render all item, mission and property names/descriptions at 390/1280 and open street/life at both widths. These checks do not establish full-screen or offline acceptance. Final-head CI and complete fallback audit remain required; do not treat this as complete localization.

## 2026-10-29 — Çete Polish log and profile work in progress

Added Polish presentation for selected existing Turkish log patterns, profile/status labels, save-slot dialogs and HUD/season text. Stored logs are not rewritten; unmatched historic or dynamic messages still fall back to their original text. A source Chromium check confirmed a translated bank log remains Turkish in storage after reload, and profile initial views rendered in TR/EN/PL at 390/1280 without document overflow or page errors. Comprehensive narrative coverage, full flows, offline and final-head CI remain required; this is not a complete localization.

## 2026-10-29 — Çete Polish job-result and account copy work in progress

All 72 current job win/loss narrative variants have Polish render-time equivalents keyed to the existing source choices. Values, saved Turkish logs and game outcomes remain unchanged; tests verify variant alignment and numeric values, and real source Chromium completed a job and reloaded its original saved log at 390/1280. Selected other dynamic log patterns and account UI/errors also have PL copy. Unmatched legacy and dynamic logs and other screen states remain; this is not full localization or release acceptance. No deployment or game-state change.

## 2026-10-29 — Çete Polish display and acceptance follow-up

Extended presentation-only log translations to current game actions, seeded world events and selected historical messages, retaining original save bytes. Added Polish currency/decimal formatting and localized screen labels without changing TR/EN formatting, game rules or saves. Catalog, key, action and event tests plus real Chromium screen, conditional-state, save/reload, language and production Worker offline checks cover the cases in `docs/cete-savaslari/PL_COVERAGE_WIP.md`. Unknown custom or historical log text remains in its original language; native-speaker review and the previously intermittent missing-main root cause remain unverified. Exact-head CI and release verification remain separate requirements.

## 2026-10-31 — TC SIM: Boardworld independent web game

- Added the independent `/oyna/tc-sim-boardworld` catalog entry to Life & Management, Resources in TR/EN/PL, sitemap and the documentation map. Seven games are live; the twelve archived catalog entries retain their status. English and Polish discovery copy explicitly identifies Boardworld's Turkish game text.
- Boardworld owns `public/games/tc-sim-boardworld/` and a separate save namespace. Original TC SIM files and existing game save keys are preserved. No shared artwork was changed; the portal reuses its existing life icon. Native/Godot remains paused and audio remains disabled.
- Portal integration checks: 34 catalog, Resources and archive-preservation tests passed locally. Final engine/browser/build/CI and production acceptance are recorded separately after integration; this entry does not claim a production deployment.

## 2026-10-31 — Boardworld local acceptance

Independent Boardworld engine, UI and persistence completed. 2,475 repository
tests pass, including 33 Boardworld tests; nine real-action campaigns cover 45
complete days with two promotions, rent, payroll and interest. Typecheck and
production build pass; lint has no errors (62 existing warnings). Real Chromium
on the production Worker preview passes 320/390/1440 px gameplay, all nine
panels, exact saved-state reload, export/import and corrupt-primary recovery;
original TC SIM start/play/continue smoke also passes. Source under the old
TC SIM runtime is unchanged. Local evidence: `tc-sim-boardworld/LOCAL_ACCEPTANCE.json`.
These are local checks; GitHub CI and production publication are verified separately.
Existing Cloudflare dashboard has no deploy hooks; none was created. Native remains
paused, sound remains disabled, and no shared artwork source was modified.

## 2026-10-31 — Boardworld 2.0: Deep Life

Extended the existing Boardworld state and route from main `977cd576` with twelve
autonomous NPC lives, learned facts and promises; employer relationships and wage
negotiation; three freelance contracts and three microbusiness models; emergency
funds, debt plans and manual bills; district economics; and bounded daily/weekly
routine execution through the normal resolver. Ten three-stage life chains add
64 choices and delayed consequences tied to the original lease/job contract.

The UI adds lightweight SVG/CSS neighborhood architecture, a relationship network,
action forecasts, an interactive agenda, story progress and compact career/business
panels. No package or heavy asset dependency was added. The initial 2,475-test base
was rerun before changes; independent 90-day acceptance covers nine untouched
starts and real decisions, and original production v1 saves are fixture-tested.
Migration validates old bytes first and preserves an immutable original backup.
The new primary/rolling backup use the separate `tariklab.boardworld.v2` namespace;
the v1 primary and backup are read-only migration sources. This protects new
progress from still-open old clients that continue writing their v1 namespace.
See `tc-sim-boardworld/DEEP_LIFE_ACCEPTANCE.md` for reproducible acceptance details.

Original TC SIM source and keys, the other games, shared artwork, Cloudflare Worker
configuration and deployment guards remain unchanged. Native/Godot stays paused
and audio remains disabled. Publication uses the existing Cloudflare main-branch
Git integration, as authorized; no new hook, Worker or Vercel change is involved.
Local tests, exact-commit GitHub CI and live production are separate verification
steps; their release results are recorded in the PR and final evidence report.

## 2026-11-01 — Boardworld 3.0: Living City

Extended the existing Boardworld route and state from current main `467ef16e`.
Added chosen-time commitments, NPC availability/counterproposals, deterministic
calendar deadlines, connected routes and twelve venues; scheduled work/classes
use the real existing resolver. Bounded NPC utility decisions and paired plans,
asymmetric relationships and a conserved background population connect to markets.
Four goal/budget/deadline project families, working capital/stock and household
maintenance deepen existing economy and recovery paths. The UI adds a functional
connected board, day/week calendar and finite intent discovery with actual action
forecasts. Version 3 isolates new saves from open v1/v2 tabs, validates original
bytes before pure migration, and keeps immutable source-version backups. Original
TC SIM runtime/save keys and all portal routes remain; native/Godot and audio stay
paused. No new dependencies, Worker, hook, Vercel or deployment-guard change.
Validation and release evidence are recorded separately after exact-head checks.

## 2026-11-01 — Boardworld4 Emergent Life

Extends the existing Boardworld route/engine with12 conditional causal-event
families and delayed outcomes, explicit daily/weekly policies, diminishing
repetition, six capped promoted residents, reciprocal social roles, real shared
household deposits/bills/chores/exit, staged lease decisions, employer workload
and bounded district effects. The lightweight board now surfaces direct travel,
contextual actions, current location/obligations, causal history and compact needs.
Version4 preserves immutable source1/2/3 save backups and isolates old writers;
original TC SIM runtime and keys are unchanged. The existing Cloudflare Git
integration and exact-main guard are retained. No runtime dependency, new Worker,
hook, Vercel, audio or native/Godot change. Exact-head acceptance/release evidence
is recorded with the final reviewed tree; this entry alone does not claim release.

## 2026-11-01 — Boardworld 5.0 Living Society

Extends verified 4.0 commit c2e7f352 on feature/boardworld-living-society.
Version5 isolates writes from older tabs and migrates authentic v1–v4 saves with
immutable originals. Bounded society state links autonomous invitations,
learned-only reputation, existing calendars/wallets and district stock feedback.
The daily decision view and explicit needs batching preserve player choices;
unchanged routine/wait blockers cannot produce repeated zero-time commands.
Existing-payment consent is revocable and never authorizes a changed lease, new
loan or unaffordable obligation. A sustainable-business goal complements legacy
goals without changing their earned progress. Final local acceptance:2886 tests,
typecheck/build, six365day lives and the responsive built-browser suites pass.
All33 runtime assets match; matched Chrome p95 improves13–19%, while total gzip
growth exceeds its provisional budget because of new society and language content.
PR CI, exact-main CI and actual Cloudflare production remain separate release
gates; their verified identifiers belong in the PR and final release evidence. Original TC SIM, portal routes,
other games, deployment guards, dependencies, shared art, native pause and disabled
audio policy remain unchanged. See BOARDWORLD_5_AUDIT.md and the final acceptance
report for independently measured evidence.

## Boardworld 6.0 integration (unreleased)

Isolated compact v6 saves preserve authentic v1–v5 archives. NPC needs, knowledge-constrained support and regional supply are extended; district UI signals use public state. Production build now packs only Boardworld assets after Vite, preserving URL and locale-index compatibility. Native remains paused and audio disabled. Acceptance and production deployment remain pending.

## 2026-11-03 — Boardworld 6.0 release verification

Raise the existing complete regression, unit shard and Boardworld quality job budgets to 60 minutes for the added 18 annual plus 730-day persisted replays. Every existing command, assertion and production release guard remains enforced. Runtime and built assets are identical to release candidate 1c531117. Exact-head CI and production delivery are still pending; this is not a release claim.

## 2026-11-03 — Boardworld 7.0 Gold stabilization (in progress)

- Preserve v6 save schema/slots, authentic v1–v5 imports and original TC SIM. Add byte-token stale checks and Web Locks for current-client load/promotion/save transactions; retain exportable state on failure.
- Production-only shared strings and content-addressed runtime retain named public exports and locale array order. All generated bytes are included in budgets/hash checks. Remove duplicate calendar render and reduce compact-codec allocations without deleting history.
- Gold numeric gates, final 19-life replay, all browser/regression checks, PR/main CI and production verification remain mandatory; no release claimed by this entry. Native/Godot remains paused; audio disabled.

### 2026-11-03 — Boardworld Gold runtime packing and measured release blocker

- Integrated the UI into the hashed production runtime and compacted safe bootstrap whitespace; diagnostic gzip totals are 194,150 initial TR / 300,100 all-language bytes, within both Gold budgets.
- Overlapped rendering with queued save locking while keeping the action busy until verified persistence; manual save avoids redundant rendering. Locale catalogs retain append-only indices and translate the saving state.
- Added exact released6 rollback-reader verification (six fresh/mature fixtures), per-action full-completion timings and browser heap/DOM metrics. Preserved failed and discarded diagnostic runs.
- Full completion p95 still exceeds Gold limits. No Gold merge/deploy is authorized by the acceptance gate; no simulation rules, save slots, audio or original TC SIM were changed.

### 2026-11-03 — Boardworld Gold verification completed; production release blocked
- Product source `a46f37df605285e73fb5747431c75e4b937a6c03`: 2894 JavaScript + 61 TypeScript tests passed, zero failures/skips, including all 19 persisted deterministic lives (7300 days). All action traces/counts and checkpoint save hashes match the released6 reference.
- Five built Boardworld browser suites passed after a test-only Deep Life async-save wait correction; first failure retained. Native stale-writer cases passed. Original TC SIM browser matrix: 126/126 rows passed.
- Gold p95 medians 29.0/28.0/28.1 ms fail 23.4/23.4/24.0 ms. Dependency audit also fails; an isolated upgrade cleared high/critical package findings but removed existing OAuth APIs and was not adopted.
- No Gold PR, merge, CI acceptance or Cloudflare production deployment. Both live origins still matched released6 assets; manual owner acceptance remains not run. Final source behavior was not changed by this evidence/test-harness update.

### 2026-11-03 — Gold recovery rollback verification

Extend the compatibility harness to exercise a real released6 action, save/reload, and return to Gold. Nine original release fixtures include an unresolved welcome event and v5 calendar/mature migrations; assertions preserve exact legacy/archive bytes and the original TC SIM slot. This is test coverage, not a production rollback or release claim. Final integrated candidate acceptance remains pending.

### 2026-11-03 — Gold recovery security release gate

Require the complete dependency audit (`npm audit --audit-level=high`, including development/build dependencies) in exact-head PR/main build CI before production packaging. Audit failure blocks the existing aggregate CI and Cloudflare guard. No branch protection or hosting setting changed; dependency remediation and final acceptance remain in progress.

### 2026-11-03 — Boardworld Gold dependency security and broker compatibility

- Upgrade the vulnerable Better Auth/Zod/Vite/Wrangler dependency chain and source-map-js; the live all-dependency audit now has zero high/critical findings, with 14 moderate minimatch/ESLint tooling findings retained explicitly.
- Migrate removed Better Auth OAuth APIs to social sign-in while preserving Google/X broker callback registrations, dynamic preview origins, account subject precedence, session cookies and bearer handoff. No save schema, gameplay, secrets or existing routes changed.
- Add actual-handler protocol tests for both providers/production origins and preview, state/PKCE/replay, session/sign-out, popup handoff and pre-upgrade account/session compatibility; register in local and CI test lists. Scoped checks pass; final integrated candidate acceptance remains pending. Native remains paused and audio disabled.

### 2026-11-03 — npm 10 clean-install lock compatibility

- Reproduce Cloudflare's missing lru-cache11.5.3 lock rejection against the new security candidate. Add only the generated optional peer entry nested under Nitro, retaining all existing package versions and platform/libc metadata.
- Fresh npm10.9.2/Node22.23.4 clean install passes with unchanged lock hash. No deployment, runtime, gameplay, save schema, native work or audio change; integrated CI/production acceptance remains pending.

## Boardworld 7.0 Gold recovery — 2026-11-03

Frozen product candidate `12b519c58b61e9de5074de5849e8a8c857f26646` passes the fixed numeric budgets, 19-life/7300-day replay, save/rollback and browser acceptance after the generated license-notice correction. The initial full JS run had one stale-notice failure; the corrected 3-test suite and all 70 TypeScript tests pass. No runtime or test input changed after freeze. High/critical audit findings are zero; OAuth callback/account/session and npm10 compatibility are covered. Exact PR/main CI and production verification remain publication requirements. See `docs/tc-sim-boardworld/BOARDWORLD_7_GOLD_ACCEPTANCE.md` and machine-readable recovery evidence. Owner physical acceptance is separate. No 8.0–15.0 product feature is included.

## Gold release blocked by concurrent-writer acceptance — 2026-11-03

PR #254 is draft. The final CI writer-race assertion failed and stronger local queue/completion diagnostics reproduced two successful same-action notices instead of one rejected writer. No product fix, merge or production deploy is claimed. Initial passing tests remain historical evidence; current acceptance is BLOCKED. Social Engine branches/files are untouched.

## Gold recovery — released6 stale-tab release guard — 2026-11-03

Add a mandatory browser regression using the exact shipped6 module graph: an old tab retains a different action, writes after a successful Gold save, and a fresh Gold load must retain the complete Gold winner while the old fork remains exportable. Independent source and production-built runs against proposed fix `71006639` fail: the old fork silently replaces Gold progress. No save protocol file is modified here and PR #254 remains blocked. Fetch the immutable released6 reference explicitly in shallow CI checkouts so compatibility tests can archive the authentic source. Other games, audio, hosting settings and production remain unchanged.

## Boardworld concurrent-save protocol fix — 2026-11-03

On isolated `fix/boardworld-7-concurrent-save` from `27f2e013`, reproduce stale localStorage visibility after correctly ordered Web Lock callbacks, including two successful different-action writes with the first move lost. Make IndexedDB slot bytes plus a monotonic generation authoritative and atomic; return success only after transaction completion. Preserve v6 envelopes, legacy migration/archives, released6 compatibility copies, export-only fallback and exportable losing moves. UI action completion now reports persistence failure/conflict explicitly. Add real queued-writer/abort/migration/rollback/recovery verification; retain initial red traces and development failures. See `docs/tc-sim-boardworld/CONCURRENT_SAVE_FIX.md` and its verification manifest. This fixes the save protocol only; it does not release Gold or alter native/audio, other games or Social Engine.

### Boardworld save correction after independent released6 review — 2026-11-03

The first fix's automatic adoption of unseen native6 compatibility bytes was unsafe: an actual suspended released6 writer could create a fresh divergent fork and replace a successful Gold save on the next Gold load. The independent unchanged runner from `117854655` reproduces the failure. Revision 2 removes all automatic compatibility adoption once an IDB head exists, preserves divergent valid bytes atomically for explicit menu download/file import, and retains the Gold winner even if recovery archiving fails. Add TR/EN/PL recovery feedback, explicit recovery UI coverage and the immutable released6 fetch/stale-tab CI gate. The earlier 281 passing cases are superseded coverage, not full safety acceptance. Final verification is recorded separately; PR #255 remains a fix for Gold integration, with no main merge, deployment, other-game or Social Engine changes.

### Boardworld independent-slot recovery and combined notices — 2026-11-03

Independent review found a second loss path: released6 writes divergent B then known A, leaving B only in backup; the primary-based recovery gate skipped B before mirror repair. Revision 3 scans every primary/backup/original independently, removes history/hash-based suppression and preserves all valid divergent copies with exact-byte deduplication. Add known/same/corrupt-primary and original-slot regressions using the actual released6 graph, plus real EN/PL manual-save toast/HUD and exact-copy retention assertions. Append the combined translated notice key without changing existing locale indices. The earlier 292 cases are superseded coverage. Keep the same save-generation CAS, immutable originals, rollback/import/export and fixed gzip budgets; no main/Gold merge or deploy is performed.

## Gold final integration candidate — 2026-11-03

Integrate reviewed save-fix PR #255 head `66bc904d` (product `b0c25495`) into Gold #254, preserving its exact product bytes and all independent legacy-tab, per-slot, transaction and writer-race CI gates. The released6 reference fetch remains immutable. Independent source review confirms the backup-only fork and Gold winner survive fresh-tab reload. Earlier failures remain retained; final integrated regression, matched performance, exact-head/main CI and live production checks are still mandatory. No release or owner physical acceptance is claimed. Other games and Social Engine are unchanged.

### Gold integration verification corrections — 2026-11-03

The first integrated candidate `51449f8` passed build/typecheck, audit (0 high/critical), 27 auth checks, 147 save/packing/i18n cases, nine rollback fixtures and six mature round trips, but failed lint and the CI patch-format gate. Qualify 124 browser-only globals with `window` in three regression runners; assertions are unchanged. Preserve the exact six imported raw terminal logs and their recorded hashes using per-file whitespace-format attributes only; source, workflow and security/test gates are unchanged. Update rollback and owner guidance for the authoritative IndexedDB head and explicit recovery import. Rerun final acceptance on the next frozen commit; no failed result is counted as a pass.

### Gold live outcome localization correction — 2026-11-03

Visual review of candidate `038de709` found Turkish cash/need delta labels in newly generated EN/PL outcome strips. Translate the six existing labels while preserving already formatted amounts; retain original saved prose and catalog indices. Add signed/grouped amount regression coverage and assertions on real browser action outcomes. Eight i18n tests pass; full integrated browser and performance acceptance remain pending. Candidate `038de709` fails the fixed matched p95 budgets and late legacy arrival after an empty Gold boot; neither result is accepted or removed. Save-protocol corrections remain isolated in PR #255. No production, other-game or Social Engine change.

### Boardworld save validation cache investigation — 2026-11-03

Root's matched Gold measurements fail the unchanged latency gates. Phase profiling identifies repeated primary/backup decode/validation, because each transaction creates a fresh storage adapter and loses the existing WeakMap validation cache. On isolated `fix/boardworld-7-save-validation-cache`, share only the bounded three-entry exact-byte validation metadata across browser adapters. Do not cache a head, generation or parsed state; strict durability, fresh CAS, each-slot recovery, abort fallback and success-after-complete remain unchanged. Add warm-cache corruption, live-state mutation and aborted-save/stale-retry regressions. Validation and matched performance verification are pending; no timing improvement, integration or deployment is claimed by this investigation entry.

### Gold cache integration verification — 2026-11-03

Integrate reviewed cache candidate `843bc0c` after its 147 Node and 31 source/31 built transaction cases pass. Qualify 27 browser-global references in its added tests; normalized full AST remains identical apart from those explicit window references. The first matched diagnostic batch is interrupted after six runs because independent browser work sharply changes host load; retain every sample and do not claim timing acceptance. The empty-head legacy discovery fix and final integrated performance/CI remain outstanding. Other-game processes and branches are untouched.

### Post-Gold contract alignment — 2026-11-03

Align the preparation-only parallel development contract with the reviewed authoritative IndexedDB generation/slot protocol and mandatory old-client coexistence. Future branches may not treat compatibility mirrors as save authority or waive foreign-slot preservation. No 8.0–15.0 feature, branch, agent or deployment is created by this documentation correction.

### Boardworld empty bootstrap and late legacy discovery — 2026-11-03

Independent real-UI review found that an empty first launch committed a generation-1 all-null IDB head, permanently hiding a subsequently discovered authentic v2 save. Preserve an unclaimed empty origin until a validated life is selected or saved; recognize only the prior protocol's exact generation-1/null-canonical bookkeeping shape. Every new life claim is marked explicitly and keeps authoritative precedence even if its canonical bytes later become damaged. Quarantine divergent validated mutable legacy slots as well as canonical/original copies; never auto-adopt them over a claimed modern head. Add source/packed UI, actual prior-protocol empty-head compatibility, abort/export-only and real queued first-creation coverage without changing the existing Deep Life regression or any safety/budget assertion. The bounded exact-byte validation cache remains included; final functional verification and clean matched latency acceptance are separate requirements. No Gold/main merge or deployment is performed here.

### Gold empty-origin integration — 2026-11-03

Integrate reviewed product commit `3ba9630` and its seven-case bootstrap CI gate without changing protocol bytes or safety assertions. The unchanged independent runner passes all four source and four built cases, including a real prior843 empty head, exact legacy/archive bytes, complete UI state, TC preservation, save and reload. Merge browser-global qualifications with a normalized full-AST equality check. Full final commit acceptance, matched latency, main CI and live production verification remain mandatory; this integration is not a release.

### Gold final candidate evidence scope — 2026-11-03

Bind the new cache/bootstrap/localization implementation proofs and retained038 failures to their exact commits. Mark older performance, migration and evidence snapshots as historical; remove the obsolete claim that old-client winner overwrite is an acceptable limitation. Final release status comes from exact-head/main CI and the delivery evidence linked in PR #254; this pre-freeze documentation makes no future-test or production claim.

### Gold TC CI execution allowance

- Gold candidate `b2876189fe4a4e32b508d93a561b10a3ad8216e8` passed its full local acceptance matrix and Boardworld CI, but TC workflow run `41709719638` attempts 1 and 2 were cancelled at the 15-minute job limit during the final mobile stage (jobs `126174297321` and `126183802834`). Both attempts remain non-passing evidence; the first successful reference run took 12m57s, showing variable total CI duration.
- Raise only the bounded TC job timeout from 15 to 25 minutes. No test, assertion, scope guard, security gate, release guard or performance/gzip threshold is removed or relaxed. Product files and other games are unchanged. Fresh exact-head/main CI remains mandatory. Gold p95 acceptance is still blocked: the completed b287 batch measured 45.2/38.2/41.6ms under recorded external CPU contention, against unchanged23.4/23.4/24.0ms limits. No merge or production delivery is claimed.

### Boardworld generations and regional economy — 2026-11-13

The isolated expansion branch connects households, child development and succession with property, enterprise, public institutions and three regional markets. Existing lives can opt in from the Generations panel. The schema-7 save uses separate durable slots under the existing IndexedDB transaction and Web Lock, with generation and exact-byte conflict checks. The Gold schema-6 slots remain readable by the released client. Focused tests cover financial flows, deterministic demographic cycles and older saves. Browser checks cover adoption, relocation and competing tab writes. The integrated package exceeds both fixed Gold byte limits and is held out of production.

### Boardworld optional expansion loading — 2026-11-13

Replace the candidate's monolithic loading with independent expansion modules.
Gold boot and gameplay download no expansion code; opening Generations loads
only its preview, while opt-in or a validated saved-v7 resume loads simulation
and persistence. Failed downloads and mismatched cached core instances leave
durable save bytes intact. Game rules, NPC logic and save schemas are unchanged.
The unchanged Gold budget and separately measured deferred/all-files budgets
are recorded in `tc-sim-boardworld/BOARDWORLD_8_15_ASSET_POLICY.md`.
Native follow-up: preserve explicit opt-in and the same recovery semantics;
native work remains paused. PR #259 is the candidate, not a production claim.

### Boardworld UX and causal depth completion — 2026-11-14

Complete the existing systems on isolated branches from exact main `7ded3aa8`.
Four primary areas and a state-derived life overview expose existing decisions,
with interactive family relationships, contextual property/company/institution
views and localized outcomes. Connect six named regional households to nine
firms through funded payroll, illness, training, housing, migration and family
succession. Correct personal pension tenure and company overhead ownership and
settlement. Keep adult-only succession explicit and preserve terminal archives.
Save schemas, durable authority, Gold rollback, optional activation and every
fixed byte/performance limit remain unchanged. Source/packed acceptance and
exact-head CI are release requirements; this entry does not assert publication.
Native follow-up: preserve these authoritative economic and family transitions
and the four-area navigation; native development and Social Engine stay paused.

Candidate verification: final runtime `18212092` builds and passes final focused
UX/depth, typecheck and lint checks. All required Boardworld browser suites pass
on built `87255a27`; the final two display-only labels pass a rebuilt TR/EN/PL
browser check. Authentic released v6/v7 saves retain exact initial bytes and
replay deterministically. The integration unit batch passes 552/553 tests; its
sole failure is packaging, and it is not claimed as an exact-final-head run.
Publication remains blocked: final deferred gzip 45628 exceeds 40217 by 5411;
combined 344103 exceeds 342048 by 2055. Gold aggregate 298475 and initial TR
199641 remain within their unchanged ceilings. No budget was relaxed, no merge
or deployment is asserted, and the candidate must remain a draft until all
existing exact-head release gates pass.

A post-build screenshot review caught an inappropriate resignation recommendation
after a successful first shift. Runtime `7eef6579` limits fallback suggestions to
constructive work and study actions while keeping resignation available in Career.
The real first-shift browser regression failed before the fix and passed after it
at 1440/390/320; the rebuilt core browser suite and focused lint also passed.
The production build and unchanged package checks were repeated; the package
overage above remains a release blocker. Prior full-suite and save evidence keeps
its original candidate scope.

The previous candidate's general CI found a 10px English week-strip overflow at
1024px (one failure among 978 responsive checks). CSS runtime `18212092` removes
the unnecessary narrow-sidebar override and keeps all seven days visible. The
unmodified Boardworld-filtered responsive harness passes 84 portal/game layout
checks across its original 14 viewports, the original archive checks, and 12
built root-offline registration cases. Root's rebuilt core browser also passes
1440/390/320 including the recommendation regression. These scoped results are
distinct from the prior full 978-check run; no assertion or budget was changed.
Build and packing were repeated, with the unchanged overage recorded above.

## 2026-11-14 — Boardworld package recovery in progress

Recovery branches start from merged main `9626ee6b`. Fresh checks confirmed both existing production origins still serve all 43 baseline `7ded3aa8` Boardworld assets (86 matches); the over-budget merge was not published. The new release authority requires all existing exact-head gates to pass before merge and all exact-main gates before the existing Cloudflare Git deployment. No new Worker, Vercel deployment, Social Engine or native changes are involved.

Shared region data, concise but complete action wording and a shared deferred field validator reduce expansion gzip from 45628 to 44789 and combined from 344103 to 343264. Gold remains 298475 and initial TR 199641. The immutable deferred/combined ceilings still fail by 4572/1216 bytes; this checkpoint is not release-ready. A documentation-only initial-TR ceiling typo was corrected to the actual unchanged test value 205874.

Focused evidence: 130 source tests, lint and diff checks pass. Independent baseline differential validation agrees on 12916 primitive/shape corruptions plus 119 relational cases and three authentic v7 fixtures. Five released v6/v7 saves retain exact initial bytes and deterministic action/reload continuity. Twelve real-browser property-card checks preserve all visible costs, times and unique decision terms in TR/EN/PL. New future prose may be concise, but existing stored history is untouched; new-version replay and source/packed equality remain mandatory. Later district and simulation inventories are documentation only; Living Underworld implementation waits for recovered production verification.

## 2026-11-14 — One-wave Boardworld release policy and recovery checkpoint

The user's new batch directive replaces the prior recovery-then-expansion release sequence. The existing integration worktree now uses `feature/boardworld-living-cities-underworld`; recovery is retained as the starting base for one complete cities/underworld candidate, one final PR, one merge and one existing Cloudflare Git production deployment. No per-feature production releases or artificial commit quota. Required exact-head/main gates, save safety, deterministic replay and unchanged package budgets remain binding; Social Engine and other games are untouched.

Source `a7f686c0` removes proven unreachable localization/status entries and three unconsumed export slots. Deferred gzip 44676 and combined 343151 remain over budget by 4459 and 1103 bytes. Gold 298475 and initial TR 199641 remain within limits. All 133 focused tests and changed-file lint pass; the unchanged package gate still fails. Both production origins freshly match all 43 released baseline assets (86/86). No new PR, merge or deployment is asserted. Astra encountered a usage limit; root completed integration/checks. A subsequent Astra retry genuinely resumed and confirmed the unresolved package blocker. Sol and Terra remain idle; no ongoing parallel implementation is claimed.

## 2026-11-14 — Final-scope reconciliation continues the same wave

Actual Astra/Sol/Terra work resumed in isolated worktrees against `f643910d`. Source-backed simulation and UX inventories now reconcile historical 3–15 designs with actual implemented capabilities; the consolidated status separates bounded complete foundations, partial scope, reproduced defects, missing organization/legal authority and unverified integrated journeys A–I. The earlier idle status is historical. Sol's 272 focused source tests pass; separate probes expose inconsistent remote calendar handling, a false current-place map, a raw union history ID and a misleading enterprise Free badge. These are scoped findings, not final acceptance or deployment claims.

Current ownership is disjoint: root measures Gold-forwarder packing, Sol prototypes existing enterprise authority sharing, Terra repairs the payer badge, Astra owns place/calendar policy and integration. Existing defects may be fixed during recovery; new expansion still waits for the unchanged package ceilings. Latest integrated runtime remains `a7f686c0` with 44676 deferred/343151 combined, both failing. One final PR/merge/Cloudflare deployment remains the policy. Save bytes, deterministic clock, family attribution, all three locales, other games, Social Engine and paused native/audio boundaries are preserved.

Packer `939fd421` removes repeated deferred imports through one external hashed Gold runtime binding. All emitted compatibility forwarders remain and count; the engine is not duplicated. Exact measurement is Gold 298475, initial 199641, deferred 44388 and combined 342863: a real 288-byte deferred/combined reduction, still 4171/815 over their limits. The unchanged package test passes preceding functional assertions and fails the deferred ceiling. Five authentic released save fixtures preserve initial state/export bytes and 25-action/1500-minute replay with reload. This is measured recovery progress, not permission to begin new expansion or publish.

## 2026-11-14 — Existing regional/calendar defects repaired; package unresolved

Runtime `cb93d94a` repairs four source-reproduced contradictions: business cards distinguish no personal payment from enterprise charges; the regional Board no longer marks the old İstanbul anchor as the player's place; union history uses participant names or a localized neutral label; and options/preview/resolver agree on unsupported remote İstanbul planning while cancellation, decline and recurrence-stop remain possible. Existing commitments and recurrence history remain; automation pauses for their decision rather than silently missing them. No district, organization or general criminal-case engine was introduced.

Exact packed checks pass 30 business cards and 3 regional/calendar browser journeys across TR/EN/PL, plus 5 authentic old saves with initial byte/state equality and 25-action/1500-minute replay each. Prepared UI fixtures are explicitly narrower than natural full-life journeys. Four new actual-creation calendar regressions fail unchanged old code and pass the correction; 19 focused calendar and 15 affected routine/flow tests pass. Changed-file lint/diff pass. Historical unit/browser evidence keeps its original scope.

Final gzip is 298708 Gold, 199873 initial, 44647 deferred and 343355 combined. Deferred remains 4430 above 40217; combined remains1307 above 342048. The unchanged package test is 2/3 with the sole deferred-cap failure; its combined assertion is not reached, while the emitted metric independently fails that limit. Sol's larger 510-comparison enterprise prototype was reverted after only 24 combined bytes of gain, with scratch evidence retained. The bounded parallel jobs are complete; recovery and the user mission are not. No new PR, remote CI, merge, production deployment, Social Engine or native change is claimed. Preserve one final release wave and all existing gates; do not rebaseline budgets merely to force success.

## 2026-11-14 — Explicit user-approved optional package budget override

The user authorized expansion gzip 40217 → 96000 and combined gzip 342048 → 400000 to unblock actual Living Cities & Underworld implementation. Gold301836 and initialTR205874 remain unchanged. Only the two authorized test thresholds changed; accounting, every emitted asset/forwarder, lazy boundaries, shared-engine identity, translations and replay assertions remain active. The full existing package test passes 3/3 on unchanged runtimecb93d94a: Gold298708, initialTR199873, expansion44647 and combined343355. This clears the old size blocker under the new explicit policy, not the feature/CI/release acceptance. Historical failed receipts retain their original scope. Continue the same integration branch toward one complete PR/merge/Cloudflare release; no intermediate production deployment.

## 2026-11-14 — Living-world save capability boundary

- Added a distinct living dictionary envelope and canonical living slots inside the existing Gold transaction head/lock/generation. Old cached clients preserve these unknown slots; stale writers still conflict. Corrupt canonical living slots cannot silently fall back to legacy v7 progress.
- Initial authentic v6/v7 saves retain exact bytes until new optional domains materialize. No Social Engine or other game changed.
- Verified four focused CAS tests, five released fixtures with exact initial bytes and deterministic reload, and actual released-runtime browser negative control using real IndexedDB/Web Locks. Diagnostic namespace injection tests storage isolation only; integrated journeys are separate acceptance evidence.

## 2026-11-14 — Living districts and shared organization integration checkpoint

The actual Sol 6.1 High and Terra 6.1 High workstreams are integrated under the frozen implementation contract. Seven districts retain existing İstanbul identities and add functioning local travel, venues, employment, food vendors and resident conversations in Ankara/İzmir. Real lot rents and commercial demand use one district projection; existing lease payments remain contractual. Organization deliveries buy from finite chapter stock and debit existing employer cash once. The shared action completion hook prevents a dead traveler from arriving or reporting a false completed action. These are working candidate changes, not a release claim.

Fifteen initial integrated district/calendar/economy checks pass against the real organization module. Two affected legacy test paths were repaired without weakening assertions: the regional rental journey now visits the correct housing office, and an isolated institution fixture uses its existing API fallback. The production package gate passes 3/3; the saved packed checkpoint measures Gold 298854, initial Turkish 200019, deferred 62722 and combined 361576 gzip bytes, counting all files. Localization, autonomous NPC criminal cases and generational leadership are still being completed, with natural life/save journeys and final candidate browser/CI checks running separately. No PR, merge or production deployment is claimed here.

## 2026-11-14 — Real-action life, succession and city journeys

- Added reproducible acceptance journeys using character creation and public actions only: job, salary, rent, adoption, property, natural aging/death, descendant succession, Ankara/İzmir district travel and actual housing leases.
- Integrated candidate exercised 7,104 actions across 1,351 days; owned property and the persistent world survived succession. Separate social journey verifies a naturally requested promise, kept versus delayed broken trust effects, save/reload and replay.
- New-world browser isolation now also passed with domains materialized by actual actions against the released old runtime. No fixture funds, ages, clocks, memberships or inheritance are presented as player-journey evidence. Final candidate CI remains required.

The shared engine now includes organization task deadlines in its existing time-boundary calculation and reconciles them after that boundary. Manual actions and bounded fast-forward therefore expire the same task at the same minute, with one consequence. The focused exact-deadline test passes, alongside membership, witnessed/unwitnessed legal outcomes, inherited compensation and localization checks. Two slower autonomy/retirement fixture checks exposed follow-up work; they remain open at this checkpoint and do not weaken final release gates.

## 2026-11-14 — Complete Living Cities candidate ready for required release checks

Runtime tree `6989a7cf` integrates actual districts, funded organizations, autonomous NPC incidents and generation-aware legal history, with one shared clock and capability-safe persistence. All nine focused Underworld checks pass, including a real player-exit rivalry trace producing an autonomous witnessed NPC conviction and funded payments by day 46. The untouched 451-day trace proves independent activity and leadership turnover without claiming every seed must convict. Actual A/B/F/G life journeys and the exact browser save/recovery harness pass; prepared rare-branch fixtures remain labeled.

Final candidate packing counts 47 assets: Gold298896, initialTR200060, expansion69240, combined368136 gzip bytes, all below the authorized ceilings. Desktop/mobile TR/EN/PL player/public case flows and keyboard travel pass; authenticated old-runtime and five released-save compatibility controls pass. Full evidence and remaining exact-head CI/PR/merge/Cloudflare verification are in `docs/tc-sim-boardworld/LIVING_UNDERWORLD_VERIFICATION.md`. No deployment or subjective acceptance is claimed by this entry.

The final regional-career control verifies that reaching the 1,000-step progression cap does not stop employer-funded work or invent an insufficient-funds reason. Prepared boundary fixtures and all 13 district/economy integration checks pass; same-day duplicate protection and finite payroll remain. The exact final package test again passes 3/3.

## 2026-11-14 — Living World 2.0 integrated candidate

The requested Astra/Terra/Sol workstreams extend PR261 in one integration branch.
Thirty-one functional districts now share an explicit neighborhood/location model,
connected hub-based transport, existing household/firm ledgers, independent resident
activity and resource-funded organization territory. Kızılay remains a preserved
legacy area inside Çankaya. New neighborhood names are explicitly fictional.
An explicit LW2 capability and canonical slot protect progress from released cached
writers; native IndexedDB/Web Lock negative controls pass with exact old backups.

Actual fresh-browser city and enterprise journeys pass on packed assets, including
31 local meal visits, employer-funded work, lease/course controls, reload and three
mobile locales. Independent CUA work exposed—and prompted correction of—local
contract HUD and home-action inconsistencies. Root's genuine candidate underworld
journey reached recruitment, promotion, a rival shipment and a day7 conviction.
A full UI life reached natural day 1501 succession; its continuation harness was
corrected to handle inherited pending events and is rerunning. Prepared 72-year
stress/replay fixtures are separately labeled. Final exact-head/full journey and
release gates remain required; no production deployment is asserted here.

See `docs/tc-sim-boardworld/LIVING_WORLD_2_VERIFICATION.md` for authority boundaries,
source references, real-journey methods, compatibility controls and unchanged budgets.

The fresh packed UI life now completes 1377 visible actions through natural day 1501
succession and continued heir play. Independent CUA confirms the actual-home
return/cook/sleep path preserves the contract and local employer. Automatic care
uses the same home, and property payment boundaries now reuse existing review,
consent and budget-floor controls; changed contract terms revoke consent. The
final package gate passes 3/3 at Gold300161, initialTR201145, expansion79763 and
combined379924. All earlier Gold/deep/living/emergent/society browser suites and
native stale/legacy/20-cache-race controls passed the preceding packed checkpoint;
final exact-head CI repeats them unchanged. No release gate or budget is disabled.

## 2026-11-15 — Parallel TC gates preserve the main Git release path

Split the existing TC job into an exact-build preparation job, unchanged unit commands, and three independent browser groups. Every browser group restores the same immutable same-run build and checks its source SHA. The protected `TC job-start / built` name now belongs to an unconditional aggregate that rejects failed, skipped, cancelled or missing dependencies. Baseline fetches, all existing browser/unit command arguments, locale/viewports and uploaded evidence remain; command-hash parity tests bind these checks to released a5ac07a1. Main, Cloudflare settings, game assets, package limits and publication guards are unchanged. Focused gate/guard/scope tests and lint passed; hosted timing and an automatic main production deployment remain the integration acceptance gates.
## 2026-11-15 — Main-preserving parallel release verification candidate

The owner renewed the build-failure correction while explicitly retaining the
existing main-based Cloudflare Git publication configuration. Independent CI
work now runs in parallel without changing production settings or the existing
exact-main wait/three-workflow guard. SHA-bound unit receipts, the frozen 730
original-test inventory, complete Gold/Emergent case catalogs, sealed build
artifacts and unconditional aggregate checks preserve mandatory coverage.
The Social Engine wrapper remains byte-identical on an isolated worker.
Generation harness overhead is reduced while keeping real visible actions and
the full natural succession assertions. Hosted full-journey timing and automatic
production publication remain required; the local partial trace is not treated
as a release pass. See `docs/CI_PARALLEL_VERIFICATION.md`.

## 2026-11-15 — Remove the measured TC browser scheduling bottleneck

The first hosted parallel TC run passed in 11m12, with 610 seconds in the combined interface browser group. Run its unchanged outcome command independently from the navigation/regions commands, yielding four exact-artifact browser groups. All test arguments and evidence names remain bound by the existing command hashes; added routing assertions require each moved command in its intended group. Focused gate and deployment tests pass. No TC runtime or Cloudflare setting changes.

## 2026-11-15 — Preserve nested suite assertions on a standard ARM runner

Hosted candidate da9956c8 passed full Boardworld verification in 9m42 with the original 730-name inventory and an exact 1377-action generation trace, including the natural day1501 estate and unchanged 48 runtime hashes. The unchanged Social Engine wrapper still needed 17m38 on its isolated Ubuntu x64 runner, so the candidate remained draft. Move that one job to GitHub's standard macos-15 ARM runner, retaining Node22, its OS/architecture-specific dependency cache, all existing assertions and the same 60-minute failure ceiling. A parity test freezes the released wrapper hash. No game code, wrapper, platform configuration, release guard or budget changes; hosted timing and automatic exact-main Git publication remain mandatory.

## 2026-11-15 — Remove VM test-global overhead without changing worker assertions

The ARM trial did not remove the nested suite's single-case bottleneck. A real bundled-worker ABBA experiment instead isolated Node VM contextification overhead: an ordinary separate global realm retained the same canonical state, interleaved command and cadence assertions while reducing the short trace from roughly7.1–7.5s to1.0–1.2s. The final harness uses Node22-supported DONT_CONTEXTIFY and the exact existing mock bindings; all six worker assertion bodies, both100000-tick traces and the original full-suite wrapper remain unchanged. The unpublished nested-file partition is discarded and the standard Ubuntu runner retained. No production Social Engine or other game runtime changes, no release guard/window/budget or Cloudflare configuration changes. Full Node22 worker, complete hosted workflows and automatic exact-main publication remain required.

## 2026-11-15 — Boardworld Deep Society 3 integration

Extend the optional Boardworld world with deterministic resident priorities, organization factions and strategic costs, and persistent character decisions using existing financial, family and legal authorities. Preserve four primary areas and TR/EN/PL. Introduce a reader-capability envelope and canonical slot for the new bounded society/story domains, retaining previous slots and native stale-writer protection. Baseline d2c1810d and its previous production publication were independently reconciled before release work. Existing package ceilings, 730-case inventory and all required CI/browser gates remain; new compatibility and gameplay checks are additive. See docs/tc-sim-boardworld/DEEP_SOCIETY_3_VERIFICATION.md for evidence methods and final release status. Native remains paused; audio and unrelated games are unchanged.

## 2026-11-15 — Boardworld gameplay foundation (unreleased work)

Prepare a schematic three-city world map, 31 selectable starting districts, local housing and six changeable ambitions. Existing save authority and paid gameplay actions remain in use. The production-packed browser suite passes all 31 district starts, work, transport, housing and reload; the six ambitions, social actions, languages and desktop/mobile map are exercised. Focused simulation and compatibility tests also pass. This candidate is not released: production package budgets currently fail (Gold 301,367 / 301,836; initial TR 199,547 / 205,874; expansion 97,601 / 96,000; combined 398,968 / 400,000 gzip bytes), and full CI, complete real-browser acceptance and deployment remain outstanding. Audio and unrelated games remain unchanged.

The follow-up territorial settlement refactor preserves the 365-day legacy replay and passes 23 focused tests; it saves 75 gzip bytes. The mandatory package test still fails at the unchanged Expansion ceiling, so no PR, merge or production publication is authorized by this release gate.

## 2026-11-15 — Authorized Gameplay Foundation package budgets

The user explicitly authorized expansion 96,000 → 104,000 and combined 400,000 → 410,000 gzip bytes. Gold 301,836 and initial Turkish 205,874 remain unchanged. Every emitted asset remains counted, with the existing lazy-loading and shared Gold-engine checks intact. The previously rejected validation refactor was not applied. Full CI and production verification remain required.

## 2026-11-15 — Boardworld neighborhood navigation (unreleased work)

Group the existing venues by their recorded neighborhood in the world inspector and attach the existing visit actions to their destinations. Show the current neighborhood and venue while inspecting the map. The nearest public-centre hint uses the authoritative route all the way to the venue, including the access time, fare and availability. No new locations, gameplay actions or save fields are introduced by this interface work. Full integration, browser acceptance, CI and release verification remain outstanding.

The unreleased candidate also connects non-Gold district residents' daily meals to the existing finite vendor stock and cash ledger. Purchases are funded from resident subsistence; shortages and inability to pay affect health. Existing v7 saves keep their stored balances and history on load, then use the new daily settlement. Gold district food behavior is unchanged. A deterministic 2,160-game-day simulation and focused stock, conservation and save tests passed; comprehensive player-journey and release gates remain outstanding.

## 2026-11-15 — Living Life & City Depth 4.0 integration candidate

The unreleased candidate adds kitchen and supplier enterprises using funded local buyer ledgers, stock, staffing and existing business obligations, plus customer-service, logistics and training roles using district employer accounts. A separate capability envelope and slot preserves earlier save bytes and stale-writer isolation. Eight districts organize existing workplaces into named fictional activity areas; venue identities remain unchanged. Existing resident stories gain a debt-support choice, and organization members can fund faction meetings that change roster loyalties. Business guidance and management use deferred expansion UI. Focused tests and a fresh browser supplier journey cover startup, funded inventory, a sale, hiring, repricing and reload. Full A–J acceptance, CI and release verification remain outstanding. Audio and unrelated games remain unchanged.

The candidate also bounds low-stock replenishment by the existing vendor cash and inventory capacity, adjusts kitchen overhead, and applies existing legal employment restrictions to the added specialist roles. Twelve 90-day simulation strategies and persisted deterministic replay were exercised; these simulations do not replace player acceptance. CI gains an additive native-browser writer-isolation check against Foundation commit 51552c6197cafe744c5084925f13541a1a0aacf2. The candidate remains unreleased pending complete acceptance, required CI and production verification.

A fresh browser professional journey completed a teaching qualification, entered the local training role, worked six shifts with wages rising from 598 to 623 TL, and reloaded. A separate natural 1,228-action browser journey reached succession on day 1,501. A long-run affordability finding now disables the local meal action when its actual total price exceeds available funds, with localized explanations. These checks do not establish the remaining A–J acceptance or release readiness.

A fresh freeform browser character earned wages, changed ambitions twice and reloaded with the employment contract and economy intact. A two-year supplier simulation reached day 731 and replayed from day 366; its scripted strategy left a paused, underfunded business even while personal wages accumulated, so it does not establish automatic recovery or broad long-term balance.

Business ambition guidance now continues when a firm is paused: it points to funding, settlement or loan repayment when required and otherwise to reopening, using existing ledgers and actions. The 90-day and two-year strategies remain observations, not a claim of universal profitability or recovery.

The natural social-climber browser journey now verifies that helping a resident increases the relationship, then a later trust-based referral increases knowledge and survives reload; TR/EN/PL mobile presentation remains exercised. In two independent 731-day strategies the firms ultimately paused after prolonged periods without sales; both persisted replays matched, but those outcomes leave broader economic balance and recovery acceptance open.

Sector delivery feedback distinguishes missing stock from insufficient operating capital and remains localized. A separate two-year customer-service strategy accumulated substantial wages while a trained professional encountered repeated employer closures; these are contrasting strategy observations, not a declaration that all career and regional economies are balanced.

Seven separate 731-day simulated strategies covered kitchen, supplier, employee, professional, social, organization and property/mixed play, with exact replay from day 366. Their differing outcomes include long business inactivity, substantial worker savings and a professional with repeated employer closures; they are evidence to evaluate, not a universal balance guarantee. In the natural 1,228-action browser life, all organizations recorded independent sales and offscreen incidents while the player took no organization action, alongside the existing family/succession checks.

Professional ambition guidance continues from the first skills milestone to the existing course, lessons, job application and paid shift as applicable. It creates no saved progress field and does not restrict changing ambitions.

Local specialist shifts now use the same regional work calendar as their employer and contribute up to two funded units through the existing firm stock and input-cost ledger. İstanbul's existing daily schedule is preserved. The change adds no save fields; weekend rejection, funded production, bounded stock, frozen saves, replay and locales have focused coverage. In two 731-day counterfactuals with unchanged strategies, service shifts fell from 730 to 522 and professional employer closures from eight to two. The seven earlier baseline strategies and these two comparisons remain simulation evidence, not proof of universal balance.

After the employer-calendar change, the natural Chromium city journey again visited all 31 districts, earned the quoted housing and course budget through paid shifts, paid for eight regional meals, signed a real İzmir lease and registered for a course. TR/EN/PL mobile, keyboard, contract panels and reload checks passed. Earlier failed reruns exposed the test's insufficient weekend wait, missing non-Gold meals, map focus and underfunded course plan; no state or money was injected. Hosted CI and production verification remain outstanding.

Equivalent stock and story settlement paths were shared to recover 97 gzip bytes without changing budgets. Frozen baseline comparisons covered five strategies and 105 action, view and export comparisons, including local/cooperative suppliers and story support. The candidate remains unreleased.

The first five paid specialist shifts can strengthen one already-known, same-generation coworker who was physically at the same employer and workplace; the existing bounded contact score and story referral provide the persistent consequence. The outcome is announced in TR/EN/PL. Controlled fixtures cover presence, unknown residents, both generations, non-repetition, unpaid shifts, reload, replay and an unlocked referral; this is not yet an authentic player journey. Final package headroom is narrow and hosted CI remains mandatory.

A fresh Ümraniye player also completed the coworker chain through 71 visible browser actions: meeting and listening to the resident, joining the same firm, five paid logistics shifts, a relationship increase from 8 to 10, reload, the unlocked work-advice action and a second exact reload. No game time, state or money was injected. This is separate from the controlled boundary fixtures.

An additional finance-role experiment was kept outside this candidate: the safest measured prototype requires a new capability-isolated slot for older Depth writers and exceeds the approved expansion ceiling (104,055 / 104,000 gzip bytes). Its native older-Depth writer isolation has not been verified. The experiment is preserved as a local patch, not released or merged. The integrated candidate's measured expansion remains 103,965 / 104,000; full hosted CI, remaining gameplay scope and production publication are still outstanding.

The unreleased continuation groups existing, actionable workplaces into fictional activity neighborhoods in Kartal and Etimesgut, retaining venue IDs and the other 31-district geography. A fresh Kartal browser character visited the workplace, applied and completed a paid shift. Disabled action cards use tighter spacing while preserving their reasons and preview controls. Build-time literal-layout alternatives are measured without changing strings, deferred loading, public exports or package limits; the focused source/packed and geography tests passed. Complete acceptance, hosted CI and release remain outstanding.

In the World view, a local job action already presented by the life-path guide is no longer repeated in the nearby action grid; the original action, disabled reason and forecast remain available. A fresh Kartal browser journey verified one apply/shift control and visible disabled reasons after the paid shift. Hosted CI and release verification remain outstanding.

The Boardworld candidate now prepares expansion validation before a cold v7 write and selects the authoritative slot under the existing Web Lock and IndexedDB transaction. The business and institution catalogues safely handle callers without family or place data. Forty focused tests passed. Both career variants passed native Chromium cold promotion, older Depth writer isolation, portable import and backup recovery against the built candidate. Hosted CI and release verification remain outstanding.

## 2026-11-29 — SOCIAL ENGINE rebuild, stage 1 "living street" (new uncatalogued build)

A ground-up rebuild of SOCIAL ENGINE now ships beside the live game at `/games/social-engine-next/` (not in the catalogue, `noindex`). The live `/oyna/social-engine` game, its saves and every other game are untouched. The rebuild is a Kadıköy-inspired İskele Meydanı slice of DARAMCIK: pier and ferry timetable, quay, Çarşı Sokağı, tea garden, four walk-in venues, 30 authored adult residents, street cats. All art is drawn in code (Canvas 2D); the build contains no image, audio or font files. Audio stays off. Saves use a new `localStorage` namespace and deliberately do not read old SOCIAL ENGINE saves. Native parity: none required yet; nothing here replaces shared content. Design, society, technical and acceptance notes live in `docs/social-engine-next/`.

## 2026-11-29 — SOCIAL ENGINE rebuild: first livelihood loop (still uncatalogued)

The rebuild at `/games/social-engine-next/` gains its first way to make a living. A tradesman at work can be asked for an errand: he hands over a parcel, names the recipient and the pay, and the player has two game hours to deliver it (at most five a day). Free angling spots on the quay let the player fish; a full bucket of eight sells at the fishmonger's stall. A neighbour drinking tea can be treated once a day. Weekly rent of ₺900 falls due every Sunday at 20:00 and is paid in person to the landlady; unpaid rent costs goodwill but never the flat. Friends among the tradesmen give ten per cent off. The journal lists the new goals, the purse and the rent date; the HUD shows the active errand, the bucket and rent due. Save format is version 2; version 1 saves load and start the new fields from a clean slate. No change to the live `/oyna/social-engine` game, the catalogue or any other game. Audio remains off.

## 2026-11-29 — SOCIAL ENGINE rebuild: Türkiye 2017 calendar, lira and role-playing values (still uncatalogued)

The rebuild at `/games/social-engine-next/` now starts on Tuesday 18 April 2017 and follows the real calendar. Every price, wage and rent is in 2017 lira and kuruş (tea ₺1,50, simit ₺1,25, monthly rent ₺1.100 due on the 1st). The player has seven role-playing values (standing, renown, sociability, bureaucratic pull, morale, health, strength) that move with play and feed back into pay, friendships and stamina, shown in a new Karakter tab. A new life can choose a background, a faith and an age or leave any of them to chance. Save format is version 3; saves from versions 1 and 2 are refused with a clear message because their economy cannot be converted. No change to the live `/oyna/social-engine` game, the catalogue or any other game. Audio remains off.

## 2026-11-29 — SOCIAL ENGINE rebuild: bank, loans, enforcement and markets (still uncatalogued)

The rebuild at `/games/social-engine-next/` gains a money world set in 2017 Türkiye. A cash machine on the quay works at any hour; Sahaf Pasajı now holds a jeweller and exchange office on the ground floor and a bank branch upstairs (weekdays 09:00–17:00). The bank offers a current account, a 32-day time deposit or a participation account, a consumer loan with monthly instalments, fictional shares and a one-year government bond. Markets open at their April 2017 levels and then move by chance once every trading day. Three missed instalments lead to enforcement: accounts are swept each morning, after fourteen days household goods are seized and a quarter of every wage is withheld until the debt is cleared. Save format is version 4; version 3 saves load with an empty account. No change to the live `/oyna/social-engine` game, the catalogue or any other game. Audio remains off.

## 2026-11-29 — SOCIAL ENGINE rebuild: night life and adult content (still uncatalogued)

At the owner's request the rebuild at `/games/social-engine-next/` becomes an adult role-playing game in which the player may live well or badly. Sahaf Pasajı gains an off-licence (no alcohol sales after 22:00), a tote with six fictional races a day and a gun shop that handles licence paperwork. An unmarked door in Keten Sokak opens from 21:00 to 04:00: a back room with roulette, blackjack and five-card draw poker at their real odds; a dealer who is not there every night; a counter for a flick knife or an unlicensed pistol; and three addresses for a paid night, priced by venue. Drink and drugs have effects, come-downs, dependence, withdrawal and overdose; an overdose can end the life and the game. A night patrol may search a player carrying contraband; arrest means confiscation, a record and days in a cell. All characters are adults and nothing sexual is depicted. Save format is version 5; versions 3 and 4 load. No change to the live `/oyna/social-engine` game, the catalogue or any other game. Audio remains off.

## 2026-11-29 — SOCIAL ENGINE rebuild: a more grown-up look (still uncatalogued)

The rebuild's people are redrawn at adult proportions (long legs with knees, longer arms, a head a fifth of the height) and stand a little taller in the street. Building sprites are weathered once when they are painted (soot rising from the pavement, sun-bleached tops, plaster grain, rain streaks). A colour grade and a film grain lie over the scene as two CSS layers, the grain generated in the page so that no image file is shipped. A block that hides the player out of doors, as in the back alley, now turns to glass the way it already did around interiors. No change to the live `/oyna/social-engine` game, the catalogue or any other game.

## 2026-11-29 — SOCIAL ENGINE rebuild: homes, faith, marriage and business (still uncatalogued)

The rebuild at `/games/social-engine-next/` gains the long arcs of a life. An estate agent offers four rentals and six properties for sale, with a ten-year home loan, tenants, resale and foreclosure. Faith is practised at a mosque, cemevi, church or synagogue according to the faith chosen, raises a new inner-strength value and can be changed once. Unattached neighbours can be courted; a ring, a proposal and one of three weddings follow; a marriage has a harmony that daily life raises or wears down, children that arrive in their own time, and a divorce that shares what was gained, awards damages for fault and sets monthly maintenance. An accountant sets up one of five businesses whose takings follow the owner's standing and which can go bankrupt. Save format is version 6; versions 3 to 5 load. No change to the live `/oyna/social-engine` game, the catalogue or any other game. Audio remains off.

## 2026-11-30 — SOCIAL ENGINE rebuild: a lit 3D view (still uncatalogued)

The rebuild at `/games/social-engine-next/` gains a second renderer written directly on WebGL2, with no new dependency. The district is built as real geometry from the same painters the 2D view uses (façades and paving become textures, roofs and awnings become meshes) and is lit: a sun that crosses the sky and casts soft shadows, street lamps and lit windows after dark, ambient occlusion, a shaded sea with foam, haze, bloom and a filmic grade. People, trees, the ferry, lamps and street furniture are modelled by hand; façades carry sills, balconies, air conditioners and roof clutter. The camera and the input mapping are the 2D view's, so play is unchanged. The 3D view is used wherever the browser has hardware WebGL2; on software graphics, or with `?r=2d`, the painted 2D view is used as before (`?r=3d` forces 3D). The browser bot now also starts the 3D view, checks that a real picture is drawn and that no error is logged. Not verified: frame rate on real graphics hardware (the build machine only has software rendering), Firefox and Safari.

## 2026-11-30 — SOCIAL ENGINE rebuild: 3D polish (still uncatalogued)

Small follow-ups to the 3D view of the rebuild at `/games/social-engine-next/`: tree crowns are shaded from deep green underneath to sunlit leaves on top, gulls have a body, a beak and two-part wings, and the technical spec describes the two renderers and how the game chooses between them. No change to play, saves or the simulation.

## 2026-11-30 — SOCIAL ENGINE: the rebuild replaces the old game

At the owner's instruction the old SOCIAL ENGINE is removed and the rebuild takes its name and address. `/oyna/social-engine` now frames the rebuilt game at `/games/social-engine/`; the working path `/games/social-engine-next/` no longer exists. Removed with the old game: its source (`src/games/social-engine`), its bundle and art, its scripts, its four unit wrappers, its quality workflow and its documents. The rebuilt game's source, scripts, documents and workflow moved onto those names; `scripts/social-engine-core.test.mjs` is now the wrapper for the rebuilt game's suites and stays the isolated unit job. Site acceptance (`sitewide-responsive.mjs`, `master-production-browser.mjs` and its contract) drives the rebuilt game through the same entry labels and reads its real save (`tariklab.social-engine.1` in local storage) in place of the old IndexedDB revision. Saves of the old game cannot be opened by the new one; lives saved under the working name are adopted on first start. The portal card and page are unchanged.

## 2026-11-30 — SOCIAL ENGINE: homes on the map, kerbs

Moving house is now real on the map: Fener Apartmanı (the sea-view 2+1) and Poyraz Apartmanı (the garden 3+1) have interiors like Martı Apartmanı, the player's key follows the home they rent or own, other flats stay locked with a message, and sleeping happens in the bed of the current home. In the 3D view the carriageway of Çarşı Sokağı sits a kerb below the pavements, with kerbstones, and feet follow the drop. A simulation test covers moving, the lock and the bed.

## 2026-11-30 — SOCIAL ENGINE: crime and justice

A crime and justice system (`sim/crime.ts`, key F in the game): pickpocketing, lifting from a stall, assault, armed robbery, a protection racket with weekly collections, dealing, and breaking into a closed shop at night with a crowbar. Witnesses and complaints raise a 0–100 heat that cools on quiet days; a wanted player with an open file is picked up on the street or at home. An arrest seizes illegal goods, holds the player overnight or on remand, and sets a hearing; the court decides each charge on its proof, the lawyer and the player's influence, and the outcome is acquittal, a fine with probation, or up to 45 played days inside. A lawyer's office in the arcade offers legal aid, a paid lawyer, a bribe that can backfire, and surrender. Saves move to version 7; older saves open with a clean file and keep their record. Ten new simulation tests and a browser check cover it.

## 2026-11-30 — SOCIAL ENGINE: Değirmenaltı, a second neighbourhood

The map grows east from 48 to 84 tiles. The old east shore becomes a canal crossed by a road bridge and a footbridge; on the far bank is Değirmenaltı: a street with a pavyon, a coffee house, a barber and a hardware shop, two apartment blocks, the police station on its own square, a park, and a mosque with a dome and a minaret. Night life, worship and the police desk are entered at their doors there. Four residents join the cast (34): two police officers who patrol both banks in shifts, a barber and a singer. Both renderers, the minimap, the sea shading (now a distance field built from the map) and the backdrop follow the new coastline. Saves move to version 8; older saves gain the four residents. Five new simulation tests cover the canal and bridges, reachability, the counters, the police beat and the save migration.

## 2026-11-30 — SOCIAL ENGINE: quality pass

Street lamps cast a soft halo and shop windows spill light on the pavement at night; lit windows show a room (lamp glow, curtains, glazing bars, goods on display) instead of a flat bright panel. Plaster on façades is weathered (mottling, rain streaks, dirt near the ground). Rooms have wall thickness, a dado rail, skirting, floor joints, a pendant lamp and a bookshelf beside the window. People have slightly larger heads and light shoe soles so they read better from a distance. The HUD no longer overlaps: clock and goal cards share one column, Sağlık and Moral bars join Tokluk and Enerji, and the minimap is larger. No sound was added: the product rule guarded by `scripts/silence.test.mjs` stands.

## 2026-11-30 — SOCIAL ENGINE: quality pass 2

The ground is laid, not painted flat: flagstones on the square and quay, small setts on roads and alleys, planks with gaps on the pier, mown grass in the park (all procedural in the ground shader, anti-aliased by distance). Tree crowns are ragged faceted masses instead of heaps of smooth balls, with smoother leaf dappling. People standing about read a phone, put hands on hips or fold their arms, and the body turns slightly with each step.

## 2026-11-30 — SOCIAL ENGINE: quality pass 3

Midday light is warmer and stronger (sun, sky and ground bounce retuned). Iron manhole covers sit in the setts. At night the quay lamps are reflected in the water as broken streaks along the swell.

## 2026-11-30 — SOCIAL ENGINE: quality pass 4

People are redrawn with stylised proportions: larger heads and hands, stockier bodies, shorter legs, rounded shoulders, cuffs, proper shoes, an open jacket with buttons. Small life is added: leaves fall from the trees and lie where they land, butterflies fly over the grass by day, moths circle the lamps at night. Sun shadows use nine rotated taps for a soft edge. Pot plants are faceted like the tree crowns.

## 2026-11-30 — SOCIAL ENGINE: quality pass 5

Each venue is furnished for what it is, without touching the walkable map: a high rail of stock along the back wall (copper pans in the lokanta, glasses and tins in the tea house, tins in the grocer), a chalk menu board, grocer's wall shelves, coat hooks and a wall clock at home, a doormat inside every door, bread, a carafe and glasses on the lokanta tables, plates, a pot and a tray of glasses on its pass, flowers or an open book on the table at home. The 2D figure (creator preview, portraits, the 2D fallback view) takes the same stylised build as the 3D people.

## 2026-11-30 — SOCIAL ENGINE: quality pass 6 (reflections)

The 3D view gains a mirrored scene pass (half resolution, skipped in lite mode and when the adaptive quality has dropped): the sea reflects the quay, boats, kiosk, lamps and lit windows, broken by the swell, and in rain the wet paving mirrors the street, clearly in the puddles. The mirror is taken about the ground plane; the lower sea level is a constant screen shift in this orthographic projection. Window glass holds the sky by day and flashes when the sun finds it. People ease into a turn and into a stride instead of snapping.

## 2026-11-30 — SOCIAL ENGINE: quality pass 7

The statue on the square is a working fountain: a filled basin, four arcs of water from bronze spouts, rings where they land. The ferry leaves a wake of foam astern and a curl off the hull while it moves. Where nothing stands in the water's mirror there is sky with the same drifting clouds whose shadows cross the square. `?qa=1&fx=1` keeps the full effects on in the test harness so the reflection path can be photographed.

## 2026-11-30 — SOCIAL ENGINE: quality pass 8

A fishing boat works its way along the strait beyond the ferry berth, with a wake and its own reflection. The old tram line runs down Çarşı Sokağı and Değirmen Caddesi as two steel rails let into the setts. Moonlight glitters on the water at night. Panels, prompts and toasts ease in, buttons respond to hover and press, and status bars glide; all of it is switched off under `prefers-reduced-motion`. Release note: the production workflow needs every push workflow on the commit finished, not only `ci`; dispatching earlier fails its guard.

## 2026-11-30 — SOCIAL ENGINE: quality pass 9

A red-and-cream tram runs the length of Çarşı Sokağı and Değirmen Caddesi and back, calls at five stops, crosses the canal bridge, lights its saloon and headlamp after dusk, and waits for anyone standing on the line. It is drawn by the 3D view only and does not touch the simulation. The rails now also cross the canal quays. Rain spreads rings on the wet paving. Everyone and the tram have a soft contact shadow, stronger at night and under cloud, so nothing floats when the sun is down.

## 2026-11-30 — SOCIAL ENGINE: quality pass 10

The camera behaves: it leans in on a conversation and frames both speakers, comes a little closer indoors, and looks slightly ahead of a walking player; all eased. The flag over the police station flies, rippling from hoist to fly and harder in rain. A low, drifting ground mist lies over the water and the streets at first light and in rain.

## 2026-11-30 — SOCIAL ENGINE: quality pass 11

The streets stay wet, and go on mirroring, for the best part of an hour after rain stops; rain rings only fall while it rains. A storm now and then lights the whole district with sheet lightning (a single eased flash, never under `prefers-reduced-motion`). Façade textures of the playable buildings are drawn at one and a half times the resolution.

## 2026-11-30 — SOCIAL ENGINE: quality pass 12

It is April on the Bosphorus: about one tree in four is a Judas tree (erguvan) in full pink flower, shedding petals instead of leaves. Daisies and clover grow in drifts in the park grass. The fountain basin is still, clear water (no surf, no misplaced mirror).

## 2026-11-30 — SOCIAL ENGINE: the tram can be ridden, painted portraits, the four seasons

The tram is part of the game: five stops (Martı, İskele Meydanı, Kanal, Değirmenaltı, Cami — the last in front of the mosque, where the player is not hidden by the tall blocks further east) are services on the north pavement; a ticket costs ₺2,30, there is no service from midnight to six, and a ride sets the player down at the chosen stop (`sim/tram.ts`, covered by `tests/district.test.ts`). The 3D view brings the car to the stop where a passenger steps off. The conversation portrait is a painted head and shoulders (modelled face, eyes with a light in them, hair, caps, headscarf, beard, glasses, uniform, apron) instead of an enlarged street figure; `__se.portraits()` lays the whole cast out on one sheet. The 3D view follows the calendar (`seasonOf`): Judas trees flower from late March to early June, leaves turn gold and rust through October and fall, branches are nearly bare with a few brown leaves in winter, snow lies on grass, paving, roofs, awnings and ledges from late December to late February, and winter rain falls as snow. `__se.season(month, day)` shows any day of the year for photographs.

## 2026-12-01 — SOCIAL ENGINE: a tram journey that takes its time, winter in the rules, photograph mode

A tram ride is now a journey: the fare is paid on boarding, the player is aboard (`held: "tramvay"`, `ride`) for two minutes plus the run, the clock runs at twice speed, the camera travels with the car, and the player steps off at the far stop (`tramMinutes`, `rideX`, `tramArrive`). The season calendar moved to `core/season.ts` so the rules can use it: in deep winter the player chills outdoors (`cold`), faster in snow, losing energy and then mood and health, and warms quickly under any roof; the HUD says so and the feed announces snow instead of rain. Photograph mode (pause menu) freezes the game, hides the HUD, and lets the player choose the hour, the weather and the season, move and zoom freely, and save the frame as a PNG; it shows a view of the world and changes nothing in it. Both are covered by `tests/district.test.ts` and by new steps in `scripts/social-engine/bot.mjs`.

## 2026-12-01 — SOCIAL ENGINE: faster checks, a leaner build, a tram goal

The twenty consecutive runs of the unit suite now run as four shards of five on separate runners; `simulation` keeps its name and passes only when the static checks and all four shards passed (it fails, never skips, otherwise), so the same twenty runs gate a merge in about a third of the wall time. The build minifies the stylesheet and strips comments and indentation from the GLSL kept as text in the script (line breaks stay); the whole game is about 0.4 MB on disk and 0.15 MB compressed, with no image, sound or font files. A new advisory for cross-spawn had made `npm audit --audit-level=high` fail on every branch; `npm audit fix` (lockfile only) cleared it. The journal gains a goal for the first tram ride, and the minimap shows the line and its stops.

## 2026-12-01 — SOCIAL ENGINE: a picture setting

The pause menu has a "Görüntü" button that goes round Otomatik, Yüksek, Hafif and 2B, applies the choice at once and remembers it (`tariklab.social-engine.gfx`). Yüksek and Hafif ask for the 3D view even where the automatic choice would not; Hafif is the engine's lite mode (no mirror pass, lower cost). To make the switch possible mid-game the 2D view no longer opens its canvas without alpha, since that canvas becomes the 3D view's transparent overlay. Covered by a new step in the browser bot.

## 2026-12-01 — SOCIAL ENGINE: the winter street, a self-adjusting picture, people out of the photograph

In deep winter the neighbours change their habits: nobody sits on a bench or at the terrace tables or stands about at a meeting point, the tea house is the favourite, home is likelier, and everyone walks a little faster (`planLeisure`, `npcTick`; covered by a new test that compares an April afternoon with a January one). Left on Otomatik, the game moves itself to Hafif, once, with a notice, when frames have stayed slow for about nine seconds after the engine's own resolution scaling. Photograph mode has an "İnsanlar" switch that takes the neighbours, the cats and the player out of the frame. The shared `unit` shards in `ci.yml` were left as they are: their names are pinned by `scripts/ci-optimization.test.mjs` and may be required checks, and that cannot be verified from here.

## 2026-12-01 — SOCIAL ENGINE: dressed for winter

In deep winter everyone out of doors wears an overcoat and a scarf and their breath shows; indoors they are as before. Bare winter crowns throw a thin, broken shadow instead of the shadow of a tree in leaf (the shadow pass discards the same fragments as the colour pass).

## 2026-12-01 — SOCIAL ENGINE: the tram in the 2D view, and a handoff note

The 2D view now draws the tram too: at the player's place on the line during a ride, otherwise shuttling end to end (`shuttleX`, a pure function of time; rules untouched). `docs/social-engine/HANDOFF.md` records the owner's rules, the code map, the work loop, the debug hooks, what was never verified, and the backlog. `scripts/social-engine/ship.sh` is the merge-and-release helper. The unreleased sound system is kept as text under `docs/social-engine/parked/`; it is not built or shipped, and sound stays off until the owner says otherwise.

## 2026-12-01 — TC SIM: the city map fits the screen

The city map (Şehir Haritası) is now sized from the viewport: on a laptop the whole picture, with the city tabs, fits below the header instead of running off the bottom, and it is shown close to the artwork's own 1536 px width, so it stays sharp on high-density screens. District labels are slimmer pills; each button keeps its full 44 px touch target, but the visible pill is drawn by `::before` and is smaller, so the labels cover less of the art (most visibly on phones). The selected district is a solid gold pill. The sticky top bar is now fully opaque, so scrolled text no longer shows through it. CSS only (`region-map.css`, one line in `ui-shell.css`); no gameplay, data, save or artwork changes. Cache keys bumped (`region-map.css?v=11`, `ui-shell.css?v=2`); the reviewed fingerprint for `ui-shell.css` is updated. `scripts/tc-sim-2-regions-browser.mjs` passes (3 languages × 5 widths, every region clicked, 23 moves).

## 2026-12-01 — Apartman: residents can talk (AI line with a written fallback)

Each resident card in Apartman has a "Konuş" button. It asks the new `POST /api/ai/line` route for one short spoken line built from the resident's own facts (trust, dues, personality, interest, last remembered decision, the issue on the desk, building condition, week). The route uses `ANTHROPIC_API_KEY` (Claude Haiku) or else `XAI_API_KEY` (Grok); `AI_MODEL`, `AI_DISABLED=1` and `AI_DAILY_LIMIT` tune it. Without a key, on a timeout, a rate limit or any provider error, the game shows a written line chosen from the same facts, so the button always answers. One line per resident per week, kept only in page memory: nothing is written into the save, and game rules are unchanged. Native: not applicable until native work restarts; the fallback lines live in `public/games/apartman/ai-talk.js`.

## 2026-12-01 — APARTMAN: a 3D estate map

The courtyard sketch on the night desk is replaced by a live 3D model of the estate (`public/games/apartman/map3d.js`, three.js). It is built from the save: 2, 4 or 10 eight-storey blocks (8 × 2 flats = the game's 16 units per block) in two rows facing a courtyard, a service strip (boiler house and chimney, transformer, water tank) and the car park with a guarded entrance. Each of the eight building systems shows its condition on the model — a tarp on a failing roof, a lift stuck between floors with a blinking alarm, a growing puddle by the tank, sparks and flickering lamps for worn electrics, dark thin smoke for failing heating, litter by the containers, potholes and faded lines in the car park, an open barrier and dark booth for security — plus a coloured condition ring and label. Open issues float as pins over the part they concern (or the involved resident's window, or the courtyard); a pin, a system or a resident's window can be clicked to put the issue on the desk (`focus:` action), and the camera moves to the selected issue. Blok A's windows are the named residents' flats, coloured by trust, with a tooltip. Camera: drag/rotate, right-drag or two fingers to pan, wheel/pinch zoom, keyboard, isometric/top/court presets that frame the estate to the viewport, and an expanded full-window view. Settings (saved in `tariklab.apartman.map`): 3D or 2D plan, quality Otomatik/Düşük/Orta/Yüksek (pixel ratio, antialiasing, shadow map; Otomatik starts from the device and steps down once frames stay slow), shadows, animation, 30/60 fps cap, labels and rings, resident windows, follow-the-issue, slow rotation, night/day. It renders only when something changes or an animation is on and sleeps off-screen, in hidden tabs and in plan mode; windows, balconies, trees, cars, benches, lamps and litter are instanced (≈60 draw calls for 2 blocks, ≈170 for 10). Without WebGL, or if the module fails to load, the game's 2D plan is shown. three.js 0.187.0 (MIT) is vendored as a reproducible tree-shaken subset (`scripts/three-vendor-build.mjs`, 552 KB / 138 KB gzip), checked byte-for-byte and against the map's imports by `scripts/three-vendor.test.mjs`; notices and credits list it (56 packages). Pure layout/anchor/settings rules are covered by `scripts/apartman-map3d.test.mjs`; the scene was checked in headless Chrome at 1440×900 and 390×844 for 2, 4 and 10 blocks, night and day, with pin, object and window clicks, settings, plan mode, language switch and week advance, with no console errors. Gameplay and saves are unchanged. A new high advisory for `ws` (GHSA-37g9-w4hg-h9qr, reached through wrangler → miniflare, which pins ws 8.21.0) made `npm audit --audit-level=high` fail on every branch; `ws` is overridden to the patched 8.23.1 (same major, lockfile + `overrides` only).

## 2026-12-02 — APARTMAN: the 3D estate map gets a real art pass

The first 3D map read as coloured boxes. Same data and interactions, new look (`map3d.js` only): procedural canvas textures drawn at load (rendered walls with slab lines and rain streaks, terracotta roof tiles, paving, brick path, lawn with mowing stripes, asphalt, brickwork — no image downloads); blocks now have tiled hip roofs with chimneys and solar water heaters, an accent-coloured stair core with lit landing windows, an entrance with canopy and steps, framed windows with sills and drawn curtains, balconies with coloured fronts in each block's own paint, air conditioners, satellite dishes and washing lines, a glazed lift shaft with a machine room, hedges, and a soft contact shadow on the ground. The courtyard gains an ornamental pool, a kamelya, a proper playground, benches with backs, three-part tree crowns and cypresses along the wall; the service strip has a brick boiler house, a fenced transformer and a water tower; cars have cabins, roofs and wheels; the estate is walled, with a gate arch carrying its name, a striped barrier and a street outside. Around it the city is drawn as quiet massing blocks on a street grid, so the estate no longer floats in a void. Light: ACES filmic tone mapping, a sky gradient, haze, a raking sun/moon so shadows fall across the court and car park, stars and moon, lamp light pools, a warm glow around lit windows, a 30° lens. Residents' flats are marked by a trust-coloured balcony rail (with an unseen full-flat pick target) instead of filled windows. A few neighbours stroll the path and the guard stands at the gate when animation is on. Fixed: labels switched off in settings stayed on screen (`[hidden]` was overridden by `display`). Cost: about 210 draw calls for 2 blocks and 230 for 10 (repeated geometry is instanced); quality tiers, render-on-demand and the 2D fallback are unchanged. The vendored three.js subset is rebuilt for two more constants; its test still pins exports and bytes.

## 2026-12-02 — APARTMAN: the building is now Daramcık Apartmanı

The building's name changes from Yunus Apartmanı to Daramcık Apartmanı in the help text (TR/EN), the identity chain line, the Polish dictionary and the 3D map's gate sign.

## 2026-12-01 — TC SIM and TC SIM Boardworld: the Daramcık pack (Social Engine's neighbourhood, night and crime layer)

Social Engine's neighbourhood, night-life and crime systems now live in one engine-agnostic module, `src/games/daramcik-pack/daramcik-pack.mjs`, with byte-identical copies in each game (`public/games/tc-sim/js/daramcik-pack.js`, `public/games/tc-sim-boardworld/daramcik-pack.mjs`) kept in step by `scripts/daramcik-pack-sync.mjs`. Rules, odds and copy are carried over from `src/games/social-engine/sim/*.ts`: the off-licence (beer, wine, rakı, cigarettes), the dealer (cannabis, amphetamine, cocaine, heroin) with dependence, withdrawal, comedowns and overdose; the under-the-counter weapons, the gun shop and the possession-licence procedure; the pharmacy (treatment, flu medicine, condoms); the three night addresses with raids, robbery and illness; single-zero roulette, blackjack, five-card draw and the tote; pickpocketing, stall theft, assault, armed robbery, protection rackets and collection, dealing and night burglary, with heat, arrest, remand, hearing, legal aid or a paid lawyer, a bribe to close the file, surrender, record certificates and verdicts; winter coal, cold nights and flu; the Tuesday market, groceries and cooking, a morning's market work; the hammam, the headman's aid, the five-a-side pitch; houses of worship and a one-time change of faith; the governorate and chambers (membership or an envelope); the street cats; the tram (ticket, pass, fare dodging); the market stalls (tea, salep, toasties, simit, bakery, lokanta, fish sandwich, Tuesday gözleme), fishing on the quay and selling the catch to Kaptan Sami, shopkeepers' errands and winter snow-clearing, and talking with the 43 Daramcık residents (introductions, their life stories, news, remarks on the player's state, buying them a tea), with residents, goods and lines generated from Social Engine's own `world/people.ts` and `world/lines.ts` by `scripts/daramcik-lines-build.mjs`; and, in Boardworld only, the jeweller/FX desk, five fictional shares and government bonds. Content is adult-only where Social Engine had it so (18+ gates) and nights are told off-screen as in the original.

Boardworld: a new "Mahalle & Gece" tab under Life. The pack runs on the Boardworld clock and wallet, is stored as `s.daramcik` (validated, lossless through the existing save codec) and opens only on first use, so untouched lives keep Gold behaviour and RNG. Held time (hospital, cells, remand, prison) disables everything but waiting and event cards. A fatal overdose ends the life through the family succession flow (`familyPlayerDeath`). 964 TR/EN/PL catalogue rows are appended after a `// daramcik-pack` marker by `scripts/daramcik-locale-apply.mjs`.

TC SIM: a "Mahalle & Gece" shelf in the Market screen (no pinned file touched: `app.js`, `index.html`, new `daramcik-tc.js`, `daramcik.css`). The pack runs without hours; going out costs one weekly time unit, the week's hours are counted, and the rest of the week is processed after "Haftayı değerlendir". Long sentences become TC SIM detention weeks via the risk layer. TC SIM's life model never ends a life before old age, so a fatal overdose there is intensive care and weeks of recovery. Text is localized with the same TR/EN/PL table.

Residents' spoken lines stay in Turkish in English and Polish, as Social Engine has them; every label, description, reason and system message is translated. Tests: `scripts/daramcik-pack.test.mjs`, `scripts/boardworld-daramcik.test.mjs`, `scripts/tc-sim-daramcik.test.mjs`.

Follow-up the same day, after merging main: the pack picks up Social Engine's newest neighbourhood content — İlyas's roasted chestnuts (simit cart, cold months only) and his new winter line come in through the regenerated `daramcik-lines.mjs`, and a game at the Selvili pitch now brings the seven pitch regulars who are off work, each warming to the player (+3, as in `selvili.ts`). The owner approved re-pinning the TC SIM guards for the pack: `legacy-games-b` protectedFiles (tc-sim `index.html`, `js/app.js`) and the management-desk frozen baseline (74 → 79 files); with the five `daramcik-*.js` files left out the old digest still matches, so no existing engine changed.

## 2026-12-02 — Son Köy Manager: villagers speak ("Dinle", AI line with a written fallback)

Each villager card on the People screen gets a "Dinle" (Listen) button next to the existing talk action. It asks `POST /api/ai/line` (now also accepting `game: "son-koy"`) for one short line built from the villager's goal, voice, red line, family, trust, loyalty, whether they have already left (then they speak by phone from the city), their last remembered decision, the village stage, month, population loss and cash/debt. Without a key or on any failure, the villager says one of their own written lines from `data.js`. Flavour only: the existing talk action, capacity, trust and saves are unchanged; one line per villager per month, kept in page memory. The request/fallback client is now shared in `public/games/shared/ai-line.js`. Native: not applicable.

## 2026-12-02 — Racon Manager: crew members speak ("Dinle", AI line with a written fallback)

On the crew screen, the selected man's file gets a "Dinle" (Listen) card. It asks `POST /api/ai/line` (now also accepting `game: "racon"`) for one short line from his role, gönül, fatigue, form, status (ready, worn out, wounded at home, in prison across the visitors' table, on leave by phone, away on military service), sulking, neighbourhood tie, his last gönül reasons and the crew's fear/respect. Dead men get no button. Without a key or on any failure he says a written line for his status and mood. `index.html` gains one guarded hook after `decorateActions()` in `render()` and loads `ai-voice.js` as a module; the hook only hands over a read-only context. Flavour only: no new action, no money, gönül or save changes; one line per man per week, in page memory. Native: not applicable.

## 2026-12-02 — Çete Savaşları: rivals talk back ("Laf at", AI line with a written fallback)

Each living rival's card on the Street tab gets a "Laf at" (Talk) button. It asks `POST /api/ai/line` (now also accepting `game: "cete"`) for one short line from the rival's name, title, district, rank against the player, whether he has more cash than the player (never the amounts), how hurt he is, whether he is out for revenge, has a bounty on him or is in the clinic. Street swagger and veiled warnings are allowed; explicit threats, graphic violence and real-world crime instructions are not. Without a key or on any failure the rival says a written TR/EN line for his state. Flavour only: no store, money, health or save changes; one line per rival per game day, in page memory (`src/game/cete-voice.ts`, `src/components/game/rival-voice.tsx`). Native: not applicable.

## 2026-12-02 — FETRET: a new game folder, not yet in the catalogue

`public/games/fetret/` holds a new Turkish-language strategy game about the Ottoman Interregnum (1402-1413): four playable princes, 44 seasonal turns, a deterministic seeded engine (`motor/`, plain ES modules shared by the browser and Node), a sourced history database with 246 event cards (`veri/`), and a framework-free interface with an SVG province map (`arayuz/`, `stil.css`). It loads no fonts, images or sound. The game is reachable only at `/games/fetret/` for now; it is deliberately not registered in `src/lib/games.ts`, so the portal, its catalogue counts and the other games are untouched. Tests: `scripts/fetret-*.test.mjs` (engine rules, full games for all four princes, history-data checks) run with the repo test command; `scripts/fetret-browser.mjs` plays four full games through visible controls on desktop and phone sizes and runs in the new path-filtered workflow `fetret-quality.yml`. `ci.yml` was not changed. Task list and decision log: `docs/fetret/`.

## 2026-12-02 — FETRET: narrative endpoint `/api/ai/fetret`

A second AI route next to `/api/ai/line`, same pattern and same environment variables (`ANTHROPIC_API_KEY` first, then `XAI_API_KEY`; `AI_MODEL`, `AI_DISABLED`, `AI_DAILY_LIMIT`). No new Worker, binding or dependency. `GET` reports whether a provider is configured without calling a model; `POST` accepts `{ tur, olgular, oyuncuMetni? }`, builds the prompt on the server from `public/games/fetret/motor/anlati-istem.js` (the same file the browser engine uses for schemas), and answers `{ ok, cikti }` or `{ ok: false, neden }`. Same-origin check, JSON only, body cap, 20 requests a minute per client plus the shared daily cap, 9 s provider timeout. The game validates every answer again in the browser and falls back to its own templates, so with no key configured the game is complete and makes no model calls. Files: `src/lib/ai/fetret-anlati.ts`, `src/routes/api.ai.fetret.ts`, `src/routeTree.gen.ts`; tests `scripts/fetret-ai-sunucu.test.mjs`, `scripts/fetret-anlati-browser.mjs` (fake model in the browser: valid, invalid, hostile, unreachable).

## 2026-12-02 — FETRET: release record

PR #329 merged as 3dc1bab. The Cloudflare Workers build for that commit failed while the same build passes locally and in CI; the two main commits before it failed the Cloudflare build too. This docs-only change records the release state in `docs/fetret/` and lets the Cloudflare Git integration build main again.

## 2026-12-02 — Kaynaklar (credits page): three stale statements corrected

`public/credits.html` and its EN/PL translations (`CREDITS_EN`, `CREDITS_PL` in `public/i18n/tlab-i18n.js`) are brought in line with the live catalogue. (1) The PixiJS line named Kıyı Eşiği, which is archived; it now names the live games that actually draw with Pixi (HANEDANIAN's terrain layer and Racon Manager's map), with the fallback worded as each game's own 2D map. (2) "No third-party map data is used" contradicted the TC SIM: Boardworld entry on the same page; it now says third-party map data appears only in Boardworld's district boundaries (geoBoundaries, © OpenStreetMap contributors, ODbL 1.0). (3) The save-slot paragraph described the autosave of VETO-H! and GETT-OH!, both archived; that sentence is removed. "Katkı ve atıflar" and every other test-pinned statement are untouched. No gameplay, saves or routes change. Native: not applicable.

## 2026-12-02 — Kaynaklar (credits page): archived games are no longer described

On the owner's instruction, `public/credits.html` and `CREDITS_EN` / `CREDITS_PL` stop describing archived games. Removed: the whole "TLab Classics" section (Labirent, Tek Taş, Satranç, Amiral Battı), the `DEVLET` region outlines from the code-drawn visuals line, the VETO-H!/GETT-OH! card-art line (`scripts/duel-card-art`), the Son Mahalle Bükücü icon sentence, and the sentence in "Third-party components" that pointed back to the Classics section. The portal share-image line (`scripts/ip/render-original-art.mjs`), the third-party component list, the Pixi/three.js lines and "Katkı ve atıflar" stay. The footer line saying claims over public-domain classic game rules are out of scope is left as it was. Tests: `site-credits-help.test.mjs` and `i18n-layer.test.mjs` no longer require the removed text; a new test in `site-credits-help.test.mjs` keeps the archived-game names out of the Turkish page and both packs (checked by mutation) and keeps the personal note in all three languages. The games' own pages and their copyright lines are untouched. No gameplay, saves or routes change. Native: not applicable.

## 2026-12-03 — Portal: FETRET listed with the live games

FETRET 1402-1413 joins the home page under Strategy (`src/lib/games.ts`: live entry, strategy shelf, HTML5 list), plays at `/oyna/fetret`, and is listed on `public/credits.html`, in the EN/PL catalogue and credits copies (`src/lib/i18n.ts`, `public/i18n/tlab-i18n.js`), in `public/sitemap.xml` and in `docs/README.md`. New icon in `src/components/portal/game-icons.tsx`. The game's entry screen links back to `/`. Pinned catalogue tests now expect 9 live games, 19 HTML5 games and 21 catalogue entries.

## 2026-12-08 — FETRET release 2: map engine, game screen, painted icons

FETRET 1402-1413 (`public/games/fetret/`, played at `/oyna/fetret`) gets its second release from the `fetret/surum-2` branch. Web only; no app-side change is needed.

- **Map:** the canvas renderer (`arayuz/harita-tuval.js`, baked WebP tiles under `varlik/harita/doseme/`) is the default map; the SVG map stays reachable with `?harita=v3`. Zoom no longer freezes: no long task after wheel or pinch, frame p95 18.5 ms on a 4x-slowed CPU at 390x844.
- **Game screen:** time controls moved to a bottom "Zaman Çarkı" bar; the top bar shows painted medallion icons; eight panels (Divan, İller, Saray, Aile, Ordu, Diplomasi, Entrika, Defter) are filled and every engine action is a button; new windows for menu, save and load (three slots, browser storage), how to play, settings, chronicle with the AI narrator (`/api/ai/fetret`, falls back to the built-in text), and person details.
- **Art:** 88 more event scenes (119 in total, every one of the 306 cards mapped), a 35-icon painted atlas and six panel banners under `varlik/arayuz/`. Raw Grok files are not shipped; audits are in `docs/fetret/gorsel/surum-2/`. Commercial-use terms of the Grok images remain unverified (owner to check), as recorded in `docs/fetret/LICENSES.md` and `docs/ip/ASSET_REGISTER.csv` (A031, A038, A039).
- **Engine:** untouched (`motor/` has no change in this release); saves from release 1 still load.

## 2026-12-09 — FETRET release 3, part A: interface in Turkish, English and Polish

FETRET 1402-1413 (`public/games/fetret/`, played at `/oyna/fetret`) gets a language picker on the opening screen and in Menu > Settings (Türkçe, English, Polski). Web only; no app-side change is needed.

- **One dictionary:** every interface string of `arayuz/v2/` and of the canvas map now lives in `dil/tr.json`, `en.json`, `pl.json` (797 keys each; Polish plural forms one/few/many/other). The choice is stored in `localStorage` under `tariklab.fetret.dil`; `?dil=en|pl|tr` overrides it; `<html lang>` follows it. Switching language autosaves and reopens the page in the same game.
- **Game data:** `veri/ceviri/en.json` and `pl.json` overlay names, scenarios, goals, policies, traits, factions and offices. Event cards, character lines and history notes are still Turkish (next part); anything untranslated falls back to Turkish. Engine-written log and news lines stay Turkish.
- **Narrator:** `/api/ai/fetret` accepts an optional `dil` field (`tr`, `en`, `pl`; anything else is rejected) and builds the prompt for that language; the game validates the answer for that language. No new route, binding or variable.
- **Tests:** `scripts/fetret-arayuz-v2.test.mjs` scans `arayuz/v2/` for leftover Turkish literals and checks the data overlay; `scripts/fetret-mobil-matris.mjs --dil` runs the mobile matrix per language and the `fetret-quality.yml` workflow gains a `mobile` job for tr, en and pl.
- **Engine:** rules untouched; saves from release 2 still load.

## 2026-12-09 — FETRET release 3, part B and first part of C: event pool and translated history text

FETRET 1402-1413 (`public/games/fetret/`, played at `/oyna/fetret`). Web only; a later native FETRET must carry the same cards and translations.

- **Content:** 85 new fictional events in `veri/kartlar.json` (391 cards). The random pool now holds 90 events across eight groups plus 40 personal events (`kume: "kisisel"`). All are marked fictional (`KURGU`, `alternatif`) and none claims a documented source. The frequency cap (`OLAY.tavanGun`, 220 days) is unchanged, so players see more variety, not more events.
- **Artwork:** no new files. Every new event points at an existing `genel.*` scene; a physician scene (`genel.hekim`) is requested in `docs/fetret/data/olay_gorselleri.json`.
- **Gameplay/rules:** rules unchanged. Measured balance over 300 games per prince stays in the target bands (Süleyman 30%, Mehmed 29.3%, Musa 13.7%, İsa 6%). `motor/kosul.js` evaluates conditions lazily (same results, faster).
- **Translations:** `veri/ceviri/en.json` and `pl.json` gain the decision lines, the 74 character lines and roles, prince introductions and history summaries, epilogues, the 29 historical events and the 71 chronology summaries. Event cards are translated in batches (title, text, options, outcomes, dice texts and the history note); the first 20 are in, the rest stay Turkish until their batch lands. The engine's check that a fictional card says so in its note now also accepts the English and Polish wording.
- Native follow-up: yes (cards and translations).

## 2026-12-09 — FETRET release 3, part C (2): the remaining 371 event cards in English and Polish

FETRET 1402-1413 (`public/games/fetret/`, played at `/oyna/fetret`). Web only; a later native FETRET must carry the same translations.

- **Translations:** `veri/ceviri/en.json` and `pl.json` now translate all 391 event cards (title, text, options, outcomes, dice texts and the history note). Effects, ids and placeholders are unchanged; history notes keep their source codes and add no new claims. No card falls back to Turkish any more.
- **Tests:** `scripts/fetret-kart-ceviri.test.mjs` now requires every card in both languages, with placeholders matching the Turkish source; the engine's data check runs on both overlays.
- **Gameplay/rules:** unchanged.
- Native follow-up: yes (translations).

## 2026-12-09 — FETRET release 3, part D: the engine's sentences in English and Polish

FETRET 1402-1413 (`public/games/fetret/`, played at `/oyna/fetret`). Web only; a later native FETRET must carry the same message keys and translations.

- **Engine messages:** the log/news lines, legitimacy reasons, error messages, game endings and the breakdown items (loyalty, income, expenses, siege forecast) are now written through `ileti(k, p)` (`motor/ileti.js`). The Turkish `metin` is byte-for-byte what it was; each entry also carries `m: {k, p}`. 349 `ileti.*` keys in `dil/tr|en|pl.json` (Polish plurals one/few/many/other). `motor/ileti-sozluk.js` is the engine's generated Turkish mirror (`node scripts/fetret-ileti-uret.mjs`).
- **Interface:** `iletiCevir` (`arayuz/dil.js`) shows these lines in the active language and falls back to the Turkish text if a key or placeholder is missing.
- **Tests:** `scripts/fetret-ileti.test.mjs` plays bot games on the English and Polish data and fails if any log line, reason or breakdown item still contains Turkish; it also checks that the mirror is current. 48 bot games produce the same Turkish logs, reasons and results as before, and the 300-game balance run is unchanged.
- **Still Turkish:** the template chronicle (`anlati.js`; the AI narrator already writes in the interface language), `tarih.js` divergence texts (old interface only), the plot-speed breakdown (not shown in v2), short country names in the Powers list and the place names baked into the map tiles (map data, deferred).
- **Gameplay/rules:** unchanged. Save format unchanged (old saves load; their log lines without `m` show in Turkish).
- Native follow-up: yes (message keys and translations).

## 2026-12-10 — FETRET: batch 20 redraws (six icons, two panel banners, one type portrait)

FETRET 1402-1413 (`public/games/fetret/`, played at `/oyna/fetret`). Web only; a later native FETRET must bundle the same converted files.

- **Icons:** the six painted icons rejected in batch 15 were redrawn (batch 20, raw files on PR #410, not merged) and appended to the atlas (`varlik/arayuz/ikonlar.webp`, now 41 icons; small-size atlas re-derived). `entrika` replaces the line icon on the Intrigue tab and the stand-in on plot actions; `piyade` (levy and mercenary actions), `suvari` (raid) and `ulak` (envoy) replace their stand-ins. `gemi` and `miras` are in the atlas but no screen asks for them yet.
- **Banners:** `banner.ayarlar` heads the Settings window and `banner.harita` the Provinces panel; uncropped 3:1, with a 1920x640 `@2x` size (≤ 150 KB) in the `srcset`.
- **Portrait:** `tip.yeniceri.2` joined the type portraits; the unconverted list in `docs/fetret/data/portre_esleme.json` is now empty. No character uses it yet.
- **Records:** `docs/fetret/LICENSES.md`, `varlik/gorsel-kaynak.json`, `varlik/arayuz/DONUSUM*.json`, asset register rows A031 and A039.
- **Gameplay/rules:** unchanged. Save format unchanged.
- Native follow-up: yes (bundle the new atlas, banners and portrait).

## 2026-12-10 — Site service worker: FETRET served network-first

Site-wide file (`public/sw.js`); the only path added is `/games/fetret/`. Web only.

- **Why:** FETRET is a native ES module graph but was not in the worker's network-first list, so returning visitors got the previous deploy's modules from the cache (or a mix of old and new modules, which fails to load).
- **Worker:** `/games/fetret/` added to `MODULE_GAME_PATHS`; cache name raised to `cete-offline-v9`. Install/activate (`skipWaiting`, `clients.claim`) and the offline fallback are unchanged. Older `cete-offline-*` caches are left in place as before, so a game last cached under v8 is available offline again only after one online visit.
- **Transition:** `public/games/fetret/arayuz/v2/index.html` reloads once if the site worker changes while the page is loading and the player has not touched the game; once a settled v9 worker is seen it leaves a `fetret.sc9` mark and never runs again.
- **Settings banner:** `sizes` now matches the 26rem window (23rem), so a 2x desktop screen downloads the 960 px file instead of `@2x`.
- **Gameplay/rules:** unchanged. Save format unchanged.
- Native follow-up: no.

## 2026-12-11 — FETRET: playtest fixes (opening order, map labels, pact warning, autosave, site language)

FETRET 1402-1413 (`public/games/fetret/`, played at `/oyna/fetret`). Web only; a later native FETRET must carry the same rules.

- **Opening:** day-one dated events (Ankara'dan Haber) now reach the player when the game opens, ahead of the season cards (`motor/kartlar.js acilisOlaylari`, player only, no dice). Timur's envoy (`timur_elcisi`) moves to winter 1402 (`kosul.tarih` 1402-11-01..1403-03-31), matching `kr.timur_yarliklari` (Dec 1402–Jan 1403) and the card's own "wintering" text.
- **Text:** Kaçış Yolu says Süleyman went "through Bursa on to Rumelia" (TR/EN/PL); Musa's start and status read "Timur's hostage, held at the court of Germiyan" everywhere (was three different texts).
- **Map (canvas):** uncertain names lose the visible "?" and get a dotted underline (legend updated); the 1402/1409 route labels name who crossed ("1402 · Süleyman").
- **Interface:** top-bar legitimacy shows whole numbers; army panel explains the recruiting limit instead of "33 / 32"; loyalty window shows the current value and the value it drifts toward; event sources show readable short names (Keskin 2014 · Uzunçarşılı) with TTK first; a campaign that breaks a pact with a brother shows the cost and needs a second press; a newer toast no longer jumps ahead of a queued older one.
- **Saves:** starting a new game moves the old autosave to "Previous game (autosave)" instead of overwriting it; loading it swaps the two.
- **Language:** with no in-game choice the game follows the site language (`tariklab.language`), and the site's TR/EN/PL toggle now switches a running game (autosave, reload in the new language).
- **Tests:** `fetret-olay` (old-save migration with the opening event), `fetret-oyun` (main-goal victory may leave a brother alive; rival seed set re-picked after the dice shift).
- **Gameplay/rules:** opening event order and Timur envoy timing changed as above. Save format unchanged (old saves load).
- Native follow-up: yes (opening events, envoy timing, autosave rule).

## 2026-12-11 — FETRET: second playtest review (historical badge after the choice, pacts on the map list)

FETRET 1402-1413 (`public/games/fetret/`). Web only.

- **Historical badge:** the "historical / alternative" tag on decision options is hidden while deciding (history is not an answer key); after a historical choice the toast adds "So it was in history too." Settings has a toggle to show the tag again (`tariklab.fetret.v2.tarihRozeti`).
- **Pacts:** the map's Powers list shows a brother's pact with the player and the seasons left ("pact, 8 seasons").
- **Log:** the same sentence twice in a row in one season (a rival doing the same action twice) is shown once with "(2 times)".
- **Small:** top bar keeps the short hostage line ("Timur's hostage"; the full line stays on the start card and family panel); historical route labels hide at the far zoom so the 1409 route is not announced in 1402.
- **Gameplay/rules:** unchanged. Save format unchanged.
- Native follow-up: yes (badge rule, pact display).

## 2026-12-11 — FETRET: one alliance at a time, rivals may break a pact

FETRET 1402-1413 (`public/games/fetret/`). Web only.

- **One alliance:** a prince can hold one alliance pact at a time. A second alliance is refused ("he already has an ally"); when the engine binds a new alliance, any other alliance of either side drops to a non-aggression pact. While a pact with one brother stands, proposing a pact to another costs 1 more Divan Power.
- **Rivals may break a pact:** a rival now marches on a pact partner when the pact no longer pays (pact at least 2 seasons old, no third brother stronger than both, his own power share 8 points above the partner's) and only with a clear advantage (ratio 1.6; 2.2 against an ally). The seat bot used for measurement keeps its word. The Family panel marks such a pact as "shaky".
- **Measured (300 games each, seed `dogrulama`, historical scenario):** Süleyman 35.7%, Mehmed 33%, Musa 12.3%, İsa 5.7% (before: 27.4 / 36.7 / 13.4 / 6.7). Süleyman sits 0.7 above his 25-35 band and Mehmed above his 20-30 band (he already was before this change).
- **Tests:** `fetret-motor-ahit`; invariant "at most one alliance" in `fetret-test-yardimci`.
- Native follow-up: yes (pact rules, AI, Family panel notes). Save format unchanged.
## 2026-12-11 — FETRET: pact on the map, campaign consequence line

FETRET 1402-1413 (`public/games/fetret/`). Web only.

- **Pact on the map:** a pact between the player and a brother draws a "sheathed sword" medallion on the middle of their longest shared border, ringed in the brother's colour, with the seasons left under it (double ring: alliance). No shared border, no marker (the Powers list still shows the pact). Legend entry added.
- **Campaign forecast:** each campaign target in the Army panel now ends with a consequence line from the engine (`motor/ongoru.js seferOngorusu`, no dice): who turns hostile (the owner's grudge before → after, and whether he will now make you his first target) and who may answer once the province is yours (brothers one march away with a strength ratio of 0.9 or more, with the ratio).
- **Tests:** `fetret-motor-ongoru`; pact marker case in `fetret-harita-tuval-browser`.
- **Gameplay/rules:** unchanged (display only). Save format unchanged.
- Native follow-up: yes (pact marker, forecast line).

## 2026-12-11 — FETRET: battle report window

- Web change: every field battle, assault, sally and relief fight the player takes part in now leaves a structured report on its log entry (`veri.rapor`, written by `motor/savas.js`): both armies before and after, losses, commanders, terrain, winter, walls, strength breakdown, strength ratio, the fortune roll, defections and a captured prince. The v2 interface opens a "battle report" window when such news arrives and offers the same window from each log line.
- Files: `public/games/fetret/motor/savas.js`, `arayuz/v2/savas-raporu.js`, `arayuz/v2/durum-adaptoru.js`, `arayuz/v2/pencere.js`, `arayuz/v2/sekme.js`, `arayuz/v2/kabuk.js`, `arayuz/v2/v2-ek.css`, `dil/tr|en|pl.json`.
- Native note: the report is plain data on the log entry, so a native build can render the same window from the save file. Battles between two rivals carry no report (keeps saves small).

## 2026-12-11 — FETRET: unowned provinces keep a garrison

- Web change: a province with no lord (Ankara, Bolu, Sultanönü at the start) no longer falls to the first army that walks in. Its garrison is now walls × 5 + 5 + 0.8 per unit of population (less with devastation), and the attacker who wins loses 8–20% of his troops depending on the odds instead of a flat 10%. Measured over 300 games per prince (seed `dogrulama`, historical scenario): with this change alone İsa's win rate fell to 2.7%, which is why the next change gives him his own action.
- Files: `public/games/fetret/motor/savas.js` (`SAHIPSIZ`), `scripts/fetret-motor-garnizon.test.mjs`.
- Native note: yes (garrison and loss formula for unowned provinces).

## 2026-12-11 — FETRET: "make a promise" in the person window

- Web change: the person window now carries a "Make a promise" block right under the loyalty bar: the promises the engine offers for that person (akçe, office, campaign against a brother, safety), each with its favour gain and term, the open promise with seasons left, and a "keep the promise" button for akçe promises. The reason is shown when no promise can be made. Rules are the existing `motor/soz.js`; nothing changed there.
- Files: `public/games/fetret/arayuz/v2/durum-adaptoru.js` (`sozBilgisi`, `sozVer`, `sozTut`), `arayuz/v2/pencere.js`, `arayuz/v2/v2-ek.css`, `dil/tr|en|pl.json`.
- Native note: yes (promise block in the person view).

## 2026-12-11 — FETRET: chronicle stamp removed, person window in the phone matrix

- Web change: template-written chronicle chapters no longer carry the "ready-made template" chip above their buttons (the note at the bottom of the window already says what the text is); only narrator-written chapters are signed. The phone layout matrix now also measures the person window (44 px touch targets, overflow, contrast).
- Files: `public/games/fetret/arayuz/v2/pencere.js`, `dil/tr|en|pl.json` (`v2.vak.sablon` removed), `scripts/fetret-mobil-matris.mjs`.
- Native note: yes (no template stamp on chronicle chapters).

## 2026-12-11 — FETRET: always-open Divan slots, adviser warnings

- Web change: the Divan panel now opens with three always-visible work slots (levy, troops, plot) instead of hiding them in a collapsible group; when Divan Power is full, a slot that could take an order glows. Above them the adviser lists up to three warnings from what the player already knows: a brother marching on one of his provinces (days left), Divan Power at its cap, and akçe sitting idle (40 or more with something to spend it on). The Divan tab badge counts the warnings.
- Files: `public/games/fetret/arayuz/v2/paneller.js`, `arayuz/v2/durum-adaptoru.js` (`danisman`, `DANISMAN`), `arayuz/v2/kabuk.js`, `arayuz/v2/v2-ek.css`, `dil/tr|en|pl.json`.
- Native note: yes (slots and warnings). Rules unchanged.

## 2026-12-11 — FETRET: difficulty is how early the brothers march

- Web change: difficulty levels no longer scale income. On Easy the brothers do not march on the player for the first 10 seasons (unless the player strikes first) and then want a clear advantage; on Hard they march from the first season with a smaller advantage and eye the player's provinces first. Normal is unchanged. The sentence under the difficulty picker says exactly this.
- Files: `public/games/fetret/veri/oyun_verisi.json` (`zorluklar`), `motor/rakip.js`, `motor/ekonomi.js`, `motor/veri.js`, `arayuz/v2/durum-adaptoru.js`, `arayuz/v2/secim.js`, `arayuz/uygulama.js`, `dil/tr|en|pl.json`.
- Native note: yes (difficulty rules and text). Saves stay valid (difficulty id unchanged).

## 2026-12-11 — FETRET: İsa calls the Anatolian beys to his banner

- Web change: İsa Çelebi has his own Divan action. Once a year, while he rules land, he can call the Muslim Anatolian beyliks that are well disposed to him (loyalty 50 or more, not bound to another brother; at most three) and each sends 2 companies; every answering beylik loses 8 goodwill. The rival İsa uses it too. Measured over 300 games per prince (seed `dogrulama`, historical scenario) with the pact, garrison and this change together: Süleyman 32.7%, Mehmed 36.7%, Musa 13%, İsa 6.3% (targets 25–35, 20–30, 10–18, 5–10). Mehmed was already at 36.7% before these changes; that is left for a separate pass.
- Files: `public/games/fetret/veri/oyun_verisi.json` (decision `cagri`, `ozelEylem`), `motor/eylemler.js` (`CAGRI`, `cagriBeyleri`), `motor/rakip.js`, `motor/veri.js`, `arayuz/v2/durum-adaptoru.js`, `arayuz/v2/paneller.js`, `arayuz/sekmeler.js`, `dil/tr|en|pl.json`, `veri/ceviri/en|pl.json`, `scripts/fetret-motor-cagri.test.mjs`.
- Native note: yes (new decision and its rule).

## 2026-12-11 — FETRET: brother strip at the edge of the map

- Web change: a strip of brother cards now sits along the bottom edge of the map and stays visible on every tab. Each card shows provinces, troops, grudge against the player, the pact with its seasons left, and the brother's likely next move (marching, besieging, eyeing a province, gathering troops, waiting). The move is an estimate read from the rival AI's own campaign weighing without dice; a card whose target is the player is outlined in red. Tapping a card opens the details. Where the cards do not fit the strip scrolls sideways; on a short landscape phone (height up to 480 px), where the map is only about 150 px tall, the strip is hidden and the brothers stay in the Family tab.
- Files: `public/games/fetret/motor/ongoru.js` (`kardesNiyeti`, `NIYET`), `motor/rakip.js` (`tarihiBekleyis`), `arayuz/v2/harita-bolmesi.js`, `arayuz/v2/durum-adaptoru.js` (`kardesSeridi`), `arayuz/v2/v2.css`, `dil/tr|en|pl.json`, `scripts/fetret-kardes-seridi.test.mjs`.
- Native note: yes (brother strip and intent estimate). Rules unchanged.

## 2026-12-11 — FETRET: plots are tracked, not just listed

- Web change: in the Intrigue panel each of the player's plots is now a card to follow: target, ringleader (the player's subaşı, if one is appointed), accomplices at the target's court, the progress bar with "advancing this season: +N, about K seasons left", the risk of exposure per season and the chance of success. The apply and abandon orders sit on the card of the plot they belong to. All numbers are the engine's own (`tertipHizi`, `kesifOlasiligi`, `tertipBasariOlasiligi`, `sucOrtaklari`).
- Files: `public/games/fetret/arayuz/v2/durum-adaptoru.js` (`entrika`), `arayuz/v2/paneller.js` (`komplo`), `arayuz/v2/v2-ek.css`, `dil/tr|en|pl.json`, `scripts/fetret-komplo.test.mjs`.
- Native note: yes (plot card). Rules unchanged.

## 2026-12-11 — FETRET: the hostage prince has one big action

- Web change: a prince held hostage (Musa at the start) no longer waits out his first season. While hostage, "gather supporters in secret" costs no akçe, can be used once a season and brings 2 companies (outside captivity the action is unchanged: 6 akçe, 4 companies). The map shows it as one large card in the middle of the screen with a single button, and the Army panel says why the army cannot march. Measured over 300 games per prince (seed `dogrulama`, historical scenario) with all changes so far: Süleyman 33%, Mehmed 40%, Musa 14%, İsa 5% (targets 25–35, 20–30, 10–18, 5–10; sampling error about ±2.7). Mehmed stays above his band, as he was before this series (36.7%).
- Files: `public/games/fetret/motor/eylemler.js` (`REHINE_TARAFTARI`), `arayuz/v2/harita-bolmesi.js`, `arayuz/v2/durum-adaptoru.js` (`rehine`), `arayuz/v2/paneller.js`, `arayuz/v2/kabuk.js`, `arayuz/v2/v2.css`, `dil/tr|en|pl.json`, `scripts/fetret-rehine.test.mjs`.
- Native note: yes (hostage rule and card).
## 2026-12-11 — FETRET: a face reacts to legitimacy changes; notices sit at the map edge and are spread out

- Web change: when the player's standing with a pillar (dynasty, ulema, ghazis, people) changes by 1 point or more, the notice comes from a person at court: the office holder for that pillar (vizier, kazasker, beylerbeyi) or the most loyal man of that estate, falling back to the vizier or the most loyal courtier. His portrait is tinted red for a loss and green for a gain, the notice gives the amount and the cause, and tapping it opens his window. On wide screens notices now stack at the map's edge next to the panel, above the brother strip, instead of the middle of the screen. Notices that arrive together appear one after another, at least 0.9 s apart, and up to four news items of a day are shown instead of two.
- Files: `public/games/fetret/arayuz/v2/kabuk.js` (notice area), `arayuz/v2/durum-adaptoru.js` (`mesruiyetTepkileri`, `mesruiyetYuzu`, `MESRUIYET_TEPKISI`, `MESRUIYET_YUZU`), `arayuz/v2/v2.css`, `dil/tr|en|pl.json`, `scripts/fetret-tepki.test.mjs`.
- Native note: yes (reaction notices, placement, pacing). Rules unchanged.
## 2026-12-11 — FETRET map: legend row for unowned provinces, "Dulkadır" spelling, label placement, owner tint in Income mode

- Web change: the Powers list on the map gets a "Sahipsiz" (unowned) row with the bare-parchment sample and the number of unowned provinces (hidden when there are none). The country name is spelled "Dulkadır" on the map as in the game text. "Doğu beylikleri" no longer sits on the same line as "Dulkadır": its label moved to the middle of its narrow strip at the eastern edge and runs along it; "Boğdan" lies flat at the widest part of the country instead of slanting across the Wallachian border. In Income mode the owner's colour stays as a tint: the edge wash along realm borders and the owner's hatching are drawn over the income ramp (other heat modes unchanged); the mode description says so.
- Data: `veri/harita.json`, `harita-v2.json`, `harita-v3.json` changed by hand in step with the generator sources (`scripts/fetret-harita-uret.mjs` `ETIKET_NOKTA`, reproduced byte for byte; `scripts/fetret-harita-v3-uret.py` `YAZI_ELLE`, not re-run here because it needs the Natural Earth sources: the two label arcs were computed with the generator's own formula). `veri/harita-tuval.json` re-baked with `scripts/fetret-harita-pisir.mjs`; the tiles came out byte-identical, so no image changed.
- Files: `public/games/fetret/arayuz/harita-tuval.js`, `arayuz/harita-tuval.css`, `dil/tr|en|pl.json`, `veri/harita*.json`, `varlik/simge/simgeler.json`, `onizleme/tasarim.js`, `scripts/fetret-harita-tuval.test.mjs`, `scripts/fetret-arayuz-v2-browser.mjs`.
- Native note: yes (legend row, spelling, label points, Income-mode tint). Rules unchanged.

## 2026-12-11 — FETRET: the end screen tells how the game went

- Web change: the result window no longer stops at "Oyun bitti / Kazanan". It adds a one-sentence summary by outcome (victory, goals, death, time ran out, legitimacy collapsed), what was left (seasons played, provinces, soldiers, treasury, legitimacy, killer), the game in numbers (battles, sieges, defections, plots, revolts, brothers' blood, promises kept and broken, goals), the fate of all four brothers in this game next to their fate in history, the match-with-history percentage with the main divergences, and a collapsible "what really happened next" epilogue.
- Data: all read through `arayuz/v2/durum-adaptoru.js` `oyunSonu()` from existing engine functions (`donemSonu`, `tarihiSonuc`, `hedefDurumu`, `istatistik`); `motor/index.js` only re-exports `TARIHI_FAIL` and `TARIHI_OLAY`. No rule changed.
- Files: `public/games/fetret/arayuz/v2/durum-adaptoru.js`, `arayuz/v2/olay.js`, `arayuz/v2/v2.css`, `motor/index.js`, `motor/ileti-sozluk.js`, `dil/tr|en|pl.json`, `scripts/fetret-arayuz-v2.test.mjs`, `scripts/fetret-arayuz-v2-browser.mjs`.
- Native note: yes (end-of-game summary screen). Rules unchanged.

## 2026-12-11 — FETRET: an heir carries on when the player's prince is killed

- Web change (rule, labelled "alternatif"): when the player's prince is killed (execution after capture or assassination) and a living son exists (Orhan for Süleyman from the start, Murad for Mehmed once born, a fictional son otherwise), the game no longer ends. The son takes refuge at a court (the one holding him as hostage, else Byzantium, else the first court not siding with the killer) and his tutors press the claim: the seat continues in exile with 3 companies, half of the remaining treasury, dynasty −8 and gazi −10 legitimacy, no fratricide count, and a grudge against the killer. It happens once; if the heir is killed too, the game ends. Rivals and observer mode get no heir (their sons still shelter in Byzantium as before). Lands, army and supporters are dispersed by the existing death rule.
- The seat keeps its engine identity; `sehzadeler[p].varis = { uye, ad, adM?, baba, tur, olum }`. Log entries written after the succession carry the heir's name instead of the father's (re-rendered from the message record, so Turkish case suffixes stay right); `ozet()` reports the heir's name. The heir is marked `taht: true` in the household and is no longer listed as a member.
- UI v2: top bar shows the heir's name and portrait (`kisi.orhan`, `kisi.murad`, child-prince type for a fictional son) with a note about the father; the succession notice is always shown; the end screen adds the father's fate to the player's row.
- Balance (300 games per prince, seed dogrulama, tarihi): win rates unchanged (Süleyman 33, Mehmed 40, Musa 14, İsa 5); deaths fall for the princes who have sons (Süleyman 51 → 33, Mehmed 36 → 18.3) and turn into unresolved endings.
- Files: `public/games/fetret/motor/kardes.js`, `motor/durum.js`, `motor/ileti.js`, `motor/aile.js`, `motor/index.js`, `motor/ileti-sozluk.js`, `arayuz/v2/durum-adaptoru.js`, `arayuz/v2/ust-cubuk.js`, `arayuz/v2/portre.js`, `arayuz/v2/kabuk.js`, `arayuz/v2/olay.js`, `dil/tr|en|pl.json`, `scripts/fetret-motor-varis.test.mjs`, `scripts/fetret-arayuz-v2-browser.mjs`.
- Native note: yes (new rule: heir succession for the player's seat).
## 2026-12-11 — FETRET: Saruhan and Menteşe are separate powers

- Web change (data): the combined actor `saruhan_mentese` is split into `saruhan` (Bey of Saruhan, Hızır Şah; strength 3; borders Karesi) and `mentese` (Bey of Menteşe; strength 2; borders no Ottoman province). Loyalty bases, weights and the history reference are shared. Court crossings, the two "alliances with Anatolian beyliks" goals and seven cards follow: the Hızır Şah card targets Saruhan, the "cross to Menteşe" option shelters at Menteşe, the western-beys card allies with Aydın, Saruhan and Menteşe.
- Old saves: `kaydiGuncelle` splits the combined record in two (per-power records are copied to both; single references go to Saruhan).
- Map: two countries with their own name, colour (Menteşe `#2f6f7f`), banner and capital (Manisa, Milas); the two shared borders and their colour bands are split by part; neighbour patterns re-derived with the generator's greedy rule (eight other powers change pattern). `harita.json` regenerated by `fetret-harita-uret.mjs`; `harita-v2.json` and `harita-v3.json` split by hand with the same rules as `fetret-harita-v3-uret.py` (mirrored in its tables, not re-run here because it needs the Natural Earth sources); `harita-tuval.json` and tiles re-baked.
- Balance (300 games per prince, seed dogrulama, tarihi; measured on this change alone, before stacking on the heir rule): Süleyman 27, Mehmed 40.4, Musa 11.4, İsa 5.7. All inside their bands except Mehmed, who was above his band before as well.
- Test helper: the random sweep now applies the season-close treasury check only when `turuBitir` really closed the season (it can pause mid-season for a decision).
- Files: `public/games/fetret/veri/oyun_verisi.json`, `veri/kartlar.json`, `veri/ceviri/en|pl.json`, `veri/harita*.json`, `varlik/harita/doseme/*`, `varlik/harita/onizleme.webp`, `motor/kayit.js`, `arayuz/v2/portre.js`, `arayuz/harita-v2.js`, `scripts/fetret-harita-uret.mjs`, `scripts/fetret-harita-v3-uret.py`, `scripts/fetret-motor-bati-beylikleri.test.mjs`, `scripts/fetret-test-yardimci.mjs`, `scripts/fetret-tarih-verisi.test.mjs`, `scripts/fetret-harita-sahip-browser.mjs`.
- Native note: yes (actor split, save migration, map data).

## 2026-12-12 — FETRET: release of #417–#435

PRs #417–#435 merged to main in order (stack retargeted to main one by one). The first production Workers build for the final merge (e3d1cad) failed within a minute while every branch preview build of the same code passed and a local `vite build` succeeded; this commit re-triggers the production build. No code change.

## 2026-12-12 — FETRET: Mehmed balance (far-shore supply), heir name in map language

- **Rule:** `sabit.karsiYakaCarpani` 0.9 → 0.75. An army attacking off its home shore loses a quarter of its strength, so uniting both shores is slower. Bot win rates, Historical scenario (300 games, seed `dogrulama`): Süleyman 24.4, Mehmed 25.7 (was 40.4), Musa 12.7, İsa 5.3. Badges follow the measurement: Süleyman and Mehmed now "Medium".
- **Map:** a fictional heir's name ("the Little Prince") follows the game language on the map and Powers list.
- Save format unchanged. Native follow-up: yes (multiplier).

## 2026-12-13 — FETRET: army orders from the map, clock shortcuts

- A province's map tooltip carries the player's army orders for it (campaign / march, with odds, siege need and days); right-click on a target province gives the first order directly. A campaign that breaks a pact with a brother needs a second confirmation there too.
- Keyboard: Space starts/pauses the clock, + and − change speed (not while a window or decision is open). Settings lists the shortcuts.
- Rules unchanged. Native follow-up: yes (map orders).

## 2026-12-13 — FETRET: garrison detachments, march attrition, family tree, atlas

- **Garrison detachment (muhafız kolu):** while the army stands in an own province the ruler can leave 4 companies there (`kolAyir`) or take them back (`kolTopla`). A detachment adds to the province's defence, does not march, still draws pay and counts toward the recruiting limit and power share; it disperses when the province changes hands. Stored lazily as `s.kollar` (old saves load unchanged). Rival AI does not use detachments yet.
- **March attrition:** a campaign in winter costs 5% of the army on arrival, crossing a strait 3% (they add; at least one company). Marches between own provinces cost nothing. The map tooltip and army panel show the loss before the order.
- **İsa:** "call the Anatolian beys" gives 3 companies per bey (was 2) to offset attrition.
- **Family tree** window (Aile tab): Bayezid, his children by age, marriage ties, hostages, children.
- **Atlas** window (menu and map toolbar): eight dated plates from `tarihiAkis` (only provinces the source names are coloured) next to the player's current map.
- **Map:** detachment badge on provinces; siege progress in the province tooltip.
- Native follow-up: yes (detachments, attrition, cagri).

## 2026-12-13 — FETRET: neighbours act on their own, stronger rival AI, ages and births

- **Outside powers (`motor/disguc.js`):** each season end, a neighbour state or beylik that is free (alive, on nobody's side, no pact or marriage with the prince, not held back by Timur in Anatolia, not in the first two seasons) and resentful of a bordering prince (loyalty < 30) may **raid** one of his border provinces where his army is neither standing nor next to (ruin +1, unrest +1, up to a quarter of the treasury and at most strength × 0.5 akçe, people's legitimacy −1; once per 4 seasons per power). If loyalty is below 22, the prince's army is neither in the province nor next to it, the power holds no province yet and its field force (strength × 2.6) beats the garrison by 1.45×, it may **take** the province (once per 8 seasons; −3 dynasty legitimacy). Taken provinces can be retaken by campaign. In the Historical scenario both chances are ×0.7. Threats list shows "may raid" / "may take: your army is far away".
- **Rival AI:** leaves a garrison detachment when it leaves a province a neighbour could take or a threatened capital (at most two detachments, only if the campaign still holds), collects it when the threat is gone, marches back toward a province a neighbour is about to take, and an exiled prince now walks court to court (through friendly courts) toward a court that borders a way home instead of waiting in Menteşe/Aydın forever.
- **Ages:** princes' birth years as source ranges (`sehzade.dogum`: Süleyman c. 1377 WP, İsa 1377–1380 WP, Mehmed 1386–1387 TDV/İnalcık, Musa unknown); the family tree shows approximate ages.
- **Births:** in Free mode only, at year end a ruling or married prince's house may get a fictional child (named, birth year stored; at most three per house). The roll is derived from seed + year + prince, so it never shifts the game's dice. Card-born children now get names too.
- **Consistency:** a neighbour paying tribute to the prince never raids him; a province a neighbour took remembers its former owner, and the neighbour hands it back once that prince makes a pact or marriage tie with it (otherwise it is retaken by campaign; the rival AI values retaking it above empty provinces). Map tooltips: neighbour "resents you, may raid" plus the provinces it holds; province "X may take this province: your army is far away" and "this province was yours".
- **Map readability:** thin gold frame on the province under the pointer; a collapsible "Map key" box next to Powers (army shield, detachment box, siege ring, pact sword, selected/hover frames, campaign/march/threat outlines, mouse and keyboard use); opening one of the two boxes closes the other. Dark tooltips use the light red for warnings.
- **Collapsible panel sections:** every titled section in the side panels folds; folded sections are remembered in the browser (title without its count).
- Native follow-up: yes (outside-power raids/conquest/hand-back, AI detachments, ages, births, map key).

## 2026-12-14 — FETRET: map expansion part 1, Rumelia 10 → 24 provinces

- **Provinces:** the eighteen original provinces stay as "roots"; the large Rumelian ones are cut by interior lines (`BOLMELER` in `scripts/fetret-harita-uret.mjs`). New provinces carry `ana` (root id): Edirne → Dimetoka, Vize, Çorlu, Yanbolu; Filibe → Zağra; Niğbolu → Vidin, Tırnova; Silistre → Varna, Dobruca; Üsküp → Pirlepe, Köstendil; Serez → Gümülcine; Selanik → Vardar; Tırhala → Yenişehir. A family's income and manpower sum to the old province's. The Bosphorus now links Çorlu and Kocaeli. Neighbour courts' borders follow the new map.
- **Share and march (`pay`, `konak`, `kok`):** rules that counted provinces now sum shares (`ulkeBuyuklugu`); per-capture costs scale with the province's share (`ilOlcegi`). A split province is half a march (5 days). The root of a family is its "seat", the others are "towns". A prince's homeland covers the whole family of its root provinces.
- **One-march reach:** a campaign reaches any neighbour, and also the small province beyond one of the army's own unbesieged small provinces (two half marches, 10 days; `SEFER_MENZILI`). Straits only to a direct neighbour. Interception and retreat use the same one-march reach through own land; a routed army retreats outside the family of the province it lost in (`cekilmeYeri`). March range between own provinces is two marches.
- **Half order:** taking a town from next door without a fight, or a half-march move, spends half the season's army order. A campaign against a seat, a strait crossing, an exile's campaign and a two-step campaign are full orders; an army that fought a field battle, started a siege, relieved a siege or was repulsed takes no further order that season. Rival AI may follow up twice, 12 days apart.
- **Fortress protection (`himayeMerkezi`, `HIMAYE`):** a walled seat (wall 2+) adds 5 per wall level to the garrison of its unwalled towns in the same hands; no protection while the seat is besieged or in other hands.
- **Hinterland yields (`teslimOlacaklar`):** when a prince takes a seat, its unwalled (wall ≤ 1) towns in the same hands change sides without a fight (no ruin, unrest +1). Walled towns, provinces holding the owner's army or a detachment, besieged and rebel provinces do not. Does not apply when a neighbour state takes the seat.
- **Saves:** older saves load; missing provinces take their root's owner, ruin and unrest.
- **Goals:** "hold every province" is 32; Musa's main goal is 29 provinces (all Rumelia plus five), İsa's 25; the 14-province goal is 28, the Rumelia goal 14. İsa starts the historical scenario with 31 companies (was 28); Karesi's wall is 2 (was 1). The Mircea card and event hand over Dobruca together with Silistre.
- **UI:** province tooltip shows "half march", fortress protection and, on a seat, which provinces would yield; order buttons show "half order"; battle breakdown lists the protection; How to Play updated. Map tiles, preview and marks re-baked (paper ground unchanged).
- **Balance (300 games each):** historical Süleyman 29% · Mehmed 29% · Musa 6.3% · İsa 5.3% (Musa is below his 10–18 band; open note, revisited with the Anatolia part); free scenario Süleyman 20.7% · Mehmed 16.3% · Musa 24.7% · İsa 14% (spread 10.7). Selection badges follow the measurement: Mehmed "Medium", Musa "Very hard".
- **Fixes on the way:** legacy UI puts "cancel order" in its own "army on the road" group (it sat in the army group against `GRUPLAR`); the legacy browser check counts provinces from data.
- Native follow-up: yes (new provinces, share/march rules, half order, yielding hinterland, save migration).

## 2026-12-14 — FETRET: map expansion part 2, Anatolia 8 → 19 provinces (43 in total)

- **Provinces:** Bursa → İznik; Kocaeli → Akyazı; Karesi → Biga, Bergama; Sultanönü → Söğüt; Bolu → Ereğli; Ankara → Kırşehir, Bozok; Amasya → Çorum, Canik; the old Sivas province is split: id `sivas` now carries Tokat, new `sivaskent` is the city of Sivas. Anatolian towns are unwalled (wall 1). The Dardanelles now link Gelibolu and Biga. Neighbour courts' borders follow the new map.
- **Behind the fortress (`kaleArdinda`):** while a walled seat (wall 2+) stands in the same hands, its unwalled towns cannot be attacked by land; the army marches through the town to the fortress (one march, full order) and the towns yield when it falls. "Same hands" is the same prince or both ownerless. A town holding its owner's army is open; a landing across a strait hits the town; an exile cannot attack behind a fortress either. This brings back sieges and relief battles that the finer map had dissolved.
- **Half order simplified:** a campaign against any neighbouring small province (seat or town) is half an order; an army that wins a field battle keeps its second order. Besieging, relieving or repulsed armies are spent.
- **Seat defence (`cevreHalki`):** a seat's garrison and field defence count the people of its whole family in the same hands. Fortress protection is 3 per wall level (was 5).
- **Opening pact:** the historical scenario starts with a two-year non-aggression pact between Süleyman and İsa (`senaryolar[0].ahitler`, sourced). Not in the free scenario.
- **Start values:** an exile's army cap is 28 (was 24). Free-scenario opening legitimacy: Süleyman gazi 33 / people 47, Musa gazi 42 / people 44, İsa gazi 56 / people 58.
- **Numbers:** main goals 43 (Süleyman, Mehmed) and 36 (Musa, İsa); goals s5 10, s8 34, m5/i8 17 provinces; three count-based card conditions rescaled.
- **Balance (300 games each):** historical Süleyman 21.4% · Mehmed 16.7% · Musa 8% · İsa 7.7% (İsa in band; the other three below their bands, open note; badges follow: Mehmed "Hard"); free scenario Süleyman 24.3% · Mehmed 18% · Musa 27.3% · İsa 20.7% (spread 9.3).
- **UI:** province tooltip says when a town is "behind the fortress of …"; in the Powers list a pact note ("ahit, 8 mevsim") wraps under the province count so the list stays narrow.
- Native follow-up: yes (new provinces, behind-the-fortress rule, seat defence, opening pact, rescaled goals and card conditions).

## 2026-12-17 — FETRET: cleaner map at 43 provinces, asset names without "@"

- **Map declutter (`arayuz/harita-tuval.js`):** towns (provinces cut from a root) show only colour and border in the far view; their city sign (smaller than a seat's) and name appear from the middle zoom level. No owner name under a town. Province borders are thin solid lines (were dotted); a border between two ownerless provinces is an interior border. Power hatching is fainter.
- **Asset names:** size suffix is written with `~` instead of `@` (`kapak~sm.webp`, `kisi.isa~xs.webp`, `ikonlar~kucuk.webp`; 306 files renamed, references and generators updated). Cloudflare redirected `@` paths to `%40` (307): one extra round trip per image, and a redirect loop behind some proxies.
- **Targets:** the dashed blue frame (own provinces the army can march to) is drawn only while the province holding the army is selected; attack targets stay visible.
- **Phone:** the secondary order button in the province sheet ("march the army here") was dark text on the dark sheet; the plain province card (single owner, no siege, claim or court) is hidden on narrow screens because the sheet carries the same facts.
- Native follow-up: yes if the native client mirrors map signs or loads these image files by name.

## 2026-12-17 — FETRET: translated map lettering, end screen on low screens

- **Map lettering (EN/PL):** the canvas map kept Turkish names in English and Polish (seas, straits, İstanbul, neighbouring states, islands, capitals, ports; "Bizans" and "Sırbistan" in the powers list). A translated province name also had its seat's Turkish name printed under it a second time. Names now come from `veri/ceviri/en|pl.json > harita.adlar` (key: the Turkish name on the map) through `A.haritaAdlari()`; upper-casing follows the active language (was the Turkish rule, giving "BYZANTİUM"). Screen-reader names of the map anchors are translated too. The prince's pattern name is shown in the active language.
- **End screen:** on low screens (landscape phones, windows under 700 px tall) the scene was centred in a row as tall as the whole summary, so it sat far below the fold and the left column looked empty. The scene is now top-aligned and stays in place while the text scrolls.
- Native follow-up: yes if the native client draws map names from `harita-v3.json`; it should read the same `harita.adlar` dictionary.

## 2026-12-18 — FETRET: livelier game (flowing time, moving map, visible rivals, more events)

- **Time:** with no saved speed the clock opens at speed 2 (one day per second; speed 1 spread a season over three minutes). When the clock stopped for a decision, a battle report or an opened window, it resumes 0.7 s after that is done; the player's own pause, leaving the tab and attention stops (season summary, enemy at the border, siege result) do not resume. The play button pulses while the clock is paused and nothing blocks it.
- **Moving map:** a new screen-sized canvas over the map (`harita-tuval.js`, "canlı katman"). Marching armies of every prince are drawn on the road, not in their home province, and slide with the fraction of the day (`A.zamanAkisi()`); captures plant the new owner's banner with a ring in their colour, battles cross swords, raids and plunder throw embers, revolts a red ring; besieged provinces pulse while time flows. Effects come from new visible chronicle entries and owner changes only (loading or a new game fires none); reduced motion shows no effects.
- **Rivals:** the remaining road of marches unrelated to the player is drawn too. News with a place (province fell, campaign, raid) shows the actor's colour; tapping it pans the map there with a gold ring.
- **Events:** the player's random-event ceiling drops from 220 to 110 days, and to 30 days after 120 quiet days (`olayTavani`); rivals keep 220. Measured: 6 events a year instead of 4.75 (random 2.6 instead of 1.4); the longest quiet stretch fell from 549 to 366 days.
- **Bug:** a rival with enough Divan Power sent a second gift envoy to the same court on the same day (the score did not change, so the same action was picked again: two news lines, two payments). The same envoy is no longer chosen twice a day (`yzDivanEylemi`, `haric`).
- **Balance** (300 games per prince, seed `dogrulama`): historical Süleyman 24.7%, Mehmed 23.7%, Musa 10.4%, İsa 6% (was 21.4 / 16.7 / 8 / 7.7); alternative 25.3 / 18 / 28 / 27.7 (spread 10, limit 12).
- **Tests:** five mechanics tests left "no random event for the player" to seed luck; they now use the `olaysiz()` helper. The rival-AI test uses seeds 0, 1, 3 (rival raids appear once in eight games). The grudge-behaviour test measures 96 games at a 1.3× threshold instead of 48 at 1.5× (true ratio ~1.5 over 144 games on both main and this branch; the 48-game sample swung 1.1-1.5 by seed).
- Native follow-up: yes; the native client should use the same clock default, auto-resume rule and event ceiling (`motor/olay.js`), and can draw the same map effects from the chronicle.

## 2026-12-20 — FETRET: final polish (translated map title, second-year mercy, lighter phone load)

- **Map title:** the cartouche title was baked into the map tiles, so it stayed Turkish in EN/PL and touched the inner frame. The bake script now leaves the cartouche empty; the four tiles that carry it and the preview were refreshed, and the title and subtitle are drawn at runtime in the game language.
- **Second-year mercy (K-129):** a player captured in seasons 5–8 is not executed (may be jailed), and a jailed player is not executed in the first two years. Alternative scenario, player as Mehmed: executions in 1404 went from 22 of 300 games to 0.
- **Balance** (300 games each, seed `dogrulama`): historical unchanged (25 / 23.3 / 10.7 / 6); alternative 25.3 / 21 / 26 / 27 (spread 6).
- **Phone load:** only the source dictionary and the chosen language are downloaded (the other two were about 65 KB), and phones use the small parchment ground (372 KB to 107 KB).
- **News balloons:** at most two at a time on phones; three covered half the map.
- Native follow-up: yes for the engine rule (`ILK_YIL_AMANI.olumsuz`) and the two map-title strings; the rest is web only.

## 2026-12-19 — FETRET: polish round 2 (saves, first-year mercy, exile guidance)

- **Autosave:** closing the page mid-month lost the days since the last monthly save (a game closed on day 40 resumed on day 31). The game now also saves when the tab is hidden, when the page closes and whenever the clock stops.
- **First-year mercy (K-128):** a player captured in the first four seasons is neither executed nor jailed; the victor releases them into exile at a court. In the measured Alternative scenario the player as Mehmed was executed in 1403 in 41 of 300 games, usually after one bad siege. Observer games and rival-versus-rival captures are unchanged.
- **Prison escape:** each failed attempt adds 8% to the chance (cap 75%), so prison no longer lasts for years of pressing one button. The action card says so in TR/EN/PL.
- **Exile adviser:** the Divan adviser card tells an exiled player the next step home (gather men, win the host's favour, march on a bordering province).
- **Balance** (300 games each, seed `dogrulama`): historical 25 / 23.3 / 10.7 / 6 (all four inside their bands); alternative 26 / 19.7 / 26 / 27 (spread 7.3, was 10). Prince cards show these rates.
- **CI:** measured FETRET test-file costs added to `scripts/ci-parallel.mjs`. Two heavy FETRET files shared one unit shard at the default 5 s estimate; main CI then ran past the 15-minute wait of the Cloudflare production build, and polish round 1 (`44295a8`) was merged but not published. This change publishes both rounds.
- Native follow-up: yes for the engine rules (`ILK_YIL_AMANI`, `KACIS`) and the adviser strings; autosave triggers are web only.

## 2026-12-19 — FETRET: polish round 1 (played start to finish as a player)

- **Shared liveliness layer, FETRET profile** (`public/games/shared/canlilik/fetret.js`): chips rise from the number itself (they rose from the middle of the whole button and floated over unrelated header parts); weather falls on the map only (it fell over the decision window and panels); the red "danger" frame follows the game's real rule, the average of the four legitimacy rings nearing the collapse line (it pulsed whenever one ring was under 30, i.e. most of Süleyman's game).
- **Map:** the province box sits above news balloons (balloons covered the orders). The card of an unowned province is plain too, so phones no longer show the same facts twice. A province held by an heir names the heir as owner.
- **Phone:** the opening view fits the player's whole realm first (Mehmed's eastern provinces were cut at the edge). The map-mode bar fits in English and Polish; when it still scrolls, the edge with more content fades.
- **First game:** a one-time welcome note after the opening decisions (only for games started from the selection screen); tapping it opens How to play.
- **Prince cards:** test-game win rates and difficulty badges follow the latest measurement (historical 24.7 / 23.7 / 10.4 / 6; Mehmed "Medium", Musa "Hard").
- Native follow-up: no for the shared layer (web only); yes for the win rates and badges in `oyun_verisi.json`.

## 2026-12-18 — SOCIAL ENGINE: the smooth 2D view by default; zoom controls

- **Why:** on the owner's machine (Apple M2, Retina, Chrome) the lit 3D view held 29 frames a second with stalls up to 100 ms: about 22 ms of script per frame rebuilding every figure's mesh (a figure is ~3,650 triangles at Retina density), and about 20 ms of GPU even at half resolution, most of it the mirrored second pass of the whole city and the finishing passes. The painted 2D view on the same machine held a steady 60 (worst frame 17.7 ms, 9 ms of script).
- **Graphics setting:** "Otomatik" now gives the 2D view; "Yüksek" and "Hafif" still give the 3D view on request (the 3D view is to be removed; see the owner's new direction, flat top-down 2D).
- **Zoom:** + / − / ◎ buttons beside the map, the + and − keys (by the character typed, so a Turkish keyboard's own keys work; = and the keypad too), 0 for the normal zoom, the wheel and a trackpad's scroll and pinch in proportion to how far they move (a trackpad used to race through the range). Range 0.6–2× (was 0.7–1.6×), eased, kept on the device (`tariklab.social-engine.zoom`). Hidden during conversations and in photograph mode. The bot checks keys, buttons, wheel, limit, easing, persistence, and that zooming never moves the player.
- Native follow-up: no.

## 2026-12-18 — SOCIAL ENGINE: one picture; the 3D engine removed

- **Owner-approved removal:** `src/games/social-engine/render3d/` (WebGL2 engine, ~4.7k lines), `tests/render3d.test.ts`, `scripts/social-engine/webkit-smoke.mjs`, the "Görüntü" pause-menu button with its Otomatik/Yüksek/Hafif/2B setting, the automatic speed watcher, the 3D-failure fallback, the `?r=` and `?fx=` test switches and the `gfx()`, `renderer()`, `colours()`, `break3d()` test hooks. A stored old choice (`tariklab.social-engine.gfx`) is removed at start.
- **Dead code in the 2D painter:** the geometry "sink" the 3D view listened on (`iso.ts: capture`, `capturing`, `NULL_CTX`, and a check in every `poly3`/`box` call), flat façade textures (`buildings.ts: faceTexture`, `roofGeometry`, `bayGeometry`, the `flatFace` branches and window curtains only 3D showed), and the build's shader-minifying plugin. `setFlat` stays: the coming top-down view uses it. `FLOORS`/`WALLS` stay: the 2D interiors are painted with them.
- **Size:** the game script is 338,717 bytes, down from 474,175 (−29%); gzip 132 KB, down from 183 KB.
- **Same picture:** six fixed scenes (day, night, far night, rain, winter, near spring) drawn in photograph mode with a frozen clock and seeded randomness are pixel-identical (0 differing pixels) before and after.
- **Docs:** `HANDOFF.md` describes the single view, the pixel-comparison method, the owner's new visual direction (flat top-down, dark neon, glass HUD) and quality rule. `TECHNICAL_SPEC.md`, `README.md` and `GAME_DESIGN.md` are updated to match.
- Native follow-up: no.

## 2026-12-18 — Liveliness layer for all nine active games ("canlılık")

- **What it is:** a shared, presentation-only layer (`public/games/shared/canlilik/`: `motor.js`, `canlilik.css`, one profile per game). It reads the page and never writes game state, saves, text content or audio; every element it adds is `pointer-events:none` and `aria-hidden`, and its labels are CSS generated content. `prefers-reduced-motion` turns the ambient layer off and keeps feedback static. `TarikCanlilik.set(false)` in the console quiets ambient and pulse on one device.
- **In every game:** HUD numbers answer each change with a floating +/− chip and a short glow (green/red by meaning: debt, costs, police heat and stress are good when they fall); a new turn (week, month or day) gets a short band with the turn's biggest deltas, compact over the top bar when the game opened its own dialog; newly appearing cards fade in once; buttons press in.
- **Per game:** Apartman (night estate: stars, headlights, weekly rain/storm, building talk with resident names), Son Köy (seasons over the 24 months, the game's wet months bring rain, population trend drives the village lines), Racon (smoke, café neon, rainy days, street talk from cash/file/fear/respect/renown), Hanedanian (the map follows the game clock: night veil, dawn/dusk glow, fireflies, cloud shadows and birds, mounted under the map controls), TC SIM (season and weather from the dated weeks, city lines for İstanbul/Ankara/İzmir), Boardworld (the game's own clock and weather: night over the district map, rain on "Yağmurlu" days, leaves on windy days), FETRET (chips on treasury/army/divan and the four legitimacy rings; seasonal air from the time wheel; its own season summary, notices and map untouched), SOCIAL ENGINE (money chips and a new-day band; its own world, weather and feed untouched), Çete Savaşları (HUD chips, night neon/rain/headlights from the game clock, street lines; the React route loads the layer and stops it on leave).
- **Wiring:** each game page loads the engine and its profile from `<head>` (`defer`); Boardworld keeps its single packed stylesheet and the engine adds `canlilik.css` itself; HANEDANIAN's offline package (`sw.js`, `offline-sw-plugin.mjs`) carries the three layer files; SOCIAL ENGINE's template (`src/games/social-engine/ui/index.html`) was rebuilt (JS/CSS hashes unchanged); Çete's HUD exposes read-only `data-cl-*` hooks.
- **Tests:** `scripts/canlilik.test.mjs` (number/date parsing in TR/EN/PL, profile shape, TR/EN/PL completeness of every line, page wiring, read-only guarantees, fade-only entrances).
- Native follow-up: optional. A native client may mirror the same rules (deltas, turn band, ambient by season/hour/weather, condition-driven world lines) from the profiles; no save or content format changed.

## 2026-12-18 — Social Engine: flat top-down pixel-art neon view

- **What:** the isometric 2D view is replaced by a straight top-down 3/4 view in pixel art with a dark neon night palette and a glass HUD (owner's decision). Venue interiors are drawn fully from above; their wall texts moved onto signs and boards inside the rooms; the roof fades slowly on entry. The minimap is a top-down window that follows the player.
- **Kept:** `sim/`, `world/` and `core/` untouched; `SAVE_VERSION` stays 8; all 90 sim tests pass unchanged; HUD element IDs and the `index.html` head unchanged.
- **Proof:** tsc, eslint, `node --test` (90/90), `build.mjs --check`, `bot.mjs` (all checks true) pass; before/after shots from the same spots in the PR; frame draw median 63 ms → 13 ms in headless Chrome; script 338,717 → 331,455 bytes.
- Native follow-up: no.

## 2026-12-18 — Liveliness 2.0: living scenes, speech, coins, mood ("canlılık 2.0")

- **What it is:** the shared liveliness layer (`public/games/shared/canlilik/`) gains `sahne.js`, small canvas scenes painted behind existing page headers, and new feedback in `motor.js`/`canlilik.css`. Still presentation-only: no game state, save, text content or audio is written; every added node is `pointer-events:none` and `aria-hidden`. Layouts are unchanged: a scene is an absolutely positioned canvas under its host's content (`z-index:-1` inside an isolated host), never changes height, alignment or text; scenes stay off below each profile's `minWidth` (phones keep today's look) and under `prefers-reduced-motion` they only redraw when their state changes.
- **Scenes:** Apartman (the estate at night: lit windows follow trust, weather follows the week), Son Köy (the village: season, wet months, lit houses follow population; masked away from the title), Racon (the street café: neon, wet nights, police heat), TC SIM (İstanbul/Ankara/İzmir by the week's season, weather and the hour), Çete Savaşları (a dim street under the HUD). People walk, birds and cars pass; scene people speak in short bubbles drawn inside the canvas, in the free part of the strip only.
- **Feedback:** click sparks; coins fly in/out when money changes (akçe tone in FETRET); a soft red heartbeat vignette when a game's vital numbers run low and a warm glow when things go well; a short hit flash on big losses; resident/character speech bubbles in Apartman, Hanedanian and Boardworld anchored to their own cards. FETRET and Çete keep no bubbles over their text.
- **Tests:** `scripts/canlilik.test.mjs` also checks scene types, bubble lines in TR/EN/PL and that `sahne.js` never touches game state or `Math.random`.

### 2026-12-18 — Liveliness layer publication note (#447, #450)

- Workers Builds refused publication for main `0f8dc50` (#447) and `bdabfb6` (#451): the exact-main `ci.yml` runs (full routing, queued behind other runs) finished after the build's 15-minute release-wait budget; they passed afterwards, as did `tc-job-start-outcome` and `boardworld-quality`. The GitHub proxy cannot re-run the Cloudflare check, so this docs-only main push publishes the verified tree including #447 and #450. No code changed; the release guard still requires this exact SHA's ci, TC job-start and Boardworld runs to pass.

## 2026-12-18 — Living home page and Sources ("canlı manzara")

- **What it is:** `public/brand/manzara.js` brings the painted cover of the home menu and Sources to life without replacing it: a slow camera drift with a light pointer parallax on desktop, a breathing sun with soft rays, valley mist in three bands, a passing cloud shade, golden motes, the odd leaf from the big tree and a flock of birds now and then. Anchors (sun, tree, mist bands) are measured on `menu-desktop.webp`/`menu-mobile.webp` and mapped through `background-size: cover`, so they stay on the painting at every viewport. One fixed `aria-hidden`, `pointer-events:none` layer under the content; the still cover stays underneath. `prefers-reduced-motion`, Save-Data and forced colours keep the still painting; a hidden tab pauses it. No text, storage or network.
- **Home menu:** cards rise in reading order once, a faint light passes over them now and then and on hover; the wordmark catches the sun; a single-line "Şu an / Right now / Teraz" line under the lab title rotates through the nine live games (TR source in `portal-home.tsx`, EN/PL in `i18n.ts`) and links to each; it pauses on hover/focus and stays still under reduced motion. Card routes moved into one `GameLink` helper; layout, categories and links are unchanged.
- **Sources (`credits.html`):** the same living landscape (`data-auto`), the page and its sections rise in order, a gold line runs along the top edge, catalog rows and links answer hover. EN/PL repaint keeps working.
- **Tests:** `scripts/portal-manzara.test.mjs` (presentation-only guarantees, wiring on both pages, TR/EN/PL completeness of the right-now line, one-line rule and reduced motion).

### 2026-12-19 — Publication note (#454 living home page and Sources)

- Main `4610a80` (#452) published the liveliness layer (#447, #450) to both hosts; live `motor.js`/`sahne.js` bytes equal main and the Cloudflare production acceptance run for `4610a80` passed. #454 (`d2cd440`) routes the full CI, which outlasts the Workers build's release-wait budget, so this docs-only merge publishes the same verified tree; the release guard still requires this exact SHA's ci, TC job-start and Boardworld runs to pass.

## 2026-12-18 — Social Engine: the player becomes a role-playing character (RPG part 1)

- **What:** a character creator with two traits (of ten) and free attribute points; six attributes (İrade, Beden, Zihin, Karizma, Sokak, Maske, 1–10) that grow with what the player does and each change the game (tiredness, how fast habits take hold, how warmly people respond, odds on the street, proof and heat, prices and wages); a character level that gives a skill point each time; a skill tree of 6 × 3 steps; a bag with a weight limit, dropping, a rucksack and books from the existing bookseller (Nurettin Bey). HUD level badge, K key and a bar button, journal "Karakter" and "Yetenekler" tabs.
- **Saves:** `SAVE_VERSION` 9. By the owner's choice older lives are not carried over; loading one says so in plain words.
- **Kept:** HUD element IDs and the `index.html` head (liveliness layer) unchanged; desktop and phone both tested.
- **Proof:** tsc, eslint, `node --test` (100/100, 10 new in `tests/rpg.test.ts`), `build.mjs --check`, `bot.mjs` (new `rpg` check, phone creator and tree fit 390 px).
## 2026-12-19 — ADDICTED joins the live catalogue (10th live game)

- **What it is:** a new single-page HTML5 game at `public/games/addicted/index.html` (`/oyna/addicted`, shelf "life"): an 18+ thirty-day addiction RPG in pixel art. Resist each evening or keep a functional mask; eleven addictions (including online betting), six attributes with use-based growth, levels and 18 skills, inventory, dice-checked choices, six story chains, four walkable-feel interiors (home, tavern, support centre, grocery), 16 cross-run achievements, light vibration in place of sound.
- **Safety line:** real substance names and street slang, but no dosing, use-method or supply information; mixing is shown only as risk. The game opens with an 18+ gate, a strong-language toggle and support lines (112, 115 YEDAM).
- **Wiring:** `src/lib/games.ts` (catalogue, shelf, `HTML5_SLUGS`), portal icon, EN/PL catalogue copy in `src/lib/i18n.ts` and `public/i18n/tlab-i18n.js`, credits page. Catalogue-count tests move from 21/9 to 22/10; `scripts/addicted.test.mjs` checks the page is offline, gated and dose-free. Saves stay in the game's own `addicted_*` localStorage keys.
- Native follow-up: no.

## 2026-12-19 — Social Engine: character sheet heading no longer overlaps on phones

- **What:** on a 390 px screen the "Niteliklerin" heading and its hint ("0 puan kaldı · rastgele geçmiş kendi puanını ekler") were drawn on top of each other in the character creator. The heading row now wraps, so the hint sits under the title when it does not fit beside it. Desktop is unchanged.
- **Proof:** tsc, eslint, `social-engine-core` and `silence` tests, `build.mjs --check`, `bot.mjs` (desktop and 390×844 touch run), and a measured phone check (hint starts below the title, no overlap).
- Native follow-up: no.

## 2026-12-19 — ADDICTED v13: trial nights, Voice duel, first-day coach

- **What:** a play-review round on `public/games/addicted/index.html`. New: trial nights on the 7th/14th/21st clean night, a Voice duel whose strong reply only works when it is true that day, a body ceiling on health recovery from the last seven nights, a first-day coach and quick start, context tips, a "why did I slip" breakdown, replay hints on the ending screen, a shorter how-to-play with collapsible sections, one new achievement.
- **Fixed:** on phones the Voice figure covered the evening choices; notifications covered buttons (now a strip at the top); action results were easy to miss (now shown inside the building panel); floating numbers overlapped stat values; the bottom button row overflowed at 320 px.
- **Unchanged:** safety line (no dosing, method or supply information), 18+ gate, silent build, save keys. Old saves continue.
- **Proof:** game audit 0 issues, 440-run fuzz 0 errors, 66 old-save continuations 0 errors, 12-viewport overflow check 0 issues, full playthroughs on five addictions, `addicted`, `silence`, `duel-hotfix`, `duel-release`, `docs-catalog` tests.
- Native follow-up: no.

## 2026-12-19 — Social Engine: stories, dice, fights, new places, a death that can end the life (RPG parts 2–6)

- **What:** ADDICTED's five people (Nuri amca, Kaan, Deniz, Cemo, Hasan abi) move into Daramcık with a sixth of its own (Sedat Reis); each carries a chain of scenes whose choices can roll an attribute, with the chance shown before the roll. A round-by-round fight system (moves with shown odds; a late-night mugging in back alleys; a blade can end the life). New places: Değirmen Kıraathanesi (tea and rumours, backgammon, okey), daytime training on the pitch, a Thursday meeting under the muhtarlık. A rough-language switch (18+, off by default). The neighbourhood remembers how stories ended; a life's end lists them.
- **Content line:** no text says how much of a substance, how it is taken or where it is found (guarded by a test); intimacy and Kaan's death stay off-screen.
- **Saves:** `SAVE_VERSION` 10; version 9 lives are brought forward.
- **Proof:** tsc, eslint, `node --test` (120/120: 11 story tests and 9 fight tests are new), `build.mjs --check`, `bot.mjs` (new `story` and `fight` checks through the screen).
- Native follow-up: no.

## 2026-12-19 — Social Engine: polish before release (phone HUD, story hints, two middle scenes, feel)

- **What:** On a phone held upright the clock and the character share one slim row and the current goal sits under them as a pill; a conversation is one column of full-width choices. The journal's story tab says where to find each person and what a waiting story needs. Nuri amca's and Deniz's stories each gain a middle scene; in Nuri's, two prepared things turn the buyer away without a roll. Two goals tie the stories into the chain. A roll and a blow are heard and seen (box pulse, panel shake). Room boards and shop names are written at full resolution. A hospital stay ends at the ferry square. The fight opens with who stands there.
- **Shared pack untouched:** the six story people and their lines stay out of `src/games/daramcik-pack` (the generator filters `STORY_CAST` and `STORY_REMARKS`), so Apartman, TC SIM and Boardworld keep the same 43 neighbours byte for byte.
- **Proof:** tsc, eslint, `node --test` (121/121), the fourteen repo tests that touch the game or the pack (112/112), `build.mjs --check`, `bot.mjs`, phone and desktop screenshots.
- Native follow-up: no.

## 2026-12-20 — ADDICTED v14: walking matters, calmer phone screen

- **What:** passing trigger doors (tavern, back street, grocery for alcohol/betting) raises craving once a day; the park and support centre calm it; map auto-walk avoids trigger doors when the detour is short. HUD reveals tolerance, stock and HALT only once they matter. On phones the minimap is hidden (map button stays) and goals fold into one chip. Work result text now says why performance dipped.
- **Unchanged:** safety line, 18+ gate, silent build, save keys; old saves continue.
- **Proof:** game audit 0 issues, 440-run fuzz 0 errors, 66 old-save continuations 0 errors, 12-viewport overflow check 0 issues, route test (auto-walk avoids tavern and back street), playthroughs, interiors desktop and phone, 60 fps.

## 2026-12-20 — Social Engine: longer stories, fights on the street, a score

- **What:** Twenty-four story scenes (seven new) with six new endings; a choice can belong to one branch of a scene only. Fights are drawn on the street (guard, punches, knockback, a spark where blows land, the loser on the pavement, Cemo's two men at his shoulders); the camera frames both fighters and the fight panel steps aside (right on desktop, bottom on phones). A score generated in the browser: Uşşak saz by day, Hicaz synth at night, a drum pulse in fights, with its own switch in the pause menu.
- **Shared pack untouched:** no new residents; `src/games/daramcik-pack` is unchanged.
- **Proof:** tsc, eslint, `node --test` (123/123), related repo tests, `build.mjs --check`, `bot.mjs` (new checks: fight panel leaves the fighters in view, music switch, music turns to the fight), desktop and phone screenshots of a fight, measured music level against the street.
- Native follow-up: no.

## 2026-12-22 — FETRET: readable map, tighter phone layout, no falling leaves

- **What:** The map base is repainted plain (flat sea, shallow bands, faint relief; no ships, sea beasts, compass, cartouche or trees). Political colours: the four princes strong, neighbouring states muted, masterless provinces unpainted; one clean border line; the gold line marks only the player's land. City castles and pennants became dots, realm names sit on their own land. On phones the header is two rows instead of three, the seven numbers share one row, notices appear one at a time at the top of the map, the map fills its pane. Season particles over the map (leaves, snow, petals, dust) are gone.
- **Unchanged:** game rules, saves, texts of events, the `?harita=v3` return path.
- **Artwork:** map tiles re-baked by `scripts/fetret-harita-pisir.mjs` (2.8 MB to about 1 MB).
- Native follow-up: yes, if FETRET gets a standalone build (map look and phone layout).

## 2026-12-22 — FETRET: carry a game to another device, map colours on Safari, badges for small principalities

- **What:** "Save and load" gives the running game as a short code to copy or a `.txt` file to share; the same window and the opening screen on the other device take it back. No account and no server call. The game already on that device moves to "Previous game". On browsers that deliver frames slowly (seen with WebKit) the political colours no longer starve: they come first and the drawing slice grows when the map has been still for 0.6 s. At full zoom-out, principalities whose name does not fit show a small round banner on their land.
- **Unchanged:** game rules, save format and version, save slots, drawing order on fast browsers.
- **Proof:** `scripts/fetret-kayit-tasi.test.mjs`, `scripts/fetret-kayit-tasi-browser.mjs` (Chromium in CI through `fetret-browser.mjs`; WebKit with `--motor webkit`), slow-browser case in `scripts/fetret-harita-tuval-browser.mjs`.
- Native follow-up: yes, if FETRET gets a standalone build (code import and export).

## 2026-12-23 — HANEDANIAN: a new game under the same name

- **What:** the settlement and queue game is replaced by a turn-based dynasty game. One turn is a year, a campaign a hundred years. The aim is on the screen all the time: 28 of the 54 votes of the Kurultai, held for three years. Forty-two provinces with real borders on a generated country map, seven rival houses, a family that is born, marries, ages and dies (faces are inherited), marches with the true odds shown, envoys, secret work, 50 written events with their consequences listed, land for relatives, three levels, a saga that can be kept, an ending for the win and for each way to lose.
- **Why:** the old map generator drew vertical stripes, a campaign was 1,700 to 2,400 orders with an hour of pure waiting, and it could not be lost.
- **Texts:** Turkish, English and Polish, about 1,200 sentences each, written by hand in the game folder; the game left the body translation layer and the liveliness layer.
- **Saves:** new database `tariklab-hanedanian-2`. Saves of the first edition are neither read into the game nor deleted; the first screen offers them as a file. A browser that has the first edition installed switches to the new game by itself on the next visit.
- **Self-contained:** no shared runtime, no PixiJS; fonts Alegreya and Alegreya Sans (OFL 1.1) in the folder. Silent.
- **Unchanged:** route, title, icon position and card text on the portal; the original HANEDAN (`legacy.html`) and its saves; all other games.
- **Proof:** `node --test scripts/hanedanian-*.test.mjs`, `hanedanian-browser.mjs` (two desktops, two phones, languages, offline, damaged save), `hanedanian-quality-browser.mjs` (14 sizes on the built site), campaign probe on 24 countries and three levels, a real upgrade from the installed first edition.
- Native follow-up: yes, if HANEDANIAN gets a standalone build (it is a different game now).

### 2026-12-23 — HANEDANIAN publication note (#473)

- Workers Builds refused main `c73ec8fc` (#473): several sessions' test runs shared the machines, and the exact-main `ci.yml` run finished a minute after the build's 15-minute wait. It passed afterwards, as did `tc-job-start-outcome` and `boardworld-quality`. `1e9d314d` (#478, ADDICTED) had been refused the same way before it. This docs-only merge publishes that verified tree with both. No code changed; the release guard still requires this exact SHA's runs to pass.

## 2026-12-23 — Shared liveliness layer: the news card finds free ground on phones

- **What:** on phones (up to 640 px wide, or a touch screen up to 500 px high) the small "right now" card looks for the free place nearest to its usual corner: nothing that is pressed (buttons, links, fields, tabs, menus, anything with a hand cursor) and no words under it. It may become narrower for that. Without room it is not shown and tries again a few seconds later.
- **While it stands:** it fades in where it is instead of sliding over its neighbours, and leaves when the page scrolls, turns or opens something under it.
- **Why:** at 390×844 the old corner covered a button or a menu on 76 of 155 screens of Racon, TC SIM, Boardworld, Apartman and Son Köy, and words on 130 (measured before Racon's new interface, which moved its own card under the top bar the same day).
- **Unchanged:** every wider screen (same corner, size and look, compared point by point at 768, 1024, 1280 and 1920), the lines, how often they come at a desk, all game files.
- **Files:** `public/games/shared/canlilik/motor.js`; new `scripts/canlilik-haber-browser.mjs` with its workflow `canlilik-haber`, two tests in `canlilik.test.mjs`.
- **Proof:** 217 screens of the six games at 390×844, Racon with its new interface, and the same tour at 360×640, 320×568 and 844×390: no control, menu or word covered; card shown on 187 of the 217.

## 2026-12-23 — HANEDANIAN: it feels right under a finger

- **What:** only the way the game answers a finger; no rule, text or save changed.
- **Tap:** no grey flash. Every hover look now lives in one `(hover: hover) and (pointer: fine)` block, so nothing stays lit after the finger is gone. In its place every button has a pressed look of its own, the same one everywhere.
- **Long press:** button labels, the bar above the map, the tabs and the family row are not selected and open no callout. The words of the story stay selectable.
- **Map:** a finger may tremble 12 px before a tap becomes a drag (a mouse 5 px), measured from the first touch. Phones without `roundRect` (iOS 15 and older) draw plain boxes behind the odds instead of stopping.
- **Zoom:** never blocked; the text field for saves is 16 px so iOS does not zoom by itself.
- **Proof:** `hanedanian-ui.test.mjs` (rules), `hanedanian-browser.mjs` (a real tap: nothing stays lit, a trembling finger still picks the province). Only a phone can confirm the grey flash, the long press and the feel of the press.
- Native follow-up: no.

## 2026-12-23 — HANEDANIAN: five short scenes

- **What:** the year that passes (light goes over the country, the year is named), a province that changes hands (the new colour spreads from the side it was taken from to its town), a death (the card loses its colour and sinks, the family closes the gap), a crown that leaves the old head and lands on the new one, and the Kurultai (every vote travels to the Altın Otağ and is counted).
- **Nobody waits:** the screen is final the moment a button is pressed and the scene plays over it; only the next window waits for the end. Any touch or key ends the scene and still does its work. If a window was due, that same touch presses nothing in it.
- **Cost:** no library. On the page only `transform` and `opacity` move; on the map the new country is painted once, off screen, and uncovered. At a processor four times slower the middle frame stays at 16.7 ms.
- **Reduced motion:** no scene at all, windows open at once.
- **Unchanged:** rules, texts, saves. The old year banner is gone.
- **Proof:** `hanedanian-ui.test.mjs` (kinds of movement), `hanedanian-browser.mjs` (each scene moves, costs at most three paintings of the map, ends at a touch; fast taps on "End the year" lose nothing; reduced motion).
- Native follow-up: no.

## 2026-12-23 — HANEDANIAN: a card and a film of the finished campaign

- **What:** the last window opens "Share your story": a card (1080×1350 PNG: last map, ending, votes and provinces, every ruler with the years of the reign, the map code) and "A hundred years of my house" (480×600 GIF: one picture a year with that year's borders, the year, the ruler and a bar of votes that fills towards the crown; the last picture is the ending). For a win and for every way to lose.
- **Out:** share menu where the device takes the file, download everywhere; a share menu that refuses the file ends in a download. Drawn on the device, nothing is uploaded, works offline.
- **Save:** each yearly row of `history` now also keeps the owners (`o`, one letter per province) and the ruler (`r`); about 5 KB in a hundred years. Schema 2 stays: older rows remain valid, a film starts at the first year on record, and a campaign that ended before the record has a card and says why it has no film.
- **Weight:** `share.js` and `gifenc-1.0.3.esm.js` are requested only when somebody asks; the installed copy keeps them for offline play. Films measured between 0.2 and 0.8 MB; above 2 MB the film would shrink.
- **Third party:** gifenc 1.0.3 (MIT, Matt DesLauriers), unmodified, SHA-256 pinned in `hanedanian-ui.test.mjs`, licence beside it. Register row A051.
- **Proof:** `hanedanian-share.test.mjs`, `hanedanian-browser.mjs` (card and film read by the browser's own decoder; share menu, refused menu, download, older save, offline, language), looked at in Chromium, WebKit and Firefox.

- Native follow-up: no.

## 2026-12-22 — ADDICTED source added to the repository

- **What:** the game source, build script, simulator, tests and audit tools now live in `src/games/addicted/`. Until now only the built file `public/games/addicted/index.html` was here.
- **Unchanged:** the published game. `SESSIZ=1 python3 src/games/addicted/build.py` gives a file byte-identical to `public/games/addicted/index.html` and to the live page.
- **Offline copy:** `python3 src/games/addicted/build.py` without `SESSIZ` builds the standalone copy with vibration. Its vibration block is kept in `docs/addicted/cevrimdisi/`, outside every shipped tree; the site stays silent.
- **Screenshots:** 112 development screenshots in `src/games/addicted/ekran/` as lossless WebP (104 MB of PNG became 52 MB, pixels verified identical). Three were retaken with a neutral character name.
- **Left out:** build output. Machine-specific paths in the test tools became relative.
- **Config:** the folder is excluded from `tsc` and ESLint so the source stays byte-for-byte.
- Native follow-up: no.

## 2026-12-22 — ADDICTED v15: a stage for every moment, a real-time duel, a character select screen

- **What:** `public/games/addicted/index.html` is rebuilt from `src/games/addicted/`. Resisting is now a real-time duel (dodge the words of tonight's excuse, collect breaths, answer) instead of the hold-to-balance bar; 13 excuses attack with their own pattern, three trial nights have phases, `Sakin` slows it without a penalty, skipping still gives x0.80. Evenings, mornings, nights, all 71 events, conversations, rhythm jobs and 12 endings play on full-screen pixel scenes. New title screen, a five-shot opening film, week cards, an endless duel with a local record, an album of endings, a shareable result card, a copyable feedback text, four new achievements.
- **Character creation** is four short steps on a live stage: a roster of eleven faces, a scene per goal, an outfit and a place per background, a mirror for the traits. The evening decision fits one screen on phones.
- **Neighbourhood:** day palette, sun shadows, snow, puddles and reflections; as craving rises the world loses colour while lit signs keep theirs.
- **Unchanged:** safety line (no dosing, method or supply information; support lines stay), 18+ gate, silent build, balance scale of the duel result (0.6 to 1.4), save keys. Saves from v14 continue. New optional local keys: `addicted_film`, `addicted_duello`, `addicted_sakin`, `addicted_rekor`.
- **Art:** everything is drawn in code by this game; no external assets, no network calls.
- **Proof:** `python3 src/games/addicted/test/hepsi.py` (38 checks: content audit, 440 random games, 66 v14 saves continued, duel balance with three bots, 31 browser runs on desktop and phone sizes, frame rate), `node --test scripts/addicted.test.mjs scripts/silence.test.mjs`.
- Native follow-up: no.

## 2026-12-22 — ADDICTED v15.1: a neighbourhood you can read, Karamcık Apartmanı

- **What:** the map of `public/games/addicted/index.html` is redrawn for clarity after player feedback ("I can't tell what is what, buildings don't stand out"). New ground, roofs, facades, person-sized doors and vehicles; one colour and a dark outline per building; name boards right above the doors and the same GİRİŞ mat at every door. The home building is now Karamcık Apartmanı. Mornings are bright in every weather; the craving vignette starts at 58 and no longer covers the panels.
- **People and traffic:** fewer and muted passers-by, coloured outline for the player and for people you can talk to, no street lamps in front of doors, cars take turns at crossings.
- **Screen:** the two left panels became one compact block, the first-day list shows only the next step on short screens, the prompt moved to the bottom centre, touch screens have one button that says what it does. Wheel and `+` `-` `0` zoom the map. The big map has readable, uncut Turkish labels and a close button at the top.
- **Fixes:** Turkish capital İ on map and dialogue labels, Tab no longer opens the drawer behind a dialog, "Rekorun undefined" in the endless duel, a double tap can no longer process the same evening twice, Escape closes the map, character, achievement and shop windows, speech bubbles no longer cover the player on narrow phones, tree crowns no longer float above their trunks.
- **Unchanged:** rules, balance, texts of events, saves. New optional local key: `addicted_yakin`.
- **Art:** drawn in code by this game; no external assets, no network calls.
- **Proof:** `python3 src/games/addicted/test/hepsi.py` with the new `test/v15b.py` (name boards and player clear of panels at six screen sizes, bright mornings, free doors, no overlapping cars, bubbles beside the player, keyboard closing), `node --test scripts/addicted.test.mjs scripts/silence.test.mjs`.
- Native follow-up: no.

## 2026-12-22 — FETRET: relief map with real terrain, natural borders and small 3D cities

- **What:** the FETRET map is now drawn by the graphics card (own WebGL2 renderer in `public/games/fetret/arayuz/kabartma/`). Mountains, plains, forests, rivers and sea depth come from real elevation and land cover data. Zoomed out it is a flat, easy to read political map with each power's name written across its own land; zooming in tilts the camera, raises the mountains and shows towns as small 3D models, castles for walled towns, the walls of İstanbul, army camps, marching troops, sieges with engines, and snow in winter.
- **Borders:** province and state borders now follow ridges and rivers. Province ids, neighbours and every field the rules read are the same; the "Borders are approximate" note stays and now also names the data sources.
- **Controls:** zoom stays anchored under the cursor or fingers, drags glide, and the resolution lowers itself when a device is slow. A new "Map appearance" button turns the 3D map, tilt, waves, winter snow and models on or off (kept on the device only: local key `fetret.harita.gorunum`).
- **Fallback:** without a usable graphics card the same terrain is shown as a flat 2D map; a lost graphics context falls back and reopens. Return paths `?harita=v3` and `?harita=v2` still work; `?harita=tuval` forces the flat map.
- **Unchanged:** game rules, saves, save format, event texts, sound (none).
- **Art and data:** terrain painted by `scripts/fetret-arazi/` from AWS Terrain Tiles, ESA WorldCover 2021 (CC BY 4.0) and Natural Earth; models are built in code; `earcut` 3.2.3 (ISC) is vendored in `public/vendor/earcut/`. Register rows A038, A041 and A042; attributions in `docs/fetret/LICENSES.md` and in the game under the map note.
- **Proof:** `scripts/fetret-harita-kabartma.test.mjs`, `scripts/fetret-harita-kabartma-browser.mjs` (desktop, phone, three languages, flat fallback, context loss), `scripts/fetret-harita-tuval-browser.mjs`, the FETRET browser games and the phone matrix in TR, EN and PL.
- Native follow-up: yes, if FETRET gets a standalone build (needs WebGL2 in the web view, or it shows the flat map).

## 2026-12-23 — FETRET: the clock no longer freezes the map

- **What:** game days are computed ahead in a web worker (`arayuz/gun-isci.js`, logic in `gun-zinciri.js`) and the page only adopts the finished day; the news, the map, the brother strip and the side panel refresh in separate frames (`arayuz/v2/is-kuyrugu.js`). The search for country name positions runs in its own worker (`arayuz/kabartma/ad-isci.js`).
- **Panel:** patched in place (only changed rows), at most every 0.9 s while the clock runs, not drawn at all while the phone drawer is closed.
- **Autosave:** written when the browser is idle; every reader and the page-hide handler write the pending save first.
- **Measured on a MacBook with an M2, 3D map:** at clock speed 3 the longest frame went from 65 ms to 21 ms, at top speed from 194 ms to 75-99 ms (what is left are decision windows opening).
- **Unchanged:** game rules and outcomes (day-by-day identical states are tested for all four princes), saves, save format, texts, sound (none). Without workers, or with `?isci=0`, the old path runs.
- **Proof:** `scripts/fetret-gun-zinciri.test.mjs`, `scripts/fetret-akicilik-browser.mjs` (in CI).
- Native follow-up: yes, if FETRET gets a standalone build (the web view must allow module workers, or the old path runs).

## 2026-12-23 — FETRET: new opening screens and a new game interface

- **What:** the default interface of `public/games/fetret/` has a new look and layout, in Turkish, English and Polish. The map is the brightest thing on the screen; everything around it is dark plum with thin gold lines, and parchment is kept for documents that are read (event text, chronicle, final report). Files: `tasarim/gece.css` and `arayuz/v2/{acilis,oyun,icerik,pencere}.css`.
- **Opening:** the cover fills the screen and, with a graphics card, moves gently (banners, clouds, a lantern; it dawns over "Alternative History"). With a saved game one button continues it. The four princes share one screen with a small map of who starts where.
- **Game:** one top row on wide screens (prince, seven numbers, clock, menu), ten tabs in a rail on the right, a side panel that can be closed, rivals with portraits under the map. At 1440x900 the map is 10% larger with the panel open and 55% larger with it closed. The decision window shows the uncropped scene, the text on paper and the choices beside it; phones get full-page windows.
- **Fixed:** on "Alternative History" the prince screen showed the provinces, troops and money of the historical start; it now shows the start of the chosen scenario.
- **Fonts and art:** Alegreya and Alegreya Sans (OFL 1.1, self-hosted) replace Spectral and Cormorant in the new interface; painted icons are drawn as gold inlay from the same drawings; the walnut window frame, the corner ornament and the divider were removed. Register rows A027, A039, A045, A046.
- **Unchanged:** game rules, event texts, saves and save format, map, sound (none), the old interface at `?v2=0`, `?harita=v3` and `?harita=v2`.
- **Proof:** `scripts/fetret-tasarim.test.mjs` (contrast of the night theme), `scripts/fetret-arayuz-v2.test.mjs`, `scripts/fetret-arayuz-v2-browser.mjs` (four full games, every text over the cover measured against real pixels), `scripts/fetret-mobil-matris.mjs` (11 screen sizes in TR, EN and PL).
- Native follow-up: yes, if FETRET gets a standalone build (the web view must support CSS masks and container queries).

## 2026-12-23 — FETRET: no half-hidden names, no stray hints

- **What:** on the relief map a country or sea name fades out while a few of its letters (half of them for a prince) lie under an interface box (map modes, tools, an open list) and returns when the map moves. The boxes over the map are solid now, so letters no longer shine through. Closing a window with the keyboard gives the focus back to its button without opening that button's hint over the map.
- **Unchanged:** rules, saves, texts, map data and art.
- **Proof:** `scripts/fetret-harita-kabartma-browser.mjs` (names against the interface boxes), `scripts/fetret-arayuz-v2-browser.mjs` (decision and menu with the keyboard only).
- Native follow-up: no.

### 2026-12-23 — Publication note: FETRET (#480) and the merges after it

- Workers Builds refused main `529928c5` (#480, FETRET), `6fde9f69` (#476, SOCIAL ENGINE) and `e7e981c5` (#483, Racon Manager) one after another: several sessions' test runs shared the machines, and each exact-main `ci.yml` run was still going when the build's 15-minute wait ended. All three runs passed afterwards. This docs-only merge publishes the verified tree. No code changed; the release guard still requires this exact SHA's runs to pass.

## 2026-12-23 — FETRET: phones held sideways

- **What:** a phone held sideways now follows the same rules as an upright one: one news balloon at a time, no zoom buttons (pinch, double tap and keys stay), the border note opens from the map key, and the two list buttons sit side by side. A hint that fits neither above nor below its anchor opens beside it at full height, so the order button in a province hint is never cut. The alert box in the side panel puts its button under the text when the panel is narrow. Map names also avoid the map key button.
- **Unchanged:** rules, saves, texts, art, and every layout wider than a phone.
- **Proof:** `scripts/fetret-mobil-matris.mjs` (12 screen sizes, 750x342 is new), `scripts/fetret-arayuz-v2-browser.mjs` (one balloon, uncut province hint), `scripts/fetret-harita-kabartma-browser.mjs` (every box over the map is an obstacle). The opening and game screens were also looked at in WebKit 26.5 at Mac, iPhone (both ways) and iPad sizes.
- Native follow-up: no.

### 2026-12-23 — Publication note: FETRET (#480, #484) and the merges around them

- Workers Builds refused several main commits in a row, the last one `07454a45`: test runs of several sessions shared the machines and `ci.yml` runs of main wait for each other, so the exact-main run was still going when the build's 15-minute wait ended. Its `ci.yml`, `tc-job-start-outcome` and `boardworld-quality` runs passed afterwards. This docs-only merge publishes that verified tree. No code changed; the release guard still requires this exact SHA's runs to pass.

## 2026-12-22 — ADDICTED v15.2: realism and consistency

- **What:** a realism pass on `public/games/addicted/index.html` after the question "is it realistic enough?".
- **Withdrawal:** each of the eleven addictions has its own calendar and day-by-day symptoms instead of one shared curve; the total load is the same, so the balance holds. Seizure warnings now come before the decision, not after the seizure.
- **Money:** amounts are shown at the 2026 price level (start 12.000₺, monthly salary share about 30.000 to 70.000₺, simit 30₺). Engine units and saves are unchanged. Everyday items cost what they should; card interest is about 1% a week instead of 3%.
- **Support and law:** ALO 191 (Ministry of Health, day and night) next to 112 and 115 YEDAM; a note that asking for treatment before an investigation is not punished (TCK 192/4).
- **Consistency:** when Deniz leaves, Kaan dies or gets clean, the grocery closes, the job ends or the dealer is arrested, the texts, quests, debts, messages and map labels follow. Kaan can no longer die twice, a promise given at night holds the next evening, a slip inside an event no longer looks like a clean night, people who never had an office job are no longer "fired" in the epilogue or told about "the meeting".
- **Calendar:** the office, the family doctor and the AMATEM clinic are closed at weekends (groups and helplines stay open), clinic appointments and check-ups land on weekdays, an announced exhibition opens on the announced Friday, a birthday is on the day it was announced, day-bound quests close the same night, and nobody says "Friday" on a Friday. The 115 line is shown with its real hours (08.30 to midnight); at night the game points to ALO 191.
- **Variety:** the most frequent texts and action results now rotate through three to six variants (repeated messages per game fell from about 67% to 23%); a promise to visit the mother on Sunday became a small quest; replies fit the message they answer; two cats no longer share one name.
- **Safety:** nobody near drugs is a minor; tablet counts and a messaging app name were removed from the narration.
- **Screen:** on short laptop screens the window sits beside the scene, so the three evening choices are never cut off, and a room shows its picture on the left and its actions on the right. A phone held sideways gets the same layout, and the whole map fits one screen there; a room panel always opens at its top. Phone and status tabs fit one row, the support line is visible on the title screen without scrolling, pedestrians wait at the kerb.
- **Proof:** `python3 src/games/addicted/test/hepsi.py` with the new `araclar/gercek.js`, `araclar/tutarlilik.js` and `test/v15c.py`, `node --test scripts/addicted.test.mjs scripts/silence.test.mjs`.
- Native follow-up: no.

## 2026-12-23 — TC SIM Boardworld: a calm table with a real city map

- **What:** the whole interface of `public/games/tc-sim-boardworld/` is rebuilt after the finding "a showcase game, but it overwhelms". A map of the city lies on a table, the player's next moves lie on a rack in front of it, and everything else is one tap away under four areas (Life, City, People, Money). The start screen and all inner pages follow the same design: rows instead of cards, one goal sentence, moves that are impossible now folded into one line with their reasons. Phones held sideways get their own layout. On phones the browser's bars and the strip of the portal page leave 520 to 710 px: there the goal is one line, the chosen district one row and the result of a move two lines, so the map keeps its room; an opened district card takes the whole map area. The start form is as tall as its longest life description needs, and the map shows in the window above it.
- **Measured on a 390×844 phone, same save, same script:** city screen from 108 controls and 6.0 screens to 21 controls and one screen without page scroll; journal from 11.5 to 3.7 screens, wallet from 7.1 to 1.5, stories from 7.3 to 3.4; text below 12px from a third of the page to none on any page. Desktop city screen from 111 to 26 controls.
- **Maps:** İstanbul, Ankara and İzmir are baked again from OpenStreetMap: shoreline, islands, 31 playable districts, main roads, rail, runways, ferry lines, woods, parks, reservoirs, stadiums, ports, bridges and named landmarks, each landmark checked against a position written by hand. Drawn in 3D on devices with a real graphics card (day and night, weather, seasons, ferries, traffic), as a flat map from the same data everywhere else.
- **Fixes:** the suggested next step no longer jumps back and forth between two moves; a decision that cannot be answered where the player stands is no longer announced as waiting; English and Polish now cover the answers given to events, promotions, family moves, the account movements, the forecast window and every save message (residents' spoken lines stay Turkish by design); contracts and certificates in the bag have English and Polish words; the message for a failed save names the menu button that exists; with "reduce motion" switched on the page no longer measures its own old layout; the falling leaves and the news box that covered the page are gone.
- **Unchanged:** rules, balance, texts of events, save format and save keys; every simulation module is byte-identical. No sound. New optional local key: `tariklab.boardworld.table` (view, detail, motion).
- **Art and data:** map data © OpenStreetMap contributors (ODbL 1.0), typeface Archivo (OFL 1.1), a subset of `three` 0.187.0 (MIT) in `public/vendor/three/`; buildings, landmarks, portraits and icons are drawn in code. Register rows A052 to A054, credits on `/credits.html` in three languages.
- **Proof:** `scripts/boardworld-table.test.mjs`, the new case "a phone shows one calm screen" in `scripts/boardworld-foundation-browser.mjs` (start and city screen in TR, EN and PL: number of controls, text size, contrast, no page scroll), the case "the start page leaves a window for the map on every phone" (seven phone windows, three languages, all six lives), the case "no button of the table lies under another part of the screen" (fifteen sizes, upright and sideways, three languages), the same screens in WebKit, every existing Boardworld unit and browser suite. Notes for maintainers: `docs/tc-sim-boardworld/BOARDWORLD_TABLE.md`.
- Native follow-up: yes, if Boardworld gets a standalone build (needs WebGL2 in the web view, or it shows the flat map).

## 2026-12-23 — ADDICTED v15.3: the result card as a moving GIF

- **What:** the result card of `public/games/addicted/index.html` gains `GIF olarak paylaş / indir`: a 3.2 second seamless loop at 1080x1350 in which the ending tableau lives, the thirty night boxes light up in order, the numbers settle and the logo flickers a little. The PNG card is unchanged (compared pixel by pixel for all twelve endings).
- **Endless night:** the same window and code make a card for a run or a record; no extra work is done unless the button is pressed.
- **Phone:** frames are drawn in short slices, compression runs in a background worker; progress is visible and can be cancelled. Without file sharing the GIF is downloaded, and if it cannot be made the PNG stays.
- **Size:** 0.9 to 1.5 MB for the endings, about 2.2 MB for the endless night.
- **Third party:** gifenc 1.0.3 (MIT, Matt DesLauriers) is vendored unmodified in `src/games/addicted/kutuphane/` and embedded with its licence text; nothing is loaded from the network.
- **Unchanged:** balance, save format, 18+ gate, support lines, silence. The card carries no dose, method or supply information.
- **Proof:** `python3 src/games/addicted/test/hepsi.py` with the new `test/v15d.py` (window and files, in Chrome and in WebKit), `node --test scripts/addicted.test.mjs scripts/silence.test.mjs`.
- Native follow-up: no.

## 2026-12-23 — ADDICTED v15.4: phone feel and worst-case data

- **Phone:** `public/games/addicted/index.html` no longer flashes grey on a tap; every control has its own pressed look instead. Hover styles apply only to a mouse, so a tapped button does not stay lit. Pulling down neither refreshes nor moves the page behind a window. The page can be zoomed with two fingers (`user-scalable=no` is gone), on the map too. Full heights follow the visible screen (`dvh`), and controls keep clear of the notch and the home bar.
- **Fixed with worst-case data:** on phones the money box covered part of the day box whenever salary and debt were shown together; the bottom bar touched the screen edge and broke its label in two at 360 to 393 px; a long unbroken name, the tabs and the skill list pushed the character window sideways at 320 px; the small pixel font drew Ü as U.
- **Street:** a vehicle that has passed its stop line now counts as inside the crossing, and vehicles see a crossing pedestrian in time. Twelve simulated hours without an overlap; before, a few seconds in every twenty minutes.
- **Held up, not touched:** the name field (already 16 px), escaping of names, big sums, empty lists, ending titles, the card and its GIF.
- **Unchanged:** balance, saves, texts, look on other screens (every element's box compared on fifteen screens at four sizes).
- **Proof:** `python3 src/games/addicted/test/hepsi.py` with the new `test/v15e.py`. What only a real phone can show is listed in `docs/addicted/README.md` and is not claimed here.
- Native follow-up: no.

## 2026-12-23 — Joint release of six waiting pull requests

- **Why:** six sessions shared one queue. Every merge made the other pull requests start their checks again, so none of them reached production. The owner asked for one pull request, one round of checks and one release.
- **What:** #497 (release guard), #496 (SOCIAL ENGINE check routing), #499 (Racon Manager street talk), #495 (SOCIAL ENGINE upgrade D), #489 (ADDICTED v15.5) and #486 (TC SIM: Boardworld table) merged unchanged. Each has its own entry in this ledger.
- **Settled by hand:** only records. Both sides' ledger entries are kept; Boardworld's asset register rows are A052 to A054 because HANEDANIAN's GIF encoder already holds A051; the notices name every typeface, library and map source.
- Native follow-up: no.

## 2026-12-23 — Release guard: a merge does not wait for checks its pull request already passed

- **Why:** ten production builds in a row were refused after 01:57 UTC. Nothing had failed; with six sessions sharing the runners, main's own checks took 22 to 44 minutes and the guard waits 15.
- **What:** `scripts/release-wait.mjs` (`testedTwin`) looks for the pull request head with the same Git tree as main. If the newest `ci`, `tc-job-start-outcome` and `boardworld-quality` runs of that head all passed, the build publishes at once. Otherwise it waits for main's own checks as before.
- **Still refused:** a moved main, a failed main check, another tree, a branch that was not up to date, a fork, a missing, failed or cancelled check. Main's own checks still run after every merge.
- **For every session:** a separate "publication note" pull request is no longer needed to publish a merge.
- Native follow-up: no.

## 2026-12-23 — ADDICTED v15.5: the height a phone really shows

- **Why:** the phone checks of v15.4 used the full screen (390x844). With Safari's bars and the portal header the game gets about 390x630, and about 844x300 sideways. Walking every screen at those sizes showed faults that the larger size had hidden.
- **Evening:** `public/games/addicted/index.html` scrolls the evening and conversation windows until the answers or the three decisions show; before, only the top edge of "Diren" was visible at 393x626 and nothing hinted at the rest. A window that goes on below now shows a small arrow (touch screens only). Picking another substance no longer throws the window back to its top.
- **Corrects v15.4:** `overscroll-behavior: contain` had also been set on inner lists. Chrome 144 and later apply it even when the list does not overflow, so a finger that started on a speech bubble could not scroll the window. It now sits only on the window itself.
- **Fixed:** scrolled text showed through under the pinned "Güne başla"; the mirror cut off the character's head in character creation, after a slip and in one event; the lost-cat notice was half off screen; the first-day guide covered part of the "Karamcık Apt." board; sideways, the joystick lay over the status box and the task list over the GİR button; a two-line quote touched its frame; "Müzisyen", the energy count and the trait labels broke in two at 360 px.
- **Notices:** a level-up notice waiting in the save came back after a reload.
- **Unchanged:** balance, save format, texts, everything on a mouse screen (every element's box compared on fifteen screens).
- **Publication of the earlier rounds:** v15.2 (#472) and v15.3 (#474) went live with #475 on 2026-12-23 at 00:04 UTC, v15.4 (#478) with #481 at 01:57 UTC; their own builds had been refused because the main checks ran past the 15-minute release budget.
- **Proof:** `python3 src/games/addicted/test/hepsi.py` with the new `test/v15f.py` (in Chrome and in WebKit); thirteen of its fourteen checks fail on v15.4. All 70 event windows were opened at 360x607 and 393x626.
- Native follow-up: no.

## 2026-12-23 — Racon Manager: living neighbourhood, drawn crew, new screens, crew fit and ten new stories

- **What:** `public/games/racon/` gets a new look on every screen. The six streets are one small 3D model that lives behind the whole page: people, traffic, boats, weather, dusk and night, street plates that name the owner. Each screen looks at its own corner of it; jobs and face-offs are played in the street where they happen; the start screens (menu, nickname on the shop sign, origin, first night) use the same block.
- **People:** every crew member, rival, shopkeeper and visitor has a drawn portrait that shows tiredness, injury, prison and the player's own rank. Crew cards, a full file per man, comparison and the best-suited jobs.
- **Rank ceremony and last page:** a new rank opens a full-screen moment with fireworks over the block and says what changed; victory and defeat have a proper closing page.
- **Rules:** crew fit (two skills per job) moves pay and trouble; street prices and required jobs grow; evidence fades, raids use it up, quiet weeks cool the file; envelopes cost more with rank and are limited; heavy jobs rest two weeks; reputation slows near the top; rivals keep up. Rank thresholds sit in one table that both the engine and the screen read.
- **Events and texts:** ten new story chains (34 in total), at most two new stories a week, readable echoes, sixteen petitions, more tea talk, orders and day lines; broken Turkish suffixes fixed; papers that need no decision fold into a neighbourhood newspaper; help rewritten.
- **Languages:** menu, help, ranks and all new controls in Turkish, English and Polish through `scripts/racon-dil/`. The remaining story and log texts follow in the next change. A Polish page could freeze when the lone word "Dolar" bounced between two translation layers; fixed for every game and pinned by a test.
- **Fallback:** without WebGL2 on a real graphics card, by choice, or after a lost context the plain street map is used (PixiJS or SVG, as before). The view choice is a local key, `tariklab::racon:gorunum`.
- **Unchanged:** the game's idea, characters, save kind `racon_v1`, the three slots and their keys; a save made by the previous version is a test fixture and plays on. No sound.
- **Third party:** three.js 0.187.0 and anime.js 5.1.0 (both MIT) as reproducible subsets built by `scripts/racon-vendor-build.mjs`; League Gothic and Courier Prime (SIL OFL 1.1). Register rows A047 to A050, `docs/ip/THIRD_PARTY_NOTICES.md`, credits page.
- **Proof:** `node --test scripts/racon-*.test.mjs`, `scripts/racon-longrun.mjs`, `scripts/racon-qa.mjs` (clicks through a whole game), the `racon-*-browser.mjs` scripts on source and build (plain map with PixiJS and SVG, living block, context loss, three languages, 320 to 1440 px). Maintenance notes: `docs/racon/YASAYAN-MAHALLE.md`.
- Native follow-up: yes, if Racon gets a standalone build (the living block needs WebGL2 in the web view, otherwise it shows the plain map).

## 2026-12-23 — Racon Manager: every text in English and Polish

- **What:** stories, papers, refusals, scene lines, tea talk, ledger lines, crew files, the plain map and the decision receipt are now translated; before, an English or Polish reader met Turkish in most papers. Names of people, streets and crews stay Turkish.
- **How:** one table, `scripts/racon-dil/*.tsv` (about 2,500 rows), feeds `public/games/racon/dil-en.json` and the Polish pack. One row can cover every form of a Turkish case ending.
- **Guard:** `scripts/racon-dil/kontrol.mjs` plays whole lives through every screen in both languages and lists what is left; a short version runs in `scripts/racon-dil.test.mjs`.
- **Turkish texts:** raw story ids no longer show in a crew file or the blood feud list; a leftover real district name became the fictional street; the shopkeeper's mood, the police note and the weekly coffeehouse visit read naturally. Saves from before keep their old sentences, which are still translated.
- **Phone:** the street news card is one line under the top bar and no longer covers the screen title.
- **Shared files:** 28 Racon-only sentences left the site dictionary (`tlab-i18n.js`, `deep-en-final.js` and its portal copy); the Racon table answers for them now.
- **Unchanged:** rules, balance, save format, story choices.
- **Proof:** `node --test scripts/racon-*.test.mjs`, `node scripts/racon-dil/kontrol.mjs`, `scripts/racon-language-browser.mjs` on source and build.
- Native follow-up: no.

## 2026-12-23 — Racon Manager: the living map under a real pointer, tablets and short laptop screens

- **Map:** the page body lay over the living block and swallowed every click, drag and wheel on it; only the keyboard and the panels worked. The body now lets the pointer through and only the panels take it. A slow device no longer loses a tap, and losing the finger half-way no longer throws.
- **Street plates:** they make room for the screen title, its line of help and for each other in every camera position, also the small plates of streets outside the frame.
- **Sideways:** the page can no longer be pushed sideways by the panel that waits beside the screen.
- **Tablets and narrow windows:** crew cards stand three or four in a row on an upright tablet, the save slot shows the whole face, the header parts never overlap between 901 and 1060 px, the side menu fits without scrolling on screens lower than 820 px, and a chosen map button stays visibly chosen under the mouse.
- **Small things a robot player with a finger found:** last week's unused "Haftanın hazırlığı" paper now lapses with its week (it piled up and several could be used on one day); the calendar opens the next thing that waits; a stamp never covers a paper's title; a dead man is no longer marked as sulking; on a phone the street news waits for the new-week notice.
- **Rank ceremony:** a rank won at the end of a job was swallowed by the job's own "Tamam"; it now waits and opens after the job's page. On phones the whole ceremony fits above its button.
- **Job tickets:** a closed "İş günü" writes its reason on its own line instead of squeezing the crew's names into one word per line; pressure on the receipt is green only when it falls; job names are written in sentence case.
- **Phone header:** six figures in the till, a full file and "Sahne sürüyor" no longer run under the "İlerlet" button on phones from 320 px up; the narrowest phones read "DOSYA 46%" instead of the ring. People on the street stay quiet while the news line or the new-week notice is up, so a speech bubble no longer covers it.
- **In the portal:** the site's film overlays (dark edges and grain) no longer lie over Racon's frame; they dimmed its buttons in the corners. Same exception as Boardworld, in `src/styles.css`.
- **Late game:** the side menu with its three extra screens fits as well; "Çoklu mahalle" is called "Semtler" (it did not fit the phone menu); an empty desk says so and offers a job or the map.
- **Life screen:** when both errands were used, the long reason under every button left one letter per line for the errand's name; the reason now stands once at the top and a button never takes more than two fifths of a row.
- **English and Polish:** nine reasons and notices that only closed buttons show and two words on the plain map were still Turkish; an English count of one is singular ("1 job queued"). A test now reads every such sentence from the code.
- **Unchanged:** other rules, balance, texts, saves.
- **Proof:** `racon-map-browser.mjs` now uses a real pointer and touch on the living block; `racon-quality-browser.mjs` checks on every screen that nothing lies on top of a control, and the header at nine widths. Both fail on the previous version.
- Native follow-up: no.

## 2026-12-23 — Racon Manager: street talk keeps off the words and fits the day

- **Speech bubbles:** on a phone most of them lay on the header or the screen title, and at the right edge they shrank to one word per line. The block now offers a place only where a bubble of the biggest size covers no word, header part or street plate; the bubble may step aside while its tail keeps pointing at the speaker. When the view moves, the talk ends.
- **What they say:** "Yarın Cuma, alacaklılar kapıya dayanır" is said on Thursdays only; the two lines about rain follow the rain that is drawn on the block (`#app[data-hava]`) instead of their own dice. Twelve English and Polish lines are shorter, so every line fits two rows.
- **Unchanged:** rules, balance, saves, and the shared street layer of the other games.
- **Proof:** `racon-map-browser.mjs` lets people talk on three screens at two sizes and fails when a bubble covers something (it fails on the previous version); a unit test keeps the lines short, the weekday and the rain honest.
- Native follow-up: no.

## 2026-12-23 — Racon Manager: the coloured edge belongs to a day in play

- **What:** the red pulse at the screen edges (hot file, broken racon, empty till) and the golden glow (respect, renown) also showed on the start screen, in a rank ceremony and on the last page. They now show only while a day is played.
- **Unchanged:** rules, balance, texts, saves, how the edge looks during play, and the shared street layer of the other games.
- **Proof:** a unit test reads the profile in all six screen states and fails on the previous version; the start screen, play, the ceremony and the last page were looked at in a browser at desktop and phone size, before and after.

## 2026-12-23 — SOCIAL ENGINE: made for a phone (upgrade, stage A)

- **What:** the interface of `/oyna/social-engine` is rebuilt for a finger; the simulation, its saves and the address are unchanged.
- **Controls:** a thumb stick, one large button that names what it will do (talk, sit, enter), five icons along the bottom, a corner map that opens into the whole district. Tapping a neighbour, a bench or a shop front walks there and does it. Pinching zooms.
- **Starting:** the character is made in six short steps, and "Rastgele başla" starts a life with one tap.
- **Fit:** safe areas, dynamic viewport height, 16 px inputs, hover only for a mouse, no tap flash or pull-to-refresh; the page can still be zoomed. The way back in the page's own strip is 44 px on touch screens.
- **Fixed:** W/A/S/D walked diagonally (a leftover of the old isometric view); walking to a cramped spot never ended; the Thursday meeting was held on Fridays; goods in the back room no longer carry quantities or methods in their names.
- **Proof:** `scripts/social-engine/phone.mjs` (run by the bot) measures every screen at six phone sizes; `node scripts/social-engine/bot.mjs`.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: a real pixel-art street (upgrade, stage B)

- **What:** the drawing layer of `/oyna/social-engine` is rewritten; rules, saves, controls and the address are unchanged.
- **Look:** people, houses, trees, furniture, the tram and the ferry are drawn pixel by pixel with a dark outline, one light from the upper left and small palettes, made once and stamped from a cache. Every building has its own colour, one large sign in a Turkish pixel alphabet and a marked entrance; signs never overlap.
- **Light:** warm days, violet nights with neon; shop windows and signs keep their own light. Indoors the street darkens and the room fills the screen. The player has a bright outline and an arrow in every light.
- **Speed:** on a machine without a graphics card the desktop frame went from 39 to 17 ms, and from 170 to 35 ms with a four-times slower CPU.
- **Proof:** `tests/picture.test.ts`; the bot checks that the page canvas really is whole pixels.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: a first day that is played, not read (upgrade, stage C)

- **What:** the welcome page of `/oyna/social-engine` is gone. A new life opens with a knock at the door: the landlady speaks first, her pot goes to the tea house, a stranger offers an envelope, and the grocer's story follows. Each step is somebody to talk to and something to decide.
- **Guidance:** the next thing to do is shown as lights on the pavement, an arrow over the person or place, an arrow at the edge of the screen and a mark on both maps. The card (or `G`) walks there. It can be switched off in the pause menu.
- **Interface:** four needs as four small pictures; one that becomes critical turns into a red notice that leads to its remedy. Notebook, bag, life and skills are six pages of one book; three buttons along the bottom.
- **Saves:** unchanged format; older lives open as before and simply have no first morning.
- **Proof:** `tests/opening.test.ts` (every path through the morning, the guide for every goal), and `scripts/social-engine/eyes.mjs`, run by the bot: a player that reads no text finishes the first day's goals from the marks alone.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: everything that happens is seen and heard (upgrade, stage D)

- **What:** steps, doors, coins, dice, blows, levels, sleep and death in `/oyna/social-engine` each have a small picture and a sound made in the browser, at the same moment (`ui/feel.ts`, `render/fx.ts`, `ui/die.ts`). Rules, saves and the address are unchanged.
- **People:** whoever speaks changes expression with the words and has a voice of their own.
- **Street:** wet ground mirrors neon and lamps; lightning in a storm; footprints in the snow.
- **Motion:** menus and the HUD move only `transform` and `opacity`; "reduce motion" is respected everywhere.
- **Proof:** `tests/feel.test.ts`; `scripts/social-engine/moments.mjs`, run by the bot.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: a telephone, wheels, a home, clothes, a crew and what the street says (upgrade, stage E)

- **What:** six systems that lean on each other: a telephone (contacts, messages, calls, jobs, bank, map), vehicles that are really driven, furniture that is placed and matters, clothes that are noticed, a crew with corners to hold, neighbours with purposes and memories of their own. Five new stories in sixteen scenes.
- **Saves:** version 11. Versions 9 and 10 open and are given whatever came later.
- **Determinism:** everything new draws from a second stream (`w.rng2`); a seed lives the same days in the old systems as before.
- **Proof:** `phone`, `wheels`, `home`, `crew` and `gossip` tests; `road.mjs`, `flat.mjs` and `crew.mjs`, run by the bot.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: five ways of living, measured (upgrade, stage F)

- **What:** bots live 180 days as an honest worker, a trader, a thief, a gambler and a mixture; the numbers are in `docs/social-engine/BALANCE.md` and `scripts/social-engine/balance.mjs` draws them again.
- **Changed:** crime earns about twice as fast in the first two weeks and is paid for afterwards; hunger and neglect lead to hospital and not to the grave; small kindnesses carry a name only so far.
- **New:** Elden, a second-hand trade on the telephone: advertisements, faults, haggling, mending, selling again.
- **Proof:** `tests/balance.test.ts`, `tests/loops.test.ts` (no money without risk, time or work), `scripts/social-engine/elden.mjs`.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: a life on one card, and in three seconds (upgrade, stage G)

- **What:** "Bir ömür Daramcık", a picture of 1080 by 1350 with the street, the friends and what is told of a life, and a film of it as a GIF under 2 MB; photo mode can hand over a moving picture too. A telephone opens its own share sheet, a desk downloads.
- **Package:** `gifenc` 1.0.3 (MIT), pinned, bundled into its own file and fetched only when a GIF is asked for; notice in `public/games/social-engine/LICENSES.txt`.
- **Proof:** `tests/legend.test.ts`, `scripts/social-engine/share.mjs`.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: what cannot be lost, and what cannot be broken (upgrade, stage H)

- **What:** names of 1 to 40 signs in any script, sums of any size, full and empty lists: every screen is measured with the worst of them at seven sizes. Turkish endings follow how a name is said.
- **Saves:** a full, closed or damaged store is recognised and said in words; a life can be put in a file and opened on another device; a new life never writes over the last one while there is a slot to move it to; the life is written down when the page is put away.
- **Browsers:** the same checks run from the title page to the last card in Chromium, WebKit and Firefox (`scripts/social-engine/tour.mjs`).
- **Drawn again:** the portraits of the women of Daramcık; names over people's heads no longer cover each other.
- Native follow-up: no.

## 2026-12-23 — Son Köy Manager: the village itself is on the screen, and its name is Dalıyarak

- **What:** the game opened like a form; now it is played from inside the village. The village fills the screen, in the menu, in the setup and behind every paper, and it follows the numbers: a house is twelve people of one group, dark windows are people who left, empty roofs give way after some months, new houses rise at the edge, buildings show their condition, investors build what they promised. Seasons, weather and the hour of the day come from the month and the field capacity. Everything is built by code; there is no image file and no model file.
- **In 3D, with cinema light:** a valley with 113 houses, 13 buildings, a stream, fields, woods, mountains, people, animals and traffic, drawn by the game's own WebGL2 engine (`public/games/son-kasaba/world/`, no library). The camera flies to what a page is about and to every building; the player can turn, tilt and zoom, and "Manzara" puts all papers aside. A weaker card gets fewer trees, smaller shadows and fewer points by itself. Without a card, or when it is lost, the painted village (`village/painting.js`) takes over and the game goes on.
- **A new desk:** dark glass over the village. Month, people, money and capacity stand first, then the goal with the row of 24 months, then the papers. The camera keeps the village in the part of the screen the papers leave free. On phones the papers are a sheet with three heights.
- **Decisions can be seen:** a repair brings a crew and dust to the building, a festival throws coloured paper, and the change stands over the roof for a moment ("Yol +22").
- **First month:** three short steps show a new player the way.
- **Start screen:** shows today's village and then the same village after 24 months twice, once with nobody at work and once with somebody who stays. Both are real campaigns played with the game's own rules. With a save, it shows the player's own village.
- **Play from the map:** a pin on every building opens its sheet; people who ask for something stand at their own door with a speech balloon. Closing a month brings one short night. Twelve portraits, line icons and a road sign replace emoji and letter tiles.
- **Album and "24 ayda köyüm":** the save keeps one short line per month (`state.album`, about 2 KB in all); a slider leafs back through the village, and gifenc 1.0.3 writes a GIF of the campaign on the player's own device (480x600, under 2 MB, 17 s). It works in the middle of a campaign as well.
- **Name:** the village is Dalıyarak in the game, in the talk of its people and in the portal's "right now" line (three languages). A village the player named keeps its name.
- **One press, one month:** a double tap on "Ayı kapat" closed two months whenever the device was busy, because the guard looked at the moment a press was handled. It now looks at the moment it was made: a press counts for the page the player saw.
- **Honest numbers:** an investor's card showed another effect on village identity than the signature had; card and signature now read one function. Endings name their reasons in plain words. The help page tells the capacity rules that are really in force.
- **English and Polish:** all names, events, helps, balloons and signs have their translation; a test plays 24 campaigns and fails on a sentence without Polish.
- **In the portal:** the site's film overlays (dark edges and grain) no longer lie over this game's frame. Same exception as Racon and Boardworld, in `src/styles.css`.
- **Shared files:** `shared/canlilik/son-kasaba.js` keeps only the number chips, the coins and the breathing month button; the village has its own life now. The old `scene.svg` is gone.
- **Unchanged:** rules, balance, months, endings, save slots. Old saves open and are recorded from that day on.
- **Proof:** `node --test scripts/son-koy-manzara.test.mjs scripts/son-kasaba.test.mjs`; `scripts/son-kasaba-browser.mjs` (inside `scripts/sitewide-responsive.mjs`) plays a whole campaign in Turkish and English, reaches every pin and reads every balloon at three sizes, opens the 3D village where the machine can draw it and takes the card away in the middle of the game, presses twice on a slowed-down device, leafs through the album and reads the finished GIF back with the browser's decoder. Module notes: `docs/son-kasaba/IMPLEMENTATION.md`.
- Native follow-up: yes, if the game gets a standalone build (WebGL2 with half-float targets for the 3D village, the painter works without; the film needs a share or a save path).

## 2026-12-23 — SOCIAL ENGINE: played from the title page to the last card, and what that turned up

- **Out of reach:** with Safari's own bars showing, the character card outgrew an iPhone's screen and its "İleri" button lay below the fold. The card keeps to the screen now and its middle scrolls. `phone.mjs` measures two more sizes and fails when a button cannot be got to.
- **Pressing for ever:** asking one neighbour the same thing made a friend of them in a morning; paying in and drawing out taught endlessly; cats, tea and food gave spirits and strength without limit. Each has its limit for a day, and `tests/loops.test.ts` presses everything thirty times.
- **A late guest** is no longer the player's fault: whoever is asked round sets out in time for the way they have, writes when late, and is waited for from the moment they sit down.
- **The big button** leads on to the goal after a talk or with a full bucket, instead of offering the same thing again; a goal in progress is not swapped for another.
- **Clothes** carry a name: whoever speaks to the player first each day takes the measure of them. All six systems of stage E now touch money, a name, time and at least two others; `tests/ties.test.ts` plays every tie.
- **Reads better:** traits and attributes say what they do, a roll's outcome stands on a plate of its own, a neighbour one has fallen out with is no longer "just met".
- **Looks tidier:** the pause menu is made of equal buttons in even rows; on a phone the street's name and the arrow to the goal keep clear of the cards.
- **Measured:** five ways of living, two hundred seeds each, half a year (`docs/social-engine/BALANCE.md`), on ten machines at once: `.github/workflows/social-engine-balance.yml`, started by hand only. 772 of the lives were played on a second machine as well and came out the same to the last kuruş.
- **Saves:** unchanged format (version 11); versions 9 and 10 open.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: the first minute on a phone, seen on the live page

- **Arrow:** the arrow to the goal no longer lies over what is being said or over the first hint; on a short screen with many cards it could come out on the side the goal is not on. Its place is worked out in `ui/way.ts` now, with a test on seven sizes of screen.
- **Big button:** while the player walks by themselves it always says "Dur". Before, a scooter that was walked past turned it into "Zorla", and a thumb landed on the page of dark deeds.
- **Creator:** the words that say a trait is missing are no longer half under the buttons when Safari's bars are showing.
- **Names of streets** keep clear of the cards from the first morning on; "selamlaşıyorsunuz" became "tanıdık", which fits beside a name.
- **Proof:** `scripts/social-engine/phone.mjs` looks for each of these and fails on the previous build.
- **Unchanged:** rules, balance, saves.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: seven blocks with names behind the street

- **What:** the row of houses behind the main street has seven named blocks now (names chosen by the owner). Each has its board over the door, lit at night, and a flat for sale at the estate agent's that can be bought, moved into, let and sold. One goes in through the house in front; the player's address reads as the block's own name.
- **Unchanged:** rents, the flats that were for sale before, saves.
- **Proof:** `tests/sim.test.ts` buys, moves into, sleeps in and sells every one; `tests/picture.test.ts` looks for the boards.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: the whole plan written down (documents only)

- **What:** `docs/social-engine/YOL_HARITASI.md` opens with a one-look summary now: where the work stands, what each package still lacks, how a new session starts. The new `docs/social-engine/PAKETLER.md` holds the detailed plan of every package from D1 to W8: what the player lives through, rules, numbers, places on the map, which code of TC SIM and Boardworld to read, how it is proved, and the sources for Turkish law, wages and prices.
- **Owner's decision recorded:** the game is a blend of the games that inspired it, TC SIM and Boardworld above all; Daramcık first, complete, then the districts of İstanbul, then other cities. The look stays.
- **Unchanged:** the game itself; nothing in `public/` or `src/` is touched.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: time and order (package D1)

- **What:** the player sets up a daily routine once (when to get up and go to bed, work, food, sport, free time, what to do about invitations) and the character lives it. "Yarına", "haftaya" and "aya" let the days go by for real; the page can be stopped at any time. When something matters (a message, an invitation, a raid, a bill, the rent, illness, a hearing, a debt, a fight) time stands still, says why in one sentence and takes the player there. A new agenda holds promises, which can be put off, bargained over, called off or broken, and each is remembered. A few sentences tell what the time that went by was like.
- **Where:** a press on the clock, or N; "Ajanda" and "Zaman" on the telephone. Closed on the first day, offered by itself on the second morning.
- **Rules:** nothing is reckoned in a shorter way. The routine uses the same doors as the player's hand, and a week it lived can be pressed again by hand and ends in the same world.
- **Also:** neighbours find the shortest way, always, and faster; Tab goes round inside an open page instead of closing it; the goal's arrow keeps off the button at a desk; the water is still shown as the place to fish while Kaptan is away from his stall.
- **Unchanged:** the look, the opening and the first day, the save version (11); saves of versions 9, 10 and 11 open and go on.
- **Proof:** `tests/time.test.ts`, `tests/watcher.ts` (200 lives, nothing missed), `scripts/social-engine/time.mjs` (a week in under five seconds on a processor slowed down four times), `docs/social-engine/BALANCE.md`.

## 2026-12-23 — Apartman: a year as the building's manager

- **Why:** the desk was a dashboard of three cards and a grid of boxes under a small 3D map. The game is about neighbours, so every screen is now a place in one expensive old block: a story at the door, a wall of portrait doorbells, a ledger on good paper, a group chat, a green marble hall for the meeting, a fashion magazine for a wall newspaper and a school report card.
- **Names over the door:** Otuzbirler, Döllük, Yaraklı, Dalıyarak, Domalan, Yarakaltı, Götaltı and Daramcık, or the player's own sign. The chosen one hangs on the façade, the gable, the estate gate, the hall, the chat, the masthead and the report card; the others hang on the neighbouring blocks. The ten-block estate fills up with five plain names.
- **A week:** a story at the door (95 written ones with a mirror in English, 17 new seasonal events), three evenings (a file, a doorstep, a night round with 37 scenes), one meeting, then the stair light goes out and the Sunday paper tells what happened. Every matter has its own answers instead of the same five; tea, promises, instalments, persuasion, emergency powers, maintenance contracts, a rival who collects signatures, an extraordinary assembly and season goals are new.
- **The vote is honest:** the forecast on screen and the vote are the same function. Known hands, guesses and riddles are drawn differently, and everybody gives a reason.
- **Neighbours:** sixteen portraits with four moods, sculpted and lit in code (`scripts/apartman-studyo/`), a line for every mood, habits that show in their votes, and an ending for each at the end of the year.
- **3D estate:** rebuilt as a lit block at dusk: rooms behind the windows, laundry, flower pots and air conditioners on the balconies, seven kinds of weather, four seasons, wear that follows the building's condition. Evenings turn the sky to night, the night round is played with a torch. Marble, brass, glass and wet asphalt mirror the estate, streets with shops, trees and lamps surround it. It draws in 9 calls on low quality and 19 with mirrored ground and glow (the old map: 126 to 200); quality steps down by itself on weak devices, and the 2D plan stays as an option and as the fallback.
- **Decisions stay visible:** fourteen of them put something on the 3D estate (scaffolding and then a clean front, solar panels, a cat house, goalposts, a parcel locker, a charging point, a tree that grows); the camera goes to look once, the ledger lists them, the chat talks about them.
- **Two stories nobody had met:** the redevelopment pair never opened, because the estate's label sat where the shared engine expects the phase; they open between weeks 8 and 19 now. Stories about the ballot or the cold wait for the right weeks, and eight spelling slips in the old Turkish are corrected.
- **Sharing:** the front page and the report card as pictures, the year's covers as a GIF (gifenc, loaded only when asked for).
- **Languages:** all new text in TR, EN and PL; the 95 stories were Turkish for English readers and are translated now.
- **In the portal:** the film overlays (dark edges and grain) no longer lie over this game's frame, and the empty second bar is gone there: its two buttons moved onto the desk. The card, the credits and the help line describe the new game.
- **Nothing on top of anything:** map pins step aside for the map's buttons, and the shared news card may be kept inside one part of the page (`pulse.area` in `games/shared/canlilik/motor.js`; only Apartman uses it).
- **Liveliness layer:** the page-wide stars, fireflies and rain are gone (the 3D scene has its own weather); voices come out of the lit windows and the card's lines are new.
- **Saves:** same keys and version; older saves open in Daramcık, keep week, cash, trust, repairs and open matters, and an ended one gets its report card.
- **New files served:** two OFL typefaces (207 KB) in `public/games/apartman/yazi/`, portraits and rooms in `public/games/apartman/gorsel/` (2.6 MB in 131 files; 64 small prints of 746 KB are fetched one by one after the menu stands, the large ones when needed), `public/vendor/gifenc/`, a rebuilt three.js subset (536 KB; it was 552 KB).
- **Unchanged:** the shared engine (`next-wave.js`), every other game, routes, no sound.
- **Proof:** `scripts/apartman-yonetim.test.mjs` (rules, votes, names, three languages, every screen as markup, whole years at 2, 4 and 10 blocks), `wave1-decision-browser.mjs` (42 scenarios; it now puts the newspaper away), `canlilik-haber-browser.mjs`; design note in `docs/apartman/08_YEAR_OF_THE_MANAGER.md`.
- Native follow-up: yes — rules, texts, portraits and the screen objects, when native work resumes.

## 2026-12-23 — Apartman: a room behind every door
- Web change: each of the sixteen neighbours has a room of their own behind the door (built in code in `scripts/apartman-studyo/odalar.py`, rendered with Cycles, 326 KB together, only the opened one is fetched at once). Tea now tells a story: six short chapters per council member (`cay.js`), in order, with progress shown at the door.
- Bug fixes: the ballot forecast ignored how tired people are of the same kind of answer, so a bar with green guesses could end 1–13; the bar now knows and the card says so. The unanimous headline claimed “first time since 1987” several times a year. The late charge on debts was a choice nobody could want: whoever trusts the manager now pays half and resumes paying. A second year's report card counted the first year's work again and its button always said “second year”. The roof carried a dark band by day. Escape closes the weekly paper and closed windows return the focus.
- Content: 56 new group threads (small talk is not repeated within a year), 41 new headline sheets, picked so an unused one comes first.
- Look: small Bodoni uses its text cut, night sounds sit on dark plates, unselected name plates are lacquer with brass letters, noon has a blue sky and brass gable letters, upright tablets get a two-page paper.
- Saves: same version and namespace; optional fields added to `apt` (`sohbet`, `yilBasi.istat`, `yilBasi.yama`, `sonKapi.b`), group log kept to 120 lines. Older saves load unchanged.

## 2026-12-23 — Çete Savaşları: the whole look, one screen, and an atlas of İstanbul

- **One screen:** the page was up to 5.7 screens long on a phone. Now the bar with your figures, the map, the cards of the open tab and the seven tabs always stand on one screen; nothing scrolls but a card that has more to say, and it fades at its edge while it does. All seven tab names are written out at every width from 320 px.
- **The map:** a political atlas of İstanbul in one flat style at every distance: districts of the city in quiet tones, the four districts of the game in strong colours, sea with depth lines, a few signs for places everybody knows. As many quarters of a district wear the player's colour as his share in the save; the rest is ruled in the rival's colour, the quarter in between wears both, and a bright line marks the front. The name of each district says the share in words and on a small coat of arms, so nothing depends on colour alone. A job shows its way through the city; pressing a district on any tab opens its card in the street. Plain 2D canvas, no library; a map that stands still costs nothing.
- **Look:** blued steel for the bar and the tabs, dark metal cards, Mona Sans and Kolker Brush served from the site, drawn portraits for all people of the game and drawings for every weapon, vest, car, luxury item, building and pastime. Six colours to choose from; the choice is kept beside the save (`cete-renk:<slot>`), never in it.
- **Sideways phones, tablets and wide screens** have layouts of their own; the ledger stands open on wide screens.
- **English:** the ledger, crew names and roles, rivals' titles, three contracts and the investment hints were still Turkish in the English game. They are now put into English as they are shown (`src/game/cete-en-log.ts`, `src/lib/i18n-phrases.ts`), the way Polish already was; what the save holds stays as it was.
- **Calm figures:** the income that trickles in every ten minutes no longer throws up a chip and coins; what an action brings or costs still does. Danger lies over the map alone and no longer greys the whole screen.
- **Second round, screen by screen:** the city keeps room below the clock on phones 611 to 740 px high (a common Android with the bars of its browser), and the first steps are a slim band there; the clock is back on a phone held sideways and the cards fill their side; a player in a holding cell sees the cell on the map instead of the clinic; the season score has thousands separators; long windows fade out where there is more to read; the Polish names of the four gauges no longer wrap or touch.
- **Unchanged:** jobs, rules, prices, people, events, Turkish and Polish texts, saves and slots. The engine in `src/game/` was not touched; only the generated map data, the English ledger and tests were added there.
- **Data and rights:** the map is simplified from OpenStreetMap (ODbL 1.0), with the attribution on the map, under Detay and in the credits; `docs/ip/ASSET_REGISTER.csv` A064-A067. The offline copy now keeps the game's fonts as well.
- **Proof:** `src/game/cete-atlas.test.ts` (every job has a place and a way, quarters add up to the share, a drawing for everything), `scripts/cete-map-browser.mjs` in Chromium, Firefox and WebKit (names never cover each other, a sign or a mark; pressing a district; no drawing while nothing happens), `scripts/cete-scroll-regression.mjs` rewritten for the one-screen frame, and the existing Çete browser checks on the built site.
- Native follow-up: no.

## 2026-12-23 — SOCIAL ENGINE: a wage (package D2)

- **What:** ten posts one can be taken on at, in nine trades and with twenty-five rungs: the restaurant, the bakery, the hardware shop, an accountant's office, the grocer's, the night club's door, the municipality, the chemist's, and a warehouse and a call centre across the water that the ferry goes to. A post is found in a card in the window, on the telephone or through a friend; it is asked about in an interview that stands in the agenda; the first two months are a trial. Wages come on the fifth. Now and then something comes up at work and is answered with a roll. The boss's opinion decides who is let go and who is asked about the chair above. Leave, notice, severance, the unemployment fund and a pension go by the Turkish rules of 2017. Work off the books pays a little more and counts for nothing; it can be put right or reported.
- **Where:** "İş Kapısı" on the telephone has three pages now (Günlük, Kadrolu, İşim); the card at the top left calls to work.
- **Rules:** odd jobs fill up: after the fourth of a day they pay less, winter pays less, and one shopkeeper has two errands a week at most. A payslip counts at the bank, at the chemist's and with a landlord. The day's routine is set by the post and given back when it ends.
- **Also:** a stop that comes up under a finger on its way to "Dur" is not answered by it; the site's band for a new day no longer lies over an open page; a talk is not broken by an errand that runs out in the middle of it.
- **Unchanged:** the look, the first day, the save version (11); older saves open out of work with nothing paid in.
- **Proof:** `tests/career.test.ts`, `tests/watcher.ts` (ten kinds of life), `scripts/social-engine/career.mjs` (a day in every post, every moment on the smallest screens), `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-23 — TC SIM: a home you can see, a film camera, plain words

- **Look:** the main screen is the home itself, a 3D room built in code that fills the page. It changes with the decade (1980s to the 2020s), with the home the player lives in and with what they own; the family sits in it, ages in it and is missing from it. A film camera pass (bloom, soft focus, colour grade, dust in the light) lies over it. Around it one dark glass interface: Archivo for every word, Besley only on the wall calendar, whose leaf ends the week.
- **Every screen:** five areas in a rail (a bar on phones), everything else in one menu drawer with search; stories open full screen in the place where they happen, with the portrait of the person who speaks; weekly decisions are cards with a picture and effect labels; a yearly page and a life album. Long lists (jobs, schools, people) open in place and keep their search box.
- **Pictures of things:** 80 small photographs of models built in code (`scripts/tc-sim-resim/`, 269 KB in all) stand on every shop item, job, school, business, car and weekly card; a weekly card about a person shows that person. The character page shows the player as a whole figure. Cars in the street are generic shapes without badges; the player's own car stands at the kerb.
- **Screens rebuilt around their subject:** money (what you own on one line, the account beside it), saves (a card per life with home, face, age and cash), settings, calendar, goals, city map, bank, inbox (a repeated line is told once with how often it happened).
- **Places:** lit shop windows, windows of flats and a street lamp at night; shop shelves with cartons, bottles, tins and jars; an eye chart and a trolley in the hospital; an arch and strands of light in the wedding hall; a drying hood at the hairdresser. People blink, shift their weight and use their hands; long hair and beards have a body.
- **Bugs found by playing and fixed:** (1) money lent to a friend counted as the player's own debt and could never come back in years before the phone story exists; it can now be asked for or let go from the money page. (2) A loan overdue by hundreds of weeks hid every other urgent matter. (3) Sums in diary lines, letters and offers were shown in the game's inner unit while the account beside them showed the money of the year ("Tips: 80 TL" next to +368 TL); both now show the same sum. (4) Goals named "10.000 TL" while the bar measured another sum. (5) Replies after an action, consequence notes and the diary stayed Turkish for English and Polish readers.
- **Buildings have names:** Otuzbirler, Döllük, Yaraklı, Dalıyarak, Domalan, Yarakaltı and Götaltı, on every flat that can be bought or rented, in the header once the player lives there and on the plates in the street scene. The name follows from the neighbourhood or the week of the purchase; saves hold nothing new.
- **Rules that changed (small, on purpose):** family members grow old and die at a believable age and the dead no longer speak; a repeatable story comes back less often each time; stories wait while the player is in the army or in custody and keep to their decade; nobody over 63 is asked why they have no job; women are not called up.
- **"A month forward":** stops at any story, at critical health and at an empty purse, and now also when an offer with a deadline opens (call-up, wedding envelope, debt file, rent rise, child care, health note). Compared week by week over 51,911 decisions: about 1,300 such offers were passed over before, none now.
- **Balance, measured with the game's own rules, 60 lives each, median:** only pressing the calendar: dies at 74 with 316 thousand, health 2, critical in 97% of the weeks. Always the best-paid choice: 75, 3.92 million, critical in 99% of the weeks. Careful play: 96, 2.51 million, health 100. The economy was not touched.
- **3D cost:** about 118 draw calls and 240 thousand triangles per frame on a phone-sized home with three people (356 calls before each person was joined into one mesh). Opening and closing the home 30 times leaves geometries at 44 and textures at 50; building and tearing it down 30 times leaves one canvas. JavaScript takes 2 to 8 ms of a frame. The GPU time on a real phone was not measured.
- **Without 3D:** a missing library, no WebGL 2 or a lost context shows a still picture of the same room and the game goes on. A slow device first gets fewer pixels, then a plainer camera, then the still picture, by itself.
- **Languages:** Turkish, English and Polish. About 1,200 lines were added; twelve lives of 260 weeks (55,245 written lines) leave none in Turkish for the other two. A row of `public/i18n/tc-sim.js` can now hold a name (`{0*}`), and a reply made of several sentences is read sentence by sentence.
- **Unchanged:** save format 6 and its three slots (older lives open as they are; two short lists are kept in the free `flags` part from now on: one line per year for the life album, and how often a story was told), prices, wages, loans, sources and dates, the DEVLET and Boardworld games.
- **Third party:** three.js 0.187.0 subset (`scripts/tcsim-three-vendor.mjs`), Archivo and Besley (SIL OFL 1.1), Phosphor Icons (MIT); register rows A055 to A058, credits page in three languages.
- **Proof:** `node --test scripts/tc-sim*.test.mjs`; `scripts/tc-sim-ev.test.mjs` is new. The browser suites follow the new menu, the folds and the full-page room; none of their checks was dropped. Overflow is measured on `/games/tc-sim/index.html` at 320, 390, 844x390, 1024 and 1440 px in three languages with a 40-letter name and the largest sums.
- Native follow-up: yes, if TC SIM gets a standalone build (the home needs WebGL 2 in the web view, otherwise it shows the still pictures).

## 2026-12-24 — Joint release of four waiting games

- **What:** TC SIM (#513), Son Köy Manager (#510), Apartman (`feat/apartman-karar-gecesi`) and Çete Savaşları (`cete/opus-5-6-gece-istanbul`) go out in one pull request, on top of SOCIAL ENGINE's D2. Each game's own entry above is unchanged.
- **Joined by hand:** only shared records met: the asset register (rows of the last three games renumbered to A059-A067; Son Köy Manager and Apartman share one gifenc row, A060), the third-party notices, the credits page in three languages, this ledger and the film-overlay exceptions in `src/styles.css`. `games/shared/canlilik/motor.js` keeps both new options, `pulse.area` (Apartman) and `pulse.inside` (Çete Savaşları); a profile that names neither behaves as before.
- **Left out:** compiled Python caches of the Apartman studio scripts.
- **Apartman without a graphics card:** the first frame of the estate took more than eight seconds where the browser draws in software, and the menu did not answer. Such a machine now opens with the marble hall behind the menu and the 2D plan in the game; "3D" is one press away and the wish is remembered. Everybody else sees the 3D estate as before. A page under eight frames a second steps its picture quality down at once.
- **Apartman labels:** the names of the building's systems no longer lie over the figures at the top of the map (1280 px wide windows, phones held sideways).
- **Çete receipt test:** it compares the save written just before a job with the one the job writes (the game's clock used to tick between two reads) and runs its cells two at a time; every check stays.
- Native follow-up: see each game's entry.

## 2026-12-24 — SOCIAL ENGINE: school and the army (package D3)

- **What:** ten ways to learn something: secondary school for grown-ups, three evening courses, a master's paper earned at work, the examination for the public service, a two-year degree, a university by day and by night, and one from a distance. One enrols on the telephone, goes to the lessons or reads at home, sits the examination at the end of a term and hangs the paper on the wall; the paper opens a post, lets one start it higher and shortens the way up. Men in their twenties are called up as they were in 2017: a letter, a postponement or a day to leave, twelve months (six with a degree, six for everybody from June 2019) in which something comes up about once a month, and the way back, with the rent, the debts and whoever said they would wait going on meanwhile. In the autumn of 2018 and from June 2019 one can pay for all but a few weeks of it.
- **Where:** "Okul" on the telephone (the thirteenth page); the lessons and the day to leave call from the card at the top left, stand in the agenda and are kept by the daily routine. The creator asks whether the character is a woman or a man; a life begun before that is asked once.
- **Also:** an interview is set at an hour when whoever has a post already can come; pension age is 58 for women and 60 for men.
- **Unchanged:** the look, the first day, the save version (11); older saves open with the schooling they came with and are called up only after they have said who they are.
- **Proof:** `tests/school.test.ts`, `tests/watcher.ts` (twelve kinds of life), `scripts/social-engine/school.mjs`, `docs/social-engine/BALANCE.md`.
- **Documents:** the plan took in what a search of the seven games turned up (46 more rows in the inventory; the addiction package described in full). The order of the packages is as it was.
- Native follow-up: no.

## 2026-12-24 — Freezes in the games, and ten names in HANEDANIAN

- **What the freezes were:** a browser compiles a shader when something is first drawn with it, and nothing on the page moves meanwhile. With an empty shader cache a fast laptop stood still for 3.4 seconds when TC SIM's home opened, for 1.5 seconds in Apartman and for three times 0.2 to 0.4 seconds in Son Köy Manager. On phones every new portrait and every change of quality did it again.
- **3D games (TC SIM, Boardworld, Apartman, Racon Manager, Son Köy Manager):** all shaders of a scene are now written in short slices, compiled side by side in the background and used for the first time a few at a time while the canvas is still covered. Until then the page shows what it showed before (the still picture, the menu or the last frame) and answers. Same laptop, empty cache, longest stop after the page is there: TC SIM 0.19 s, Apartman 0.15 s, Son Köy 0.12 s, Racon 0.08 s. Shared code: `public/games/shared/three-hazirla.mjs`, `kart-nefesi.mjs`. Pictures before and after are the same apart from what moves.
- **TC SIM portraits:** taken one after the other, read back without waiting for the graphics card and kept as small files instead of long strings.
- **Apartman:** when a slow device steps down in quality, the last picture stays until the plainer one is ready.
- **Son Köy Manager:** the houses and places of the valley are built in steps of a few milliseconds.
- **FETRET map:** labels were written into one large texture the graphics card was still reading from, so Safari waited for the card at every label, zoom and season. Every label now has a small picture of its own, pictures are decoded in a worker, new ones are drawn within four milliseconds of a frame, one map tile is handed over per frame. In Safari's engine three idle seconds spend 0.06 instead of 2.2 seconds on this, a zoom 7 instead of 1,550 milliseconds. A new check in `scripts/fetret-harita-kabartma-browser.mjs` fails if anything is written into a texture that was just drawn from.
- **Çete Savaşları map:** drawn in a worker, leaf by leaf, instead of on the page; the page's language is written only when it changes (it used to restyle the whole page with every card); the "more" marks of scrolling rows are measured together. On a phone four times slower than the test machine the usual press answers in 120 instead of 363 milliseconds and the longest stop fell from 1.4 to 0.5 seconds.
- **HANEDANIAN:** Otuzbirler, Döllük, Yaraklı, Dalıyarak, Domalan, Yarakaltı, Götaltı, Amcıklı, Daramcık and Sokkum are on every map. Eight belong to the province around a special place and name the place too (Sokkum Geçidi, Otuzbirler Divanı, Yarakaltı Kulesi, …); Döllük is the widest plain, Daramcık the narrowest bay. The names are written over after the country is made: land, borders, seats and saves are as they were, only these ten names change in a running game.
- **Unchanged:** rules, balance, texts, saves and slots of every game; picture quality.
- **Proof:** `scripts/kart-hazirligi.test.mjs`, `scripts/hanedanian-map.test.mjs` (ten names; fingerprints of four countries taken before the change), the map check above in Chromium.
- Native follow-up: yes for games with a standalone build (same files).

## 2026-12-24 — Home page and Sources: ten doors in one hall, and every game opens through its own

- **Home page:** a dark hall of green marble and brass with ten lit doors, one for every game. Each door belongs to its game: FETRET's carved leaves in a stone portal, a torch burning and snow on the step; HANEDANIAN's tent curtain with ram's horns; the coffeehouse door of Racon Manager; the shutter of Çete Savaşları under red neon; SOCIAL ENGINE's tram to DARAMCIK; flat number 31 for TC SIM; a folding board with the Bosporus for Boardworld; the brass lift of Apartman; ADDICTED's padded door with an eye in it; the village gate of SON KÖY MANAGER. Under the hall every game has its door again with its name and one sentence.
- **Openings:** a press opens the door of that game while the game is being fetched, so the way in is not longer than before: leaves swing, the lift and the tram part, the shutter goes up, the curtain is drawn aside, the board unfolds, the pupil widens. Another press, Escape or the back button cuts it short; whoever asked their device for less motion gets a plain change of page.
- **Sources (`/credits.html`):** the same hall, bar and typefaces, one row per game with its door, headings beside the text instead of over it, Turkish, English and Polish as before.
- **Pictures:** made for this site from code (`scripts/kapak-studyo`, Blender's Cycles); no game's own art, no stock picture and no picture service. A068 in the register. The share pictures are laid over the same hall (A013).
- **First sight:** the page is written by the server, so the hall and the words are there before any script. It used to be empty until the script had run. The script every page loads fell from 465 to 332 KB (109 instead of 152 KB on the wire), its styles by 17 KB on the wire: Çete Savaşları keeps its own words and styles, and the bridge of the builder this site was once started with is gone.
- **Offline:** an address the device never opened now shows the empty shell of the site and lets the app draw it, not the home page's own markup under another address.
- **Unchanged:** every game, its saves, slots and addresses; the logo; the language choice.
- **Proof:** `scripts/portal-kapilar.test.mjs` (every live game has its door in both sizes, weights, openings where the picture shows them, words in three languages), `scripts/root-offline-navigation.test.mjs`, `scripts/tc-sim-ev.test.mjs`; the ten openings played on a phone and a desktop, in Chromium and in Safari's engine.
- Native follow-up: no (the site only).

## 2026-12-24 — The repository tidied: what nothing used any more is gone

- **Gone:** the papers, screenshots and work folders of earlier builders and agents (`artifacts/`, `work/`, `outputs/`, `attachments/`, `.grok/`, 53 MB of ADDICTED test pictures, about 370 old plans and reports), sixty-odd scripts nothing ran, one dictionary and one check page no game loads. 4,863 files and 229 MB became 3,474 files and 131 MB; no game lost a picture, a sound or a line.
- **Gone from the code:** a sign-in with a database, mail and rooms that no page has called since the site moved to Cloudflare, and the plug-ins of the builder the site was started with. 35 packages are no longer installed; the server part of the site fell from 6.0 to 3.5 MB. Çete Savaşları's list of best players only ever showed its built-in names on the live site; it now says so in the code and looks the same.
- **Papers:** `README.md`, `AGENTS.md`, `OPS.md`, `docs/README.md`, `scripts/README.md` and one guide per game say how things are today. Old names with dates and agent names are gone; the proofs of the archived games, the picture audit of FETRET and this ledger stay.
- **Links:** a shared link shows the door, the name and the line of its game (`public/brand/paylas/`, `src/lib/share.ts`); every page names one address, `www.tariklab.com`; the site map lists what can be opened.
- **First visit:** the offline worker, which stores the site's scripts for later, now starts after the page has loaded; until now its downloads ran beside the pictures and the game the visitor was waiting for.
- **Put right:** FETRET plays in Turkish, English and Polish and the catalogue says so now; HANEDANIAN's line describes the second edition; the record of what is translated follows the games; the licence count is 56 packages; route measuring compares with the version a change starts from, reads the catalogue itself and leaves the offline worker out of the check on the home page.
- **Checks:** none dropped for a part that lives; `npm test` and the pull request run the same list (`scripts/ci-test-plan.mjs`). New: `scripts/share-cards.test.mjs`.
- **Unchanged:** every game, its rules, saves, slots and addresses; the two AI routes; the archived games' copies and their proofs.
- Native follow-up: no (the site only).

## 2026-12-24 — The doors of the hall open on a phone too

- **What:** on a phone held upright the hall at the top of the home page was only a picture. Its first three doors on each wall (FETRET, Çete Savaşları, TC SIM; Racon Manager, Apartman, SOCIAL ENGINE) now open when they are touched, each with its own opening, and light up under the finger. The doors further back stay thin strips; their games are on the shelf below, as before.
- **How:** `src/components/portal/hall.ts` computes the places in both photographs from the two cameras of the studio; the wide places are the same to the last digit.
- **Also:** `esbuild` and `acorn`, which the build and the language tools always used, are named in `package.json` (same versions as before).
- **Proof:** `scripts/portal-kapilar.test.mjs`; six doors touched on a phone in Chromium and in Safari's engine.
- Native follow-up: no (the site only).

## 2026-12-24 — Home page and Sources: a bookcase with ten leather-bound books

- **Home page:** the question "Ne oynasam?" with its hall is gone; the page begins with the games. They stand as ten leather-bound books in a walnut bookcase, five and five: "Strateji & Yönetim" (FETRET, Çete Savaşları, HANEDANIAN, Racon Manager, SON KÖY MANAGER) and "Hayat & Mahalle" (SOCIAL ENGINE, TC SIM, Boardworld, Apartman, ADDICTED); side by side on a wide screen, one shelf above the other on a phone, never with one of them out of sight. The spines face the reader. Under a mouse, a finger or the keyboard a book comes out and turns its cover; pressed again it opens. A finger that slides along the shelf takes out one after the other. Name, sentence and "Oyna" stand on the drawer below; the book that was played last is already out and wears a silk ribbon.
- **The whole page is the cabinet:** the bar at the top is its crown, the category names are plates of old brass, the words stand on drawer fronts, the foot is its plinth. Almost black walnut, deep leathers, old gold. The bar carries the mark and the languages only; at the very end stands a formal imprint in three languages (who, what may not be copied, all rights reserved, third-party licences) with a small link to Sources.
- **Covers:** every book has its own engraving in the colours of its game, pressed into the leather as coloured foil: the empty throne of FETRET between two sabres, the headlights of Çete Savaşları in turquoise, the tent of HANEDANIAN, the coffeehouse of Racon Manager, the village road of SON KÖY MANAGER, the tram of SOCIAL ENGINE, the ferry pier of TC SIM, the board of Boardworld, the marble house of Apartman, and for ADDICTED one eye in a spider's web.
- **Under a hand** the foil catches the light and the picture comes to life: ADDICTED's pupil widens, headlights and lamps come on, tea steams, a chimney smokes, calendar pages fly. Without a mouse the book that is out does it.
- **The way in:** a book leaves the shelf, turns to the reader, and one goes through the light of its picture into the game (FETRET's arch, the moon over Çete Savaşları's street, ADDICTED's pupil, a lit window of Apartman), while the game is being fetched. Another press, Escape or the back button cuts it short; whoever asked their device for less motion gets a plain change of page.
- **Sources (`/credits.html`):** the same crown and cabinet with all ten spines, and each game's row with its book; the same texts in three languages. New there: how the covers were made.
- **Pictures:** the engravings were drawn from written descriptions by an open image model, FLUX.2 klein 4B (Apache 2.0), on our own machine, without any outside picture; corrected by hand-written steps, separated into foil and colour plates, and bound and photographed in Blender. Everything is in `scripts/kapak-studyo` (descriptions and seeds in `gravur.json`), the prints in the branch `assets/kapak-gravurleri`. A072 and A073 in the register; the doors and the hall of this morning (A068) are gone. Share pictures follow (A013).
- **Unchanged:** every game, its saves, slots and addresses; the logo; the language choice.
- **Proof:** `scripts/portal-kitaplar.test.mjs` (every live game has its photographs, weights, all ten in one or two rows without scrolling sideways, first touch takes out and second opens, page and studio agree about camera, engraving and gate, the pupil widens inside the iris, words in three languages), `scripts/site-credits-help.test.mjs`; the ten openings played on a phone and a desktop, in Chromium and in Safari's engine.
- Native follow-up: no (the site only).

## 2026-12-24 — The closed games leave the tree

- **What:** eleven games that were already closed or archived leave the repository's working tree: Son Mahalle Bükücü and Kıyı Eşiği (whose old addresses now lead to the home page as well), TC SIM: DEVLET, Kayıp Telefon, Son 100 Gün, VETO-H!, GETT-OH!, Satranç, Amiral Battı, Tek Taş and Labirent, with their raw card art, dictionaries, guides and checks. Their packages stay, checked file by file, in a branch of their own, `archive/closed-game-packages`; `docs/archive/README.md` names each game, its package and the package's SHA-256. İhtilâl still opens at its old address.
- **Weight:** 3,516 files and 132 MB became 3,175 files and 94 MB. The 107 real old saves of Boardworld are stored packed (15 MB became 1.3 MB) and are unpacked by the checks byte for byte.
- **Players:** nothing changes in the ten games. `next-wave.js` now holds Apartman alone and plays it exactly as before (a recorded play of 2,160 moves has the same fingerprint before and after). Saves of the closed games are not touched; the offline worker forgets their files.
- **Files that may only change on purpose:** the list moved from the archive's manifest to `scripts/pinned-files.json` (`node scripts/pinned-files.mjs --write` renews it).
- **Old branches:** a button under Actions, "Eski dalları sil", deletes branches whose work is in `main` or in a closed pull request; only a person can start it (`scripts/old-branches.mjs`).
- **Cloudflare minutes:** `AGENTS.md` and `OPS.md` say how to spare them: try things locally, push once.
- **Checks:** those of the closed games went with them; `scripts/closed-games.test.mjs` guards what is left of them (addresses lead home, nothing ships, the offline worker cleans up, the archive page is complete). Every check of a living game stays.
- Native follow-up: no (the site only).

## 2026-12-24 — SOCIAL ENGINE: a shop of one's own (package D4a)

- **What:** three empty rooms on the map (under two of the blocks in Pazar Caddesi, and the old kiosk on the square) can be rented or bought and turned into one of eight shops: a kiosk, a grocer's, a café, a cook-shop, a stationer's, a repair shop, an internet café, a room for private lessons. One walks in, stands behind the counter and sees who comes. The customers are the neighbours who live there, with their own purses; what draws them is the shop's name, its prices, what is on the shelves, how it looks, how near it is and whether its owner is ever there. The wholesaler's lorry comes on Tuesdays and Fridays, bread and soup are made every morning, there is a book for those who pay later, a hand can be taken on (on the books or off them), and tax, inspectors and whoever holds the corner call in. A shop nobody opens is bust in sixty days; a hand left alone with it breaks even at best.
- **Where:** the telephone's fourteenth page, "Dükkân" (today, shelves, hands, the room), and the strip at the bottom of the screen while standing at the counter. The shop's furniture is moved with the same tool as the flat's.
- **Also:** a frost in the south or a lorry that is late shows in the prices and on the shelves of the whole neighbourhood. The game's script now comes in parcels: what a telephone has to fetch went from 440 to 374 KB, and the first of it is 113.
- **Unchanged:** the look, the first day, the save version (11). A kiosk, grocer's or café that was a line on paper in an older save is moved into a fitted room, and the deed of the "shop on the avenue" is now the deed of a door.
- **Proof:** `tests/shop.test.ts`, `tests/watcher.ts` (thirteen kinds of life), `scripts/social-engine/shop.mjs`, `docs/social-engine/BALANCE.md` (the shopkeeper's way).
- Native follow-up: no.

## 2026-12-24 — SOCIAL ENGINE: walls of one's own (package D4b)

- **What:** every flat, shop and office that is for sale has a door on the map and a paper beside it that says what state it is in and what it costs. A place can be lived in or let: people come to look, the owner chooses who gets the key, and the tenant pays on the first, or does not, and rings about sixteen different things. Pipes, roofs and boilers give way and cost more by the week. Walls are painted in one of eight colours, floors laid, kitchens and bathrooms done, a room divided; the stairs hear the drill. Work can be done at home (lessons, design, software, sewing, repairs) for neighbours who ring and ask. Dinner is brought to the door, a cleaner comes, and both see what the flat looks like.
- **Where:** the telephone has a fifteenth page, "Mülk"; the furniture page is now "Ev" with two more leaves (Tadilat, Çağır); "İş Kapısı" has a fourth, "Evden".
- **Also:** money that somebody else writes down is told once in the story of the days; dates before the first day of the game read as dates.
- **Unchanged:** the look, the first day, the save version (11). A flat that was "let" in an older save gets a tenant with a name.
- **Proof:** `tests/estate.test.ts`, `tests/watcher.ts` (fourteen kinds of life), `tests/loops.test.ts` (five doors more), `scripts/social-engine/estate.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-24 — SOCIAL ENGINE: people of one's own (package D5a)

- **What:** a player comes from somewhere: two parents and a younger brother or sister in one of fourteen towns, in one of five kinds of house, chosen in the creator or drawn from the life's own seed. They ring of a Sunday evening and on the eve of the feasts, come to stay and sleep on the floor, lend money without interest and ask about it. A flat can be shared with somebody who pays half. A wife or a husband has work, a purse and something they have not said. A wedding is planned on the telephone and goes from the first table to the last dance.
- **Where:** the telephone has a sixteenth page, "Aile"; the home screen is four by four. The registry office gives the day and keeps its ready-made packages.
- **Unchanged:** the look, the first day, the save version (11). A life from before all this hears from an aunt the next morning; the same seed is otherwise the same life.
- **Proof:** `tests/family.test.ts`, `tests/watcher.ts` (fifteen kinds of life), `scripts/social-engine/family.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-24 — SOCIAL ENGINE: children (package D5b)

- **What:** two lines on a stick, nine months, and a form held out at the bed: a child who has half of its face and half of its abilities from either parent, grows a year in a year, and is seen doing it: in a cot, on a mattress by the wall, at the swings of Değirmen Parkı, at the corner where the school bus stops, or by the player's hand. 98 different things come up on the way, by age, season and how things are at home. Somebody has to look after them by day, there are two schools and seven courses, reports and parents' evenings; a divorce has a judge who decides whose week it is; at eighteen they pack.
- **Where:** the telephone's page "Aile" has a tab "Çocuk". The routine can keep the evening for them.
- **Unchanged:** the look, the first day, the save version (11). A child in an older save keeps its name and its day and is somebody from then on.
- **Limits kept:** nobody comes to harm in it, whatever a teenager gets wrong is talked about, and nothing in the game that hurts, robs or courts anybody can find a child.
- **Proof:** `tests/child.test.ts`, `tests/watcher.ts` (sixteen kinds of life), `scripts/social-engine/kids.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-24 — SOCIAL ENGINE: the years (package D5c)

- **What:** a body that grows older: hair that turns grey in a year of its own, shorter nights after fifty-five, slower legs after sixty; six long illnesses that say something of an evening before anybody has a word for them, and are lived with once they have one; teeth; eight Thursdays on a chair by a window. Köşe Han, in Çarşı Sokağı, has a doctor, a dentist and a listener on its three floors. And a year at a time: the first month is lived step by step, the other eleven are told, with every rent, wage, examination, birth and pill on the day it belongs to.
- **Where:** the counter "Köşe Han", the group "Beden" on the page Hayat, the button "Seneye geç" under the clock.
- **Unchanged:** the look, the first day, the save version (11). A life from an older save gets a body on its next morning.
- **Limits kept:** no medicine is named, no dose is given, nothing is cured by talking or by paying; nobody dies of anything in this package.
- **Proof:** `tests/clinic.test.ts`, `tests/years.test.ts`, `tests/watcher.ts` (seventeen kinds of life), `scripts/social-engine/years.mjs`, `scripts/social-engine/lifetimes.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-24 — Son Köy: phone, balanced type, 2026 money

- Web: a phone holds messages, contacts, map, bank, vehicle market, draw, album, month report and view; requests come in their season; the Budget, People, Album and Report tabs left the section bar. Fewer text sizes, smaller titles. Money shown at 2026 scale (old saves unchanged), interest 3% a month, village wording replaces municipality.
- App: no app-only change needed; the game page is shared.

## 2026-12-24 — SOCIAL ENGINE: one life after another (package D5d)

- **What:** a life can come to its own end, after seventy-four and with a season's notice, and be gone on with by any of its children: the same street, the same rooms, half of the good name and all of the bad blood. What is left is divided to the last kuruş, by the shares of the civil code and the inheritance tax of 2017; it can be kept as it stands, sold and shared, or refused. The keys can also be handed over by whoever is past fifty, who then goes home and is at the other end of the telephone. The forty-nine neighbours have years of their own: they turn grey, marry, move away, are carried down the stairs, and whoever comes after them is called by the name on the bell.
- **Where:** the page a life ends on, the page "Çocuk" of a grown child, the group "Soyağacı" on the page Hayat.
- **Unchanged:** the look, the first day, the save version (11). In an older save the neighbours catch up with their birthdays on the next morning.
- **Limits kept:** nobody is hurt in any of it; it is the one page of the game that speaks softly. No child is ever in danger.
- **Proof:** `tests/comers.test.ts`, `tests/heir.test.ts`, `scripts/social-engine/heir.mjs`, `scripts/social-engine/lifetimes.mjs` (path "kusak"), `docs/social-engine/BALANCE.md`.
## 2026-12-24 — TC SIM: a telephone in the hand, a watch on the wrist

- **What:** eleven screens moved out of the menu into a telephone that is used in the game: messages, contacts, loved ones, calendar, banks, shops, buying and selling things, vehicles, gambling, the map, housing. On wide screens the device lies on the page and the work is done inside it; on phones an app fills the screen. It is a home telephone with a notebook before 1994, a keypad phone until 2008 and a smartphone after that. Its home page also shows notifications, four people worth a call and the weekly decisions that a call can settle.
- **Room made:** the menu went from 21 entries in seven folds to 13 without a fold; its search still finds the apps. The home screen shows one sign on the telephone instead of up to three labels, and the list of waiting things left the sheet of the week. Loans, currency and investments are folds on the bank's page.
- **New screens:** "Al-Sat" (own things, split from the vehicles) and "Kumar" (the two bets that stood on the shop shelf, the tables and races that stood on the neighbourhood shelf, and the odds as the rule has them: 82 of 100 come back).
- **A watch on the wrist:** the three dials of the home screen became a watch with the same three numbers beside it. From 2015 it is a smartwatch with pulse, sleep, steps and blood oxygen, computed from the state of the life and never stored; a resting pulse over 100 warns on the telephone; rest, exercise and care start from the wrist. Before that it is a digital or a wind-up watch, and the pulse is counted with a finger. The body map opens from it.
- **Moved, not doubled:** bicycle, scooter and the tyre shop stand with the vehicles. Case evidence is read among the messages.
- **Bugs found by a random player on six sizes and fixed:** health points were shown with long decimals after a day in the neighbourhood; two notices ran together without a full stop; a long pulse line pushed the home screen sideways; about 200 lines still stood in Turkish on the English and Polish pages (district notes, bank and market texts, story titles in notices, what shopkeepers say over the counter).
- **Known and left as it was:** what the neighbours say when you talk to them (biographies, small talk) is Turkish in every language, as in the shared Daramcık pack.
- **Unchanged:** every rule, price, chance and weekly cost; save format 6; addresses of the old screens (`#screen=...`).
- **Third party:** six more drawings of Phosphor Icons 2.1.1 (register row A056 covers them).
- **Proof:** `scripts/tc-sim-telefon.test.mjs`, `scripts/tc-sim-saat.test.mjs`, `scripts/tc-sim-telefon-browser.mjs`; the menu, bank, map and outcome suites now pick up the telephone and tap the app.

## 2026-12-24 — Racon Manager: one text scale, and a phone of one's own

- **What:** the screens used 54 different text sizes, from 9 to 188 px. They now share one scale of eleven steps with a phone, a desktop and a big-monitor setting; nothing is smaller than 12 px on the game's own screens, titles are calmer and the scene behind them leaves more room for the page. The player has a phone: map, contacts, bank, trade, garage, property and gambling moved into it, and the menu went from twelve places to eight.
- **Where:** `public/games/racon/arayuz.css` (scale at the top), `#telefon` and `TEL_APP` in `index.html`; `docs/racon/YASAYAN-MAHALLE.md`.
- **Unchanged:** rules, prices, stories, the living neighbourhood and the save format. A save that was closed on a moved screen opens on Olaylar.
- **Proof:** `scripts/racon-telefon.test.mjs`, `scripts/racon-quality-browser.mjs` (320 to 1440 px, every screen and app), `scripts/racon-map-browser.mjs`, `scripts/racon-dil/kontrol.mjs` (no Turkish left in English or Polish).
- Native follow-up: no.

## 2026-12-24 — SOCIAL ENGINE: what a lira is worth (package D6a)

- **What:** prices, wages and rents go up from year to year, from 2018 on and month by month as they did (TÜİK), and go on by themselves after 2025. Every sum in the simulation stays in the lira of 2017 and is said in the lira of the day; what was agreed on in lira, a wage, a rent, a debt, what lies in a drawer, melts a little every month. The minimum wage is in the paper on the first of January. A rent is talked about ten days before its year is up, with the ceiling the law sets that month, a talk, a court and somebody's nephew; the same from the owner's side. In August 2018 the lira falls, and a neighbour who owes in dollars says so.
- **Where:** everywhere a sum stands; the group "Hayat pahalılığı" on the page Hayat; the agenda; a new paragraph on the help page.
- **Unchanged:** the look, the first year to the kuruş, the save version (11). An older save opens in the prices of its own day with what it had.
- **Found on the way:** "1.250" typed at a counter was read as one lira and a quarter.
- **Also:** a husband or wife who gave up a wage for a child is rung up by the old workplace and can go back; "Seneye geç" opens to whoever has a wage that covers the roof and a week in hand. Four of thirty-four three-generation streets had been stuck there.
- **How it is released from now on:** one push per package. Every push to a branch is a preview build at Cloudflare (1.5–2.5 minutes of a monthly 3,000 shared with the whole site); the rule is in `docs/social-engine/HANDOFF.md`, section 3.
- **First screen:** 436 KB → 395 KB of script; the stories, the talk of the street and the wedding arrive after it.
- **Proof:** `tests/prices.test.ts`, `tests/dues.test.ts`, `tests/late.test.ts`, `scripts/social-engine/dues.mjs`, `scripts/social-engine/slow.mjs`, `docs/social-engine/BALANCE.md`.

## 2026-12-24 — Çete Savaşları: black, balanced, a telephone and a watch

- **What:** the blue steel is gone: every surface is black or a small step from it, the map too. Thirteen sizes of letters became four, with one scale for small telephones and one for big screens. The boss has a telephone with ten apps (messages, contacts, map, banking, market, shop, cars, property, betting, ledger) and a smartwatch that shows his pulse, blood pressure, oxygen, stress, tiredness, drink and smoke.
- **Where:** the bar has five rooms and the telephone instead of seven rooms: Tezgâh and Emlak are apps now, and so are the casino, the track, relationships, the crew, the wedding and the ledger. The dealer's corner moved to Sokak. Save slots and languages stand in Detay at every width. The watch lies beside the clock of the game.
- **Unchanged:** rules, prices, texts of the cards, saves (version and keys). The watch reads the player and writes nothing. Old links `?sekme=tezgah` and `?sekme=emlak` open the telephone.
- **Proof:** `scripts/cete-look.test.mjs`, `src/game/saat-olcum.test.ts`, `scripts/cete-telefon-browser.mjs`; the older browser checks follow the new bar.

## 2026-12-24 — Apartman: a real 2D map, a phone, and the figures of 2026

- **What (map):** the eight labelled boxes of the 2D plan are gone. In their place is a site plan drawn to the scale of the 3D estate: every block under its letter and name, court, yard, pipes, car park, gate and streets, in the game's lacquer, marble and brass. Conditions, tarps, rubbish, everything decisions left standing, seasons and snow show on it, and open matters stand on it with their faces. Drag, wheel, pinch, double tap, arrow keys. It is drawn again only when something changed and is silent at rest.
- **What (phone):** the manager has a phone of their own, the third of three tabs: Messages, Contacts, Bank, Building, Market, Garage, Luck, Help. The ledger, the group chat and the guide moved into it. New: a private wallet, calls, presents, reminders of debts, a month's deposit, second-hand trade, a vehicle that makes repairs cheaper, two dice and a scratch card with their odds printed.
- **What (screens):** one scale of type from 12 to 40 px, one line of buttons under the desk, "Continue" is the brass button when there is a save, the guide in the menu scrolls into view, nothing cut off from 320 px to 1920 px.
- **What (figures):** dues, repairs, contracts, seasonal costs, rent cap, deposit rate and small prices are those of autumn 2026, with sources in `docs/apartman/README.md`. The amount a neighbour owes and the dues on the bank page are the same sum now.
- **Unchanged:** the 3D estate, how a vote is counted, the save keys. The save has one more field (`apt.tel`); older saves get it on reading and keep everything else.
- **Proof:** `scripts/apartman-telefon.test.mjs`, `scripts/apartman-plan2d.test.mjs`, `scripts/apartman-map3d.test.mjs`, `scripts/apartman-yonetim.test.mjs`, `scripts/apartman-plan-browser.mjs` (seven frames, three languages, processor slowed down six times), `scripts/apartman-telefon-browser.mjs` (five sizes, three languages, every app), `scripts/wave1-decision-browser.mjs`. `scripts/canlilik-haber-browser.mjs` asks Apartman for a card with a fixed draw and up to eight lines a screen: before, one random line on random pins found no room about one time in four.

## 2026-12-24 — FETRET: easier to read, easier to play

- **What:** ten tabs became five sections, the same on a phone and on a desktop. The Divan opens with "Şimdi ne yapabilirsin" (up to three orders that can be given today, each with its button) and "Nasıl kazanırsın" (both ways to win, with today's numbers: the engine knew them, the screen never said them). A first game gets five first steps that tick themselves off. Orders have plain names and one line on what they do; a campaign says "Üstünsün / Başa baş / Zayıfsın"; a province that cannot be reached says why (siege, closed strait, too few troops, exile…) and a besieged one carries the storming button. Map modes sit behind one button, rivals' routine errands no longer pop up, the seven icons of the phone header have names.
- **Where:** `public/games/fetret/arayuz/v2/` (new: `rehber.js`), `public/games/fetret/dil/`. Decisions K-149 to K-153 in `docs/fetret/KARAR_GUNLUGU.md`.
- **Fixed on the way:** "Nasıl oynanır" promised a win for being the strongest in 1413 (there is none); an open panel could show a state a few days old while the clock stood still.
- **Unchanged:** rules, numbers and difficulty (`motor/` and `veri/` are untouched), the save format and every storage key, the old interface behind `?v2=0`. One key is new: `tariklab.fetret.v2.rehber`.
- **Proof:** `node --test 'scripts/fetret-*.test.mjs'`, `fetret-mobil-matris.mjs` in three languages (12 sizes), `fetret-arayuz-v2-browser.mjs` (four games to the end), `fetret-akicilik-browser.mjs`, `fetret-harita-sahip-browser.mjs`.
- Native follow-up: no.

## 2026-12-24 — SOCIAL ENGINE: what comes through the letter box (package D6b)

- **What:** electricity, water and a line into the house, read once a month at the prices of their own year; paid by the bank or by hand, and cut off after twenty days of neither, which is dark (a candle), or dry. Four memberships that are free for a month and quiet afterwards. A credit card for whoever has a wage, a pension or a shop that goes, at the interest of its half year, with a road that leads to the lawyers. A page that says what a month brings and takes by itself. A rule for what is left over, a pension of one's own with the state's share on top, the neighbours' gold day, and a made-up coin with the real ups and downs of those years and one bad morning.
- **Where:** the bank on the telephone (five leaves), the agenda, the page Hayat, the flat itself when there is no light in it; a new paragraph on the help page.
- **Changed on purpose:** the first year is dearer by about forty lira a month. Until now a flat had light for nothing.
- **Unchanged:** the look, the save version (11). An older save finds its meters at nought, its bills paid by the bank and, where there is a computer, a line without a promise.
- **Proof:** `tests/bills.test.ts`, `scripts/social-engine/bills.mjs`, the worst lives with all of it at once, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.
## 2026-12-24 — SOCIAL ENGINE: the days of the year (package D6c)

- **What:** the days that are not like the others, on the days the calendar has them: the last night of the year, the month of the long tables, two feasts, five national days, a May evening with wishes in a rose tree, a street fair in July, birthdays. Each brings a question with something to do on it, and something on the square: a table for forty, a stage of two pallets, stalls, a tree with bulbs, flags, lanterns, neighbours who come and sit. Whoever says they fast does, and their routine with them. In January one says what the year is for; on the last of December it is answered for.
- **Where:** the square and the road; the notebook, page "Hedefler" ("Bu yıl"); the agenda; a new line in the list of what one may ask not to hear about; a new paragraph on the help page.
- **Also:** offices and schools are shut on public holidays; whoever stands at an oven on one is paid for it twice.
- **Unchanged:** the look on every other day, the save version (11). An older save opens its book of the year on the first morning.
- **Limits kept:** every house's own feast is told with the same respect, and no answer to any of them is punished.
- **Proof:** `tests/days.test.ts`, `scripts/social-engine/days.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-24 — TC SIM: Boardworld: a phone in the pocket and a watch on the wrist

- **What:** the character has a phone that is really used. Map, transport, contacts, stories, bank, investments, shopping, property, schedule, gambling, underworld, local life, offices, journal and the search for a move are fifteen apps on it; every one of them does what it shows. Its home screen tells what waits: a decision, a payment within three days, a plan, an answer that is owed.
- **Watch:** the strip of needs shows a pulse and opens a smart watch: a dial with the four needs, pulse with its reasons, sleep, illness, what is in the blood, the next appointment and up to two moves that help now. When the body cries out, the phone says so too. The pulse is read off the life as the engine knows it and changes nothing.
- **Menus:** four buttons at the bottom are now City, Life, Work and Phone. Eighteen pages in rows that scrolled sideways became one map, five pages of life, four of work and the phone. The two menus over the map are gone. Nothing is listed twice: buying left the page Home, the counters of "Mahalle & Gece" went to the apps they belong to, the long page "Kurumlar & şehirler" was divided.
- **Also:** free ways to another district and direct trips to a place, which only the search could find, have a page (Transport). A bet is one row with a button for each stake; blackjack and poker lie on tables of their own.
- **Where:** `phone.mjs`, `watch.mjs`, `phone.css`, `docs/tc-sim-boardworld/TABLE.md`.
- **Unchanged:** rules, prices, times, balance, the map, the rack, the save version. `engine.mjs` and every simulation module are byte-identical.
- **Proof:** `scripts/boardworld-foundation-browser.mjs` (every move the engine offers has a page; all apps on one screen in three languages), `scripts/boardworld-table.test.mjs`, every browser journey of Boardworld on the packed build.
- Native follow-up: yes (the phone, the watch and the four areas).

## 2026-12-24 — ADDICTED v16: a phone and a smartwatch

- **Why:** the owner found the menus crowded and asked for a phone and a watch that are used inside the game, so that the screen and the menus are freed.
- **Phone:** `public/games/addicted/index.html` has a phone with sixteen apps: map, taxi and scooter, shop, selling, bank, betting, messages, contacts, jobs, health, quests, feed, diary, the Voice, character, settings. The side drawer is gone, the bottom bar has two buttons instead of five, the minimap is off unless wanted, goals fold into one chip, the lists at home and in the support centre are shorter.
- **Watch:** the status box is a watch on the wrist with a live pulse. It opens on pulse, body and breathing. Values come from the state of the game; it warns, it never diagnoses.
- **New rules:** taxi, scooter, choosing which belonging to sell, a coupon from the phone and blocking oneself for players whose addiction is something else, writing to people first, three breaths on the watch. Paying Kaan back costs no energy any more.
- **Fixed on the way:** the feed showed the same headline twice.
- **Unchanged:** the look of the neighbourhood, the evening, the duel, the endings, the save version. The five main players of `sim/sim.js` end exactly as before when they leave the phone alone.
- **Limits kept:** no dose, method or supply; the phone adds no new way to buy anything illegal; betting always shows that the house wins and the 115 line.
- **Proof:** `python3 src/games/addicted/test/hepsi.py` with the new `test/v16.py`.
- Native follow-up: no.

## 2026-12-24 — One release for ten finished pieces

- **What:** Son Köy Manager (#528), TC SIM: Boardworld (#529), Racon Manager (#530), Çete Savaşları (#532), Apartman (#533), FETRET (#534), ADDICTED v16, TC SIM (#537), the new home page and Sources (#535) and the cleaning of the repository (#527) go live together. Each has its own entry above; every piece was finished and checked on its own branch.
- **How:** all branches were merged into `yayin/toplu` with their history and sent once, so that ten pieces cost one build at Cloudflare. The pieces touch different games; what they share is this ledger, the asset register, the shelves of the home page and the list of pinned files (now `scripts/pinned-files.json`).
- Native follow-up: as said in the single entries.

## 2026-12-24 — SOCIAL ENGINE: somebody behind one (package D7a)

- **What:** whoever drives off when told to stop is followed: a patrol car that keeps to the roads, officers on foot, a strip over the street that says whether they see one and how long they will look. Corners, crowds, doors, alleys, other clothes, a garage and three roads out of the district get one away; a number plate that was read is a letter in the morning. A workshop paints cars, fits seven things to them, changes plates and takes stolen ones apart, one a fortnight; three garage doors for rent; a car meet on the last Saturday of the month.
- **Where:** the street; three new counters (Tulumba Kaporta, Han Garajları, the east end of the quay that one night); the telephone's page "Araç"; the agenda; a new paragraph on the help page.
- **Also:** a loud exhaust at night wakes the neighbours; a car people turn round for is asked after by the young ones and looked at longer at the roadside.
- **Unchanged:** the look, the save version (11); a life in which nobody runs goes as it did.
- **Limits kept:** nothing here teaches a method; running costs more than stopping, and what was running is on file.
- **Proof:** `tests/chase.test.ts`, `tests/garage.test.ts`, `scripts/social-engine/chase.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-24 — A new mark: the golden T

- **What:** the T cut from gold, drawn by the owner, takes the place of the T in the green box. It stands free in the bar of the home page and of Sources (30 px on a desk, 20 px on a phone, where a sturdier cut is used) and leads home; the word TARIKLAB beside it is gone there. The browser's tab, the app icons and the manifest show it on black.
- **Shared pictures:** `public/og.jpg` and the ten of the games carry the free T with the name TARIKLAB in Marcellus.
- **Where:** `scripts/brand/logo.mjs` holds the drawing once and writes every file of it. The icons that games have of their own are untouched.
- **Unchanged:** shelves, books, colours, texts, every game and save.
- **Proof:** `scripts/brand-logo.test.mjs`, `scripts/portal-kitaplar.test.mjs`.
- Native follow-up: yes (the icon and the mark of the app).

## 2026-12-24 — The books walk to Sources and back

- **What:** pressing Kaynaklar at the foot of the home page takes all ten books from their two shelves and gathers them on the one shelf of Sources; the cover that is out turns its back to the reader on the way. Oyunlar, the golden T and the browser's back button play it the other way round. It takes about one second.
- **How:** `public/brand/gecis.css` is loaded by both pages; the browser itself carries the pictures (view transitions between two documents). No script draws anything. A browser that cannot do that lets the books slide into the shelf of Sources.
- **Not over games:** a game opened from Sources starts at once, as before. Whoever asked the system for less motion sees no movement.
- **Changed with it:** the row of spines on Sources is written in the page instead of being built by a script, in the order of the home shelves.
- **Proof:** `scripts/portal-kitaplar.test.mjs`; both ways, back button, Turkish, English and Polish, at 1440x800, 390x664 and 844x340 in Chrome and in Safari's engine.
- Native follow-up: optional (the same movement between the two screens).

## 2026-12-24 — SOCIAL ENGINE: a job from the kitchen table on (package D7b)

- **What:** three places and three ways in, looked at beforehand at three hours of the day; hands and things for one night; what happens inside comes one thing after another, against a clock, a noise and a bag; the bag is one's own only when nobody is behind one any more. A till in broad daylight, with six natures behind the counter. Whoever saw something is a name in the file and can be talked to in four ways. The commissioner: a word now and then, an envelope, a distance, and a drawer that opens when the line is cut.
- **Where:** Defter › Cep › Karanlık işler ("Sofrayı kur"), the doors of the three places, any counter with goods on it, the conversations of whoever saw it and of Komiser Kenan; a new paragraph on the help page.
- **Limits kept:** nothing tells how anything is opened, carried or hidden. Every job is on file, three weeks have to pass between two of them, and one that was not thought over is worth less than the days it costs.
- **Unchanged:** the look, the save version (11); a life that never sits down at that table goes as it did.
- **Proof:** `tests/caper.test.ts`, `tests/witness.test.ts`, `scripts/social-engine/caper.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-24 — SOCIAL ENGINE: days inside, and money that cannot be shown (package D7c)

- **What:** a sentence is lived: Ward 7, an old man who keeps the turn of things, what the mornings are for, something every few days, a letter or none, a pane of glass; whoever the book speaks well of goes home up to a quarter sooner, and somebody or nobody waits at the gate. What a large job brings goes into a biscuit tin: a little a week into one's pocket, some through a shop's till, some changed at a price, and note for note to those who never ask. A pawnbroker, a lender, and a store under the bridge whose crates come on a Thursday night and have to be carried home.
- **Where:** the page of whatever comes up; the time page ("Tahliyeye geç"); Defter › Cep › Karanlık işler (the tin, the store), Sahaf Pasajı (Münir), the back door at night (Sabri), the quay and a green door by the canal; two new paragraphs on the help page.
- **Limits kept:** no violence is shown or taught in there; nothing tells how money is hidden from anybody real: it is slow, it costs a fifth to a quarter, and whoever hurries is visited. A debt eats one's name, never a person.
- **Unchanged:** the look, the save version (11); a life without a crime goes as it did.
- **Proof:** `tests/jail.test.ts`, `tests/shade.test.ts`, `scripts/social-engine/ward.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-24 — Amhane: one house, five games

- **What the owner asked for:** a visit to such a house and the illnesses one can bring home, realistic, under the name Amhane in every game, fitted to each.
- **The same everywhere:** adults who are there by choice, behind the 18+ question, and nothing told of what happens behind the door. Four illnesses with days until they show, or silence; protection that prevents most; a test; pills; whoever shares the bed can catch it. The numbers follow the pace of each game.
- **TC SIM and Boardworld:** Amhane is the second of four addresses in the shared Daramcık pack; examination, test, treatment, herpes that returns, telling the partner.
- **ADDICTED:** a neon sign in the back street, tea and talk in the salon, an anonymous test centre, two new scenes. It quiets loneliness for an hour and gives it back in the morning.
- **Çete Savaşları:** three cards under Hayat (the house, the box from the pharmacy, test and pills) and two events of the street.
- **Racon Manager:** the whole crew goes; a man who falls ill misses work for days. With a box for everybody hardly anyone does. The game asks for the age once, before the door.
- **Not in here:** SOCIAL ENGINE, whose own work goes on in its own branch.
- **Saves:** new fields are optional in every game; older lives open and go on.
- **Also:** the check of TC SIM on the live site ran into its limit of fifteen minutes because it visited two addresses one after the other; now each has its own job.
- **Proof:** `scripts/amhane-pack.test.mjs`, `src/games/addicted/test/amhane.js` and `amhane.py`, `src/game/amhane.test.ts`, `scripts/racon-amhane.test.mjs`.
- Native follow-up: yes, where the app has these games.

## 2026-12-25 — The last small gaps: a closed door costs no time

- **Boardworld:** an errand of the shared Daramcık pack that would be turned away (too little money, a nurse at the door, "come back tomorrow") used to stay open, take its hour and raise the pulse. Now such a button is closed from the start and carries the answer on it, like every other move of the game. All of the pack is covered, not only Amhane.
- **TC SIM:** the same errands no longer use up hours of the week or its one place among the week's choices.
- **How:** `packTry` in `src/games/daramcik-pack/daramcik-pack.mjs` tells an errand that did nothing from one that did. Asking for work still takes its minutes when there is none.
- **Languages:** the shopkeepers' refusal is now read in English and Polish in Boardworld too.
- **ADDICTED:** the game is unchanged. Its check of the card pressed "Vazgeç" when the GIF was sometimes finished already; the check now slows the background worker so that the cancel always happens in the middle of the work. Nothing is skipped.
- **Old branches:** the owner's button stopped at a branch with a history of its own; it now keeps such a branch (unless its pull request holds it) and goes on.
- **Saves:** no new field, no renamed key.
- **Proof:** `scripts/amhane-pack.test.mjs`, `scripts/boardworld-engine.test.mjs`, `scripts/old-branches.test.mjs`, `src/games/addicted/test/v15d.py`.
- Native follow-up: yes, where the app has Boardworld or TC SIM.

## 2026-12-25 — SOCIAL ENGINE: a life may end at any age, a watch, and twelve names (package E1)

- **What:** nobody has to be old to die, and nearly nobody dies unannounced. Under it lies the country's own life table; on it how one lives. Thirty-two things a life can end of, each out of a system that was there: most show themselves first, ask, and ask again; then there is one last chance with its odds written beside every way out of it. Days that are being let go by stop for it. An end is read, sealed and not undone, and a child goes on or a new life begins. Neighbours, partners, parents and rivals go by the same rules. On the wrist a watch that works everything out from the state of the body, warns without a diagnosis, rings 112 when nobody answers, and is a witness when it should not be. Twelve places with a name of their own on the ground, on the map and in people's mouths; and four infections instead of one word for them.
- **Where:** the corner at the foot of the screen (key B); the page of whatever comes up; Mola › Ömür; the last page; Sahaf Pasajı (Saatçi Nubar), Köşe Han (a closed envelope), nine new counters; four new paragraphs on the help page.
- **Limits kept:** nobody ends their own life and nothing hints at it; no child is ever in danger; nothing says how much, how or where of any substance, nor how a wound is made: only what to do next. Amhane: everybody is of age and there because they want to be, and the door closes before the scene.
- **Stored:** one new key, `tariklab.social-engine.bitti` (which lives have ended); no save is deleted. `player.omur`, `player.saat`, `player.bulas` are new and are filled in for an older life, which is let be for a fortnight.
- **Unchanged:** the look, the save version (11), every old address.
- **Proof:** `tests/fate.test.ts`, `tests/saat.test.ts`, `tests/bulas.test.ts`, `tests/semt.test.ts`, `tests/omur.ts`, `scripts/social-engine/fate.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — SOCIAL ENGINE: what they know one by, and a door where somebody waits (the rest of package D7c)

- **What:** every charge says what there was to be seen of whoever did it: a face, a coat, a number plate, a wrist, a grey box over a door. Ten of those boxes hang in the district and look one way each; what one of them saw lies with its owner for a day or three and is a matter between two people until then. A scarf hides a face and leaves a coat to look for. The lawyer takes a file apart one line at a time and is not always believed. And whoever of one's own is inside has somebody at home: a door on the map, an envelope of a Friday, a minibus of a Sunday; looked after, he says nothing and comes to one's own door first; left alone, he thinks.
- **Where:** under the stars on the screen; Karanlık işler (the page of dark work), Av. Selim Bey, Değirmen Giyim; the owners of the boxes; the street doors of those inside; İskele Meydanı on Sunday mornings; two new paragraphs on the help page.
- **Limits kept:** nothing says how a camera is put out or how anybody hides; every way out of a file costs, takes time and may fail.
- **Stored:** optional fields only (`law.maske`, `law.dilek`, `charges[].iz`, `kor`, `crew.cam`, `Hand.aile`); an older charge counts as one with a face.
- **Unchanged:** the look, the save version (11), every old address.
- **Proof:** `tests/tani.test.ts`, `tests/gorus.test.ts`, `tests/ties.test.ts`, `scripts/social-engine/tani.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — SOCIAL ENGINE: a name and what comes with it (package D7d)

- **What:** five steps of a name, each with an evening of its own, something it brings and something it asks for; whoever has a trouble knocks, eighteen of them; the people beside one have a life (leave, a wedding, the army, stitches, a baby, a seagull) and four chairs to sit on; the other side's table, where a peace, an alliance or a line is given and kept or broken; a quarrel that is looked for, paid off or let go; a place beside somebody else's stove, and the way out of it, eight Thursdays long; and a friend who simply comes along, walks a step behind, gets into the car and stands by in a fight. How the dark work is done (quietly, hard, with blood) is known and answered by the police and the street; two tools fit under a coat, the rest lies behind a cupboard or in a boot that gets opened; a steel vest and a first-aid box; a name the street gives by itself; and an old man between two sides, on a Friday, in the yard of the mosque.
- **Where:** evenings at 19:40; the telephone's page "Tayfa" and the page of each hand; the corners; the back door of Yıldız Pavyon at nine; conversations with whoever is fond of one; a new paragraph on the help page.
- **Limits kept:** nobody is made to do anything: every trouble has a way that costs nothing, and nobody is "taught a lesson" for anybody. Whoever leaves a crew can leave it.
- **Unchanged:** the look, the save version (11); a life without a name and without a crew keeps nothing of all this.
- **Proof:** `tests/nizam.test.ts`, `tests/ad.test.ts`, `scripts/social-engine/nizam.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — SOCIAL ENGINE: what has a hold on one, and the way out of it (package D8a)

- **What:** thirteen habits, each with its own evening, next day, calendar of going without and marks on a body; a voice in the evenings with thirteen excuses, whose strong answer only holds on a day on which it is true; the places and the four states that make it louder; what must not come together; hiding it from a spouse, a mother and a boss; a sum at the back door; putting it down alone, with a ring of chairs on Thursdays or with a doctor, pills, three weeks on a ward; one, seven, thirty, ninety days and a year; three neighbours who have one of their own. A morning can be given to one small thing that is worth something at ten at night; the shape of the day can be looked at beforehand; the voice can be had out on foot, sixteen seconds of a pavement at night, or left to the dice; a night that was lost is read the morning after, without blame; things of one's own go out of the door when the pocket is empty, until there is nothing left to carry; somebody else's night is sat out on a chair in a corridor; and whoever asks for help before anybody asks them is not charged with having needed it.
- **Where:** the notebook's page "Cep › Alışkanlıkların"; evenings from seven; the hospital's outpatient room; the basement of the headman's office on Thursdays; a paragraph on the help page.
- **Limits kept:** no text names an amount, a way of using or a place to get it (`tests/habit.test.ts` reads them all); nothing praises, shames or tempts; nobody under age is in any of these scenes; the help lines stand on the page itself, on the help page and at the end of a life that ended this way; the daily routine never gives in for the player.
- **Unchanged:** the look, the save version (11). A life without a habit keeps nothing of this and draws no luck for it.
- **Repaired on the way:** since E1 a player who had never given a word could be threatened for a broken one during the first two months of a life (117 of 200 lives); now it takes a word that was given and broken.
- **Proof:** `tests/habit.test.ts`, `tests/sabah.test.ts`, `scripts/social-engine/habit.mjs`, two lives in `tests/lives.ts`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — SOCIAL ENGINE: who looks, what one knows, and a yellow car (package D8b)

- **What:** a washing line on the telephone where only what has happened can be hung, whoever looks at it, what that brings and what it costs, going out live, and being laughed at; thirty secrets of thirty people, heard in two halves on two days, kept, told, carried on or sold; a kindness that is asked back; a match struck between two adults, two sentences and an evening; the quarter's paper of two leaves on Saturdays, wrong one time in three; something said at a door in April that comes back in August and says where it comes from; a yellow car called from the telephone, eight people who drive one, and four mopeds by the minute.
- **Where:** five pages of the telephone (balkon, kibrit, posta, dama, kareli); the notebook's page of secrets; conversations; evenings at the door; a car that comes down Selvi Yokuşu; four mopeds on the pavement; a paragraph on the help page.
- **Limits kept:** no real application, paper, brand or person; everybody in "Kibrit" is of age; nobody can be followed whom one is fond of; a secret is never about a child. The fares are Istanbul's own of 2016, 2017 and 2019, with their sources in PAKETLER.md.
- **Unchanged:** the look, the save version (11). An older save opens and is looked at by nobody.
- **Proof:** `tests/fame.test.ts`, `tests/dama.test.ts`, `scripts/social-engine/fame.mjs`, `scripts/social-engine/dama.mjs`, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — SOCIAL ENGINE: the life of a quarter (package D8c)

- **What:** a cat that chooses, three dogs and the one that sits down before the door; six rooms with a day of the week, and a society of one's own; a vote for the headman's office, three promises and their reckoning; a council on first Thursdays that builds what it settles, so that it stands in the street and does something there; Saturdays given away, and the papers they earn; a man with a folder, a seal and a pavement that cracks; an evening at home for three to eight people, and three chairs on a pavement that give marks to a room; the dues of a building, whoever lives upstairs, a jar and a chart; a word across the pavement, and everybody running when a blade is shown; a wave, a hug, a dance; a card with three errands every morning, a parcel by courier, and stone, paper, scissors; twenty-eight badges and four sets on a shelf.
- **Where:** the notebook's page "Mahallen"; the street (key Q and a button on a phone; paws at one's side; a lamp, a bench, a garden where there was nothing); doors with an hour (the headman's office, the soup kitchen, the pier, six rooms); the telephone's page "Hediye"; a new paragraph for each on the help page.
- **Limits kept:** no party, politician or slogan; nobody has to do any of it, a missed day costs nothing and nothing counts down; the wrong answer to the man with the folder is always paid for; no animal is hurt in any scene.
- **Unchanged:** the look, the save version (11). An older save opens; the card is there on the next morning.
- **Proof:** six new test files (`tests/quarter`, `sokak`, `kopek`, `meclis`, `bina`, `kart`), six new browser checks of the same names, `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — Polish across the site: the home page, Sources and nine games

The owner asked for one careful pass over everything except SOCIAL ENGINE (which is being worked on). Every page and game was
opened at 320, 390 x 632, 844 x 390 and 1280 px, entered, and played by a random walker that measured each screen (text that leaves
the screen or is cut, text under 11 px, touch targets, contrast, names of controls, errors). The approved look is unchanged; rules
and saves are untouched. What was found and repaired:

- **Home page:** the count on a shelf plate ("5 oyun") fell to 9 px on a phone held sideways; it now stays at 11 px.
- **Sources:** on a phone held sideways the shelf filled the whole first screen; it now gives way so the page's name is seen.
- **Tab titles:** every page now reads "Name · TarikLab" (some said "| TLab", two had no site name).
- **HANEDANIAN:** the name was cut at the right edge at 320 px and the first button lay under the fold; "Destan" broke as "Dest/an"
  beside its two links, which now take a line of their own on narrow screens; the vote line in the top bar has a full touch area.
- **ADDICTED:** on a 390 x 632 phone the 18+ panel covered half of the logo; names in the choice grids were 8.5 to 9.5 px and
  "Ketamin" broke in the middle at 320 px (now whole, 9.5 to 10.5 px, four columns on the narrowest phones); the faint text colour
  failed its contrast and is a shade lighter; a few labels of 9 to 10 px are 10.5 px; a notice no longer lies on the phone's title
  and close button while the phone is open; the guide's close button and its tasks have a full touch area; the logo's flicker stops
  for players who asked for less motion.
- **Apartman:** the small plates and faces on the plan have a full touch area on phones; the four quality choices stand in two tidy
  rows instead of leaving one alone; a plate's note no longer covers the title of the map settings.
- **SON KÖY MANAGER:** the marks on the village (24 to 28 px) have a full touch area; the way back to the games is tall enough to hit.
- **Racon Manager:** faint ink on paper and on the police file, and the "küs" stamp, now pass their contrast.
- **TC SIM:** on phones narrower than 360 px the portrait button had no name for a screen reader.
- **FETRET, TC SIM: Boardworld, Çete Savaşları:** looked at on all four screens and played; nothing needed changing.
- **Saves:** no field, no key. **Sound:** none.
- **Proof:** the measuring scripts live outside the repository; the checks of each game and the pinned files were renewed.
- Native follow-up: yes, the same style changes where the app carries these games.

## 2026-12-25 — SOCIAL ENGINE: what one feels, and what one's hands are for (package D9a)

- **What:** a name for the mood of the hour, with its reasons written under it; one large thing to want of a life, small wishes that come and go, fears that are born on a day that hurt; a character that lives its free hours by its own nature; a kitchen with twenty-four dishes, a plate for a neighbour, food that goes off, a pan on fire; six things that break down, a plug to be pulled and a shock for whoever forgets it; music, painting, mending and four pots on a balcony, five courses of six evenings, an open microphone on the last Friday of the month; three small games of the hand (a flame, three strings, a box of wires), each of which can be left to the dice.
- **Where:** a small face beside the needs; the notebook's page "Hayat", group "Sen", with four new pages; the stove, the saz, the easel, the bench and the balcony at home; two rooms with an evening of the week; a new choice for free time in the daily routine ("Canı ne isterse"); four new paragraphs on the help page.
- **Limits kept:** no method is taught for anything that could hurt somebody (the only thing said about a burning pan is what puts it out); nobody has to wish for anything, and a wish that is forgotten costs nothing; no despair is played: whoever is low is offered company, a walk, a doctor.
- **Unchanged:** the look, the save version (11). An older save opens; the mood is there on the next morning.
- **Proof:** four new test files (`tests/hal`, `ev`, `hobi`, `el`), one new browser check (`hal`), `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — SOCIAL ENGINE: a body, and an evening out (package D9b)

- **What:** a gym in a cellar, with a body that shows what is done with it (three builds, shoulders, a sleepless face), a box without a name that is paid for later; ink, beards and nails that a mother, a boss and a police station notice; a programme of films, plays, somebody with a microphone and a band on the square, one promise at a time, somebody who comes on their own feet and has an opinion on the way out; a table for two; a library with a pencil in its margins; presents chosen for one person; a door, a floor and a booth of light at Sokhane; two Saturdays a month between ropes, eight chairs of arm wrestling, a range with a cup; four more small games of the hand; four more wishes, and a daily routine that goes to them by itself.
- **Where:** the cellar opposite the bakery, the kiosk on the square, the room above the headman's office, the second floor of the arcade, the barber, the hospital (removing ink); the notebook's page "Hayat", group "Akşam"; an app "Akşam" on the telephone; "Salon" in the daily routine; two new paragraphs on the help page.
- **Limits kept:** no ideal weight, no diet and no figure to aim for is written anywhere; what is in the box is not named, nor how much of it or how; nobody in a ring is carried to a hospital; whoever is asked out or drinks beside one is a grown-up; every film, play, band and book is made up.
- **Unchanged:** the look, the save version (11). An older save opens with an empty diary and its own figure as the measure of itself.
- **Proof:** three new test files (`tests/gezi`, `govde`, `ring`), more in `el` and `ties`, one new browser check (`aksam`), `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — SOCIAL ENGINE: what is played, and what the water is for (package D9c)

- **What:** a cellar with two green tables, eight people to be beaten one after another, two machines with five names on their glass and four computers; the same two machines at home; a hoop at the edge of the market place with five people under it and six children on Saturday mornings; a tin cup that goes round three evenings a month; one race a month along the sea road, in one's own car, with a police car, a neighbour who wakes up and a wing to be paid for; five places to swim to, a towel and too much sun, a ring at the bottom of the sea that belongs to somebody; a rowing boat; a basket on the grass and two in a boat as an evening out; two weeks of lamps in summer; snowballs, a wash tub and a man of snow in winter; seven more small games of the hand.
- **Where:** the arcade's cellar (sign "Jeton"), the hoop beside the pitch, the boats at the end of the Kangele pier, the market place from 20 July to 5 August, the square when it has snowed; new groups on the counters of the quay, the tower, the coffee house, the pitch and the car meeting; the notebook's page "Hayat", group "Oyun ve su"; two new paragraphs on the help page.
- **Limits kept:** whoever has been drinking, or cannot keep their eyes open, is not let near a wheel or the water, and a race is paid for (the car, the peace of the street, the police); nobody dives alone, and the page says when to come up; nobody can live on any of it; children are only ever played with, taught and taken to a fair; every machine, team, boat and driver is made up.
- **Unchanged:** the look, the save version (11). An older save opens with nothing beaten and nothing on its shelf.
- **Proof:** two new test files (`tests/oyun`, `su`), more in `el` and `ties`, one new browser check (`dis`), `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — SOCIAL ENGINE: small work, a journey, and what the street gets up to by itself (package D9d)

- **What:** eighteen things that happen in the street without anybody having asked for them, six of them with a life hanging on it; somebody who runs with a bag and can be run after; a heart kept going with one's own two hands, a card in the pocket, a Saturday over a doll; eight doors before it is light and ten bins after dark; a counter with fourteen places on it, a ticket with an hour, a key that is left with somebody, three to five moments there, a card that arrives after one has; a booklet, a stamp, what a border cost that year.
- **Where:** the street itself; in front of the bookseller's shutter from five; the lane beside the barber's; under Yokuş Han; new groups on the counters of the police, the registry and the clinic; the notebook's page "Hayat"; three new paragraphs on the help page.
- **Limits kept:** what is said about first aid is what a first-aid course says and no dose of anything is named; nobody dies on a page because the player chose wrongly; nothing happens to the child who is lost but being found; whoever collects paper from bins is not laughed at; every place is real as a place, and every house, person and firm in it is made up.
- **Unchanged:** the look, the save version (11). An older save opens with nothing going on in the street and has never been anywhere.
- **Proof:** three new test files (`tests/olay`, `ufak`, `yol`), more in `el` and `ties`, one new browser check (`yol`), `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — SOCIAL ENGINE: what the years bring by themselves, and what has been promised (packages D9e and D9f)

- **What:** eleven days that come on their own day and at their own hour (hail in July 2017, fifteen seconds in September 2019, a piece of news in March 2020 and what followed it for two years, a February, a hundredth birthday); doors that are shut when they were shut, a wage and a till that are smaller for it, a needle when one's age is called; an evening without current two to five times a year, a day without water; a bag by the door and a policy for the walls. A name under somebody else's loan and somebody's under one's own; a wardrobe against six notes; an afternoon that is nobody's idea; a mother or father who cannot be alone any more; a foster child; a sheet of paper in a drawer; the birthdays that end in a nought; two things that change hands without money.
- **Where:** the street, the doors (a paper on the glass), the ironmonger's, the bank, the furniture shop, the hospital, the headman's office; the notebook's page "Hayat"; the help page.
- **Limits kept:** nobody who governed, spoke or decided is in it; nobody dies on a page because the player chose wrongly; nothing happens to the child who comes, and the child is never sent back; everything can be declined; no dose and no treatment is named.
- **Unchanged:** the look, the save version (11). An older save opens with nothing promised, and meets the days that are still ahead of it.
- **Proof:** two new test files (`tests/donem`, `vefa`), more in `ties` and `gezi`, two new browser checks (`donem`, `vefa`), `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — ADDICTED: four literary neighbours and a bookshelf (v17)

- **What:** the first wave of the owner's cast (`docs/npc/TarikLab_NPC_kadrosu.md`) moves into the neighbourhood under in-game names: Mermer Usta at the corner table of the tavern, his daughter Safiye in the clinic queue and on a park bench, Sidre who owns the tavern and serves soup instead of a glass, Meryem Han under the stairs of the garage hotel with a glass of water. Each keeps a daily programme, five steps of closeness, a memory of the last five things about the player and news that travels in a day; each has thirty lines in one voice. Four small stories with two ways and a refusal each (a paper bag with two rooster lollipops, a planted banknote, the walk home, the boatman), two quests, two keepsakes, three ways towards recovery, a line each in the epilogue. The support centre has a shelf: eleven passages in their original language, all first published before 1929.
- **From the Grok content pack (draft #551), checked against the code:** seven reworded lines of the Voice, Deniz, Kaan and Hasan, one scene ("Kaçıncı?"). The other scenes are not taken yet; several rest on rules the game does not have.
- **Where:** the map (four new people one can talk to, somewhere else in the morning, after noon and towards evening), the action lists of the tavern, park, support centre, grocery and back street, four event scenes, the bag, the ending.
- **Limits kept:** everybody is an adult; no amount, method or source; no scene behind a door; nobody is only good or only bad; names are the game's own.
- **Unchanged:** the look, the save key, the balance of the random events (the new stories are queued by talks, never drawn). An older save opens with four strangers in it.
- **Proof:** `src/games/addicted/test/komsu.js` (programme, memory, news, every way of every story, old save, limits, twenty whole games), `python3 src/games/addicted/test/hepsi.py`.
- Native follow-up: no.

## 2026-12-25 — Apartman: six people who come and go

- **What:** the first wave of the owner's cast for Apartman (`docs/npc/TarikLab_NPC_kadrosu.md`): Mazlum Davacı, Leyal Teyze, Firuze Kadın, Cabbar Dede, Bilal Düzgün and Gürkan Hamamcı. None of them takes a door; they are a neighbour from the block across, a sister on a visit, a cook, the night watchman, a nephew and a lodger. Each has two door stories (a meeting, then a matter with two ways and a refusal), a memory of what the manager answered, five steps of closeness and sixteen lines in one voice, in Turkish, English and Polish.
- **Where:** the door (twelve new stories among the seasonal ones), the phone's Building page ("Gelen giden": who they are, how close, this week's word).
- **Limits kept:** everybody is an adult; no joke about faith, origin or disability; in-game names only; nobody is only good or only bad.
- **Unchanged:** the sixteen neighbours, the look, the save keys. An older save opens and has met nobody.
- **Not taken:** the Grok pack's three scenes for Apartman; one pays a gift from the building's cash, which the rules forbid.
- **Proof:** `scripts/apartman-konuklar.test.mjs` (cards, three languages, both ways of every story, memory, six played years, old saves), the other Apartman tests unchanged and green.
- Native follow-up: no.

## 2026-12-25 — TC SIM and Boardworld: the shared neighbourhood says what SOCIAL ENGINE says

- **Why:** the owner's rule: TC SIM, Boardworld and SOCIAL ENGINE are one life in three forms, so their content has to agree. The form of each game stays as it is.
- **What:** five tables of the shared Daramcık pack had fallen behind SOCIAL ENGINE and now carry its values. Amhane stands in the place of the appointment flat, costs 400 lira and lets nobody in without a condom (the door sells one); the hotel's risk is 0.02; four jobs a day instead of five; the sentences for burglary, extortion, robbery and dealing are SOCIAL ENGINE's; the nine further offences of SOCIAL ENGINE are in the list of sentences; the four substances are named and used in SOCIAL ENGINE's plain words, without a quantity or a way of taking them.
- **Six further substances** (bonzai, methamphetamine, ecstasy, ketamine, a sedative, a pain capsule) came over with SOCIAL ENGINE's prices, risks, after-effects and sentences, in three languages; the owner asked for them the same day. Ten in all, as there.
- **Still different, and listed as known:** a vest and a first-aid bag that belong to SOCIAL ENGINE's fights.
- **Tool:** `node scripts/daramcik-pack-audit.mjs` compares every table of the pack with SOCIAL ENGINE (27 the same, 2 known).
- **Unchanged:** the 43 neighbours and their lines (generated from SOCIAL ENGINE as before), the screens, the saves.
- **Proof:** `scripts/amhane-pack.test.mjs` (rewritten for three doors and the rule at the door), `scripts/daramcik-pack.test.mjs`, the Boardworld and TC SIM tests of the pack, English and Polish complete (`scripts/daramcik-locale-apply.mjs --check`).
- Native follow-up: no.

## 2026-12-25 — Racon: six literary neighbours

- **Why:** the owner's roster of literary neighbours (`docs/npc/TarikLab_NPC_kadrosu.md`) gives Racon six people of its first wave.
- **What:** Bodrum Reis (tavern keeper and councillor), Profesör Muin (the patron nobody sees), Muhsin Mosko (the headman's adviser), Mesut Tedik (a draper who wants out), Cengiz Basın (the neighbourhood paper) and Efe Rokas (the man at the bend of the road). Each has a record in the cast, a drawn face of his own and a story of three papers: a meeting that reads differently for each kind of boss, then one of two second papers, depending on how the meeting went. Every paper has two ways and a refusal; each way pleases somebody and costs something; every answer returns as an echo. 18 papers, 54 answers, 54 echoes, in Turkish, English and Polish.
- **Unchanged:** rules, numbers of the existing stories, saves (the new chains start idle in an old save, as every chain does), screens.
- **Proof:** `scripts/racon-komsular.test.mjs` (both branches of all six, echoes, three languages, the roster's rules); the two counts in `scripts/racon-apartman-content.test.mjs` are raised on purpose (22 people, 40 chains, 141 papers, all reachable); `node scripts/racon-dil/kontrol.mjs` finds no sentence without a translation; looked at on 390 x 632, 320, sideways and desktop.
- Native follow-up: no.

## 2026-12-25 — Çete Savaşları: six literary acquaintances on the telephone

- **Why:** the owner's roster (`docs/npc/TarikLab_NPC_kadrosu.md`) gives Çete Savaşları six people of its first wave.
- **What:** Pertev (the informant on the payphone), Volfram Bey (the old man behind the betting ring), Cino Paşa (former convict, puppeteer), Tuğrul Dolu (gambler), Ferhan Pala (the poet who collects his own tax) and Alime Yuvan (pawnbroker) stand in a new page of the Contacts app, "Tanıdıklar / People / Znajomi". Each can be found at a place and at hours of their own. The first talk of a day brings the boss closer through five steps; at 20 a job opens, at 60 the secret is told. A job has two ways and a refusal; every way pleases one of the six and hurts another, and is settled face to face. They remember the last five things, say the day after how their own job ended, and talk about each other's. On a new day at most one of them rings: once to introduce themselves, once about a job left open. No more than three of these jobs lie open at once. 23 lines and a job each, in Turkish, English and Polish; six drawn faces of their own.
- **Saves:** three new fields (`baglanti`, `baglantiArayan`, `baglantiGun`), filled in for an older save and cleaned for a damaged one; the save version and the storage key are unchanged.
- **Money:** the six jobs together pay less than 40,000 lira, once; talking costs nothing and earns nothing but closeness.
- **Proof:** `src/game/baglantilar.test.ts` (14 tests: hours, steps, the secret, both ways and the refusal of every job, memory, gossip, the daily call, the ledger in three languages, old and damaged saves); all 105 tests of `src/game` and `src/lib`; `scripts/cete-telefon-browser.mjs` (126 pages at seven sizes); looked at on 390 x 632, 320, sideways and desktop with jobs open.
- Native follow-up: no.

## 2026-12-25 — Son Köy Manager: six literary neighbours

- **Why:** the owner's roster (`docs/npc/TarikLab_NPC_kadrosu.md`) gives Son Köy Manager six people of its first wave: one who comes back to the village, ones who shout or whisper in it, and one who would rather not be moved.
- **What:** Lütfü Toprak (back from the city with a whetted scythe), Vasfi Ağa (the hunting horn and a silent daughter), Belma Benli (five daughters and a house that goes to a cousin), Kâşif Efendi (fourteen pages of compliments), Feyzullah Dede ile Bergüzar Nine (the house under the plane tree, in the way of the road) and Bahadır Nihil (the medical student with the jar of frogs). Each arrives with a request; if the headman helps, their matter comes later with two ways of settling it, and taking one shuts the other. 18 requests with their own button words, 57 lines overheard in the village that follow what was decided, in Turkish, English and Polish.
- **Rhythm:** these requests have a place of their own at the door, so the two usual requests come as before. At most one is open and at most one comes in a month: the six arrivals in months 2 to 12, their matters from month 13.
- **Unchanged:** the twelve villagers, the rules of the usual requests, saves (an older save simply starts to see the neighbours).
- **Proof:** `scripts/son-koy-komsular.test.mjs` (10 tests, whole games played three ways); the game's seven other test files pass unchanged; Polish complete (`scripts/son-koy-manzara.test.mjs`); looked at on 390 x 632, 320, sideways and desktop.
- Native follow-up: no.

## 2026-12-25 — Hanedanian: eight literary guests

- **Why:** the owner's roster (`docs/npc/TarikLab_NPC_kadrosu.md`) gives Hanedanian eight people of its first wave, with trait keys already checked against the game's rule of opposites.
- **What:** Gülgemiş Han, Enkin, Dide Hatun, Arda Han, Mordan, Rüstem Pehlivan, Küntogdı Bey and Odgurmış knock at the camp once each, one every seven years from the fifth; the map code turns the order. Each arrival has three choices: take the guest in (at a price), another bargain, or see them off. A guest who stays is a member of the house with their own name, traits, numbers and face, works every year, ages and dies, and cannot inherit; no more than two stay at once. Some years later the guest brings a matter of their own, again with two ways and a way out. 16 events in Turkish, English and Polish.
- **Also fixed:** the Kurultay paper showed "undefined / 28" for a house that had lost its last province; it now shows 0.
- **Balance:** measured again with the bots on 24 maps (`scripts/hanedanian-campaign-probe.mjs`): easy 22 and 24, normal 15 and 18, hard 8 and 15 wins; a bot that does nothing still never wins. The table in `docs/hanedanian/OYUN.md` carries the new numbers. Stories for a given map code differ from before, as with every change of the events; saved games go on as they are.
- **Proof:** `scripts/hanedanian-konuklar.test.mjs` (7 tests, whole campaigns); the game's nine other test files pass; looked at on 390 x 632, 320, sideways and desktop.
- Native follow-up: no.

## 2026-12-25 — FETRET: four fictional cards from the literary roster

- **Why:** the owner's roster (`docs/npc/TarikLab_NPC_kadrosu.md`) allows FETRET four entries of its first wave, and only as fiction: a companion, a stargazer, a tale that is told and counsels that are read. History in this game rests on the Turkish Historical Society.
- **What:** four cards in the pool: the camp barber Partal Benjamin, the old stargazer Bilgin Yıldızcı, a storyteller who tells of the champion Rüstem, and a scribe who reads the counsels of Ögdülmiş. Nobody was added to the cast of historical people. Every card is labelled `alternatif`, has `KURGU` first among its sources and says in its note what is invented. Three choices each, every one with a price; English and Polish complete.
- **Sources read for the frame:** four entries of the TDV İslâm Ansiklopedisi (Meddah, Kıssahan, Şâhnâme, Kutadgu Bilig), added to the source list. The note of the last card says that no document shows the Kutadgu Bilig being read in the Ottoman lands in those years.
- **Unchanged:** rules, numbers, the other 391 cards, saves.
- **Proof:** `node scripts/fetret-kart-denetle.mjs` (clean, 395 cards, all with a picture), `scripts/fetret-kart-ceviri.test.mjs`, the card, event, text and game tests of FETRET.
- Native follow-up: no.

## 2026-12-25 — Son 100 Gün comes back, rebuilt

- **Why:** the owner found the archived game well written but without an aim: random play ended "unfinished" in 65 of 100 games, always pressing the first button in 93, and a turn on a phone was a form five screens long.
- **What:** a new game on the old idea, in Turkish, English and Polish, 18+. Three things to finish out of eight, seen in the first minute and always in the bar; twenty weeks with one event and one day of one's own; three people with requests, moods and a memory; promises with a date that come back when broken; a book that weighs what was done, read by Vakur; Mahir's offers with a price that somebody else pays; nine endings in Heaven, Limbo and Hell. About 200 cards. Twenty-four scenes and nine portraits, moved by a light canvas layer; a calendar leaf between the weeks; colours that fade towards the end. Places of Daramcık from the other games.
- **Saves:** the key is unchanged. Version 2 holds the whole state, so later changes of cards cannot spoil it. A running save of the first edition is replayed by the frozen old engine and goes on at the same day with the same people, money and body; its original stays inside. Finished ones show their own ending. Ten real old saves are in `scripts/fixtures/son-100-gun/`.
- **Catalogue:** out of the list of closed games, back at `/oyna/son-100-gun`, the eleventh book of the home page (sixth on the lower shelf; the shelves are a little narrower on phones and spines stay wide enough for a finger), Sources, site map, shared picture.
- **Measured:** `scripts/son100-policies.mjs`, eight kinds of player; the table is in `docs/son-100-gun/README.md`. Random play: no ending above 30 %. A turn on 390 x 632 is one screen, 1.14 at most.
- **Proof:** `scripts/son100-oyun.test.mjs` (16 tests), `scripts/son100-browser.mjs` (whole lives at seven sizes and in three languages), the tests of catalogue, shelves, Sources and shared pictures counted anew for eleven games.
- Native follow-up: no.

## 2026-12-25 — Son Köy Manager: the neighbour waits behind the village; Racon's archive record

- **Why:** the first run of the checks on #554 found three things. A neighbour's request stood in front of the usual ones, so a headman who answers in order spent his room on it first; in the policy matrix the careful headman then ended deeper in debt than the one who accepts every investor (175021 against 168706). The test that proves every request can come did not know the new `after` rule. And the record that follows Racon's files since the İhtilal archive had not been told of the six neighbours.
- **What:** `sim.js` adds the neighbour's request after the month's usual ones and keeps a waiting one at the end of the open requests. Costs, effects, texts and the rhythm (arrivals in months 2 to 12, matters in 13 to 18) are unchanged. `docs/racon/IHTILAL_ARCHIVE_CONTINUITY_2026-10-20.json` carries the current hashes of `content.js` and `index.html` with a dated note.
- **Tests:** no check was loosened. `scripts/wave2-depth.test.mjs` passes unchanged in its policy matrix (now 164482 against 169455); its reachability helper puts the first way among the answered requests for a request with `after`, and the test now also proves the other side: with the first way open or never seen, the second does not come.
- **Proof:** `scripts/wave2-depth.test.mjs` 5/5, `scripts/ihtilal-archive.test.mjs` 3/3, the eleven Son Köy test files, pinned files renewed.

## 2026-12-25 — SOCIAL ENGINE: twelve neighbours out of books (package E2)

- **What:** twelve people who have read themselves somewhere (in works whose copyright has run out), who come two by two in the first weeks, each with hours and places of their own, a way of talking, five things they keep of the player, a secret, and something they want that ends in more ways than one or is left; pairs of them who talk to each other whether anybody is there or not; how it ends goes round in one day and in three, and on a night programme on the telephone under other names. Eighteen times two things at one hour, of which one is kept and the other is remembered. A notebook for fifteen sentences, in the language and at the length in which they were printed before 1929.
- **Where:** the street, the square (a cart with meatballs), the quay, the coffee house, a park, a tower; the telephone's app "Radyo"; the notebook's page "Hayat"; the cards of the neighbours (a line "Esin"); two paragraphs on the help page.
- **Sources:** read only, nothing merged: the cast list on `icerik/npc-ve-paketler`, the pack of ideas on `grok/icerik-paketleri` (18 of 30 scenes, rewritten; 110 of 111 lines; 15 of 17 quotations).
- **Limits kept:** everybody is a grown-up; whoever comes to a bad end in the book finds help, a friend or another beginning here; no dose, no method; no joke about origin, faith or a body; no real person's face.
- **One life in three games (the owner's rule of 25 December 2026):** the twelve stand among the people like everybody else, and so do their lines; the shared Daramcık pack is written from them and carries fifty-five neighbours now, the lines of the street as this game says them, one more thing to eat and their trades in English and Polish. TC SIM and Boardworld get the copies (`daramcik-lines`, `daramcik-locale`, the Boardworld catalogue); no price, wage, chance or save field of theirs changes. What the twelve want, keep and hide stays here.
- **Unchanged:** the look, the save version (11). An older save meets them in the weeks after.
- **Proof:** two new test files (`tests/edebiyat`, `cakisma`), more in `ties`, two new browser checks (`edeb`, `cakis`), `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — SOCIAL ENGINE: a second shelf, a yard, and what the road sends by post (package D9g)

- **What:** a story written a sentence an evening, a magazine that answers in weeks, a hundred copies and a Saturday to sign them; six things knitted on two needles; twelve photographs that wait for their weather and are of the place where one stands; twelve birds with their months; a pantry filled in August with whoever has a knife; twelve boards on which it is one move to mate; a series that is filmed in the quarter; a table of concrete in a yard and six people round it; a microphone on Thursdays; a camera in one of two boxes, a fine that is cheaper for a fortnight, an inspection once in two years, a hatchback for a day; a form for whoever is sixty-five and has nothing.
- **Where:** the notebook's page "Elinin işi" and the shelf behind it, the kitchen, Nuri Amca, the square, the cellar "Jeton", the club, the lot, the telephone's page "Araç", the headman's office; the help page.
- **Limits kept:** the names of the series, of its actors and of the magazine are made up; nobody is fined by lot; no picture or sound file.
- **Unchanged:** the look, the save version (11). An older save opens with an empty shelf and nothing written against it.
- **Proof:** two new test files (`tests/zanaat`, `trafik`) and a small chess engine that plays the twelve boards; more in `el`, `oyun`, `ring`, `vefa` and `ties`; a new browser check (`zanaat`); a new kind of life in `watcher`; `docs/social-engine/BALANCE.md`.
- Native follow-up: no.

## 2026-12-25 — ADDICTED and Çete Savaşları: what was worth keeping from the Grok pack

- **Why:** the owner asked to take what is useful from the draft pack (#551, 47 files of ideas and lines) and to throw the rest away.
- **How it was chosen:** every pack was read against the code. SOCIAL ENGINE had already taken its part in its own work. In Racon, Apartman, Son Köy Manager, FETRET and Hanedanian the proposals were there already in another form (Nuri at the door, Fazıl's rounding, the ladder in the storm, the changed sign, the book as a gift, the counsels that are read). TC SIM and Boardworld proposals were written without reading their event files and repeat existing choices. Çete scenes assumed daily wages for perks, which the game does not have. Sayings without a known source stay out.
- **ADDICTED:** four scenes, rewritten to fit the rules: shaking hands at work, Nuri's book on the eve of the Friday cut, the empty chair after Kaan's death, and Deniz who counts the days too. Kaan's debt can be paid by half, once. One proposal was refused because it contradicts the code (the old debt to Sami: it is cancelled when Cemo goes).
- **Çete Savaşları:** three street lines reworded (one named a real messaging app), in Turkish, English and Polish; the old sentences keep their translations, so an old log still reads right.
- **Saves:** new optional fields only (`kaanYarim`, `nuriAtla`); old saves open as before.
- **Proof:** ADDICTED `hepsi.py --hizli` 11/11 with new checks for every scene, consistency audit over 880 games without a finding, endings over 600 random games in the same proportions as before; the scenes looked at on 390 x 632, 320, sideways and desktop; Çete 83/83.
- Native follow-up: no.

## 2026-12-26 — Son 100 Gün before its release: one damaged save no longer closes the whole menu

- **Why:** the owner gave the word to release Son 100 Gün (#559) together with the lines kept from the Grok pack (#558). 126 damaged saves were opened in a real browser first. Three of them, all with an ending the game does not know, stopped the first screen, and with it the way to the other two slots.
- **What:** `kayit.js` checks the ending against the list of the nine. A finished game with an unknown ending is shown as not readable and stays where it is; a running game goes on without it. The pictures of the stairs and of the three places are fetched on the last night, so that the last door opens at once on a slow line.
- **Saves:** same keys, nothing is written or deleted on opening.
- **Proof:** `scripts/son100-oyun.test.mjs` 16/16 with the new cases, `scripts/son100-browser.mjs` 14/14, the same 126 damaged saves without an error; the home page with eleven books looked at on 390 x 632, 320, sideways and desktop.
- Native follow-up: no.

## 2026-12-26 — Çete Savaşları: a browser check no longer hangs on a die

- **Why:** `scripts/cete-telefon-browser.mjs` does a job four times and waits for its receipt. A job succeeds 96 times in 100 at best, and one that fails gives no receipt, as it should; so the check broke by itself now and then (seen on #560 and here).
- **What:** those two scenes keep the dice on the good side (`luck`). Every assertion stands as it was; the game is unchanged.
- **Proof:** eight whole runs in a row, `CETE_TELEFON_PASS`.
- Native follow-up: no.

## 2026-12-26 — Repository: the raw FETRET pictures can be put away with the owner's button

- **Why:** a full copy of the repository weighs 1.59 GB, and 1.17 GB of that is not code: twelve `assets/fetret-gorseller*` branches with the raw pictures. The whole history of `main` is 383 MB, the files of today 68 MB.
- **What:** "Eski dalları sil" has a second box, off by default. Ticked, it also lets those twelve go; each passes the same questions as any other branch (exact head of its own closed pull request). `assets/kapak-gravurleri` has no pull request and stays, like every `archive/*`.
- **Nothing is lost:** GitHub keeps the head of #367, #379, #389, #392, #400 to #406 and #410; "Restore branch" on the page of the pull request brings a branch back. The numbers in `docs/fetret/LICENSES.md` stay right. No history is rewritten.
- **Tests:** `scripts/old-branches.test.mjs`. Native follow-up: no.

## 2026-12-26 — SOCIAL ENGINE: the last look at the first quarter (package D10)

- **What:** what is said all day long is not one sentence any more: more than seven hundred greetings, goodbyes, words over the counter, mornings and messages, by the young, the middle-aged and the old, by the hour, the weather and how two people stand; the last forty are not heard again. The street's feed tells small things that are true at that minute instead of every boat that brings nobody. Everything that comes after the first screen travels in eight parcels instead of three hundred files. In the two years of letters on doors a reason is a reason, there is one paper a week at the most, bread by day, and the daily order stays in when everybody does.
- **Measured:** eleven ways to live over two hundred seeds and half a year each, fifty-five lives of five years, the whole tour in three browsers (`docs/social-engine/BALANCE.md`).
- **Unchanged:** the look, every mechanic and every price, the save version (11). An older save opens as it was.
- **Next:** polish and a hunt for faults by ChatGPT Codex, before the map grows (the owner's word of 26 December 2026; `docs/social-engine/PAKETLER.md`, C1).
- Native follow-up: no.

## 2026-12-26 — e-Vatandaş: every telephone has the public service

- **Why:** the owner asked whether every game with a telephone has an app like the state's own service, and to add one where it is missing, each in its game's manner.
- **What it is:** a made-up service, e-Vatandaş (e-Citizen, e-Obywatel). It uses neither the name nor the look of the real one, has no sign-in and asks for nothing to be typed. Every line on it is read from the save, a line that hurts is marked with words as well as colour, and most lines lead to the page that deals with them.
- **TC SIM and Boardworld:** the same papers under the same names (civil record, work, diploma, address and deeds, vehicle, debts, criminal record, military service where the game has them), then petitions, which are weekly decisions or moves that existed already, then the four offices of the quarter. In Boardworld it takes the place of "Kurumlar", so the phone keeps its sixteen squares. In TC SIM the page is called "Devlet dairesi" before the smartphone (2008).
- **ADDICTED:** papers, the doctor's appointment and the block on betting. The sixteenth square was the settings'; they moved to a cogwheel in the corner of the home screen.
- **Apartman:** the building's papers, and two applications once in twelve weeks: the lift inspection (the same one the season sends, red label included) and the municipality's free pest control (+4 cleanliness).
- **Racon Manager:** papers and one petition: a piece of evidence older than eight weeks is struck from the file, ₺1.000, once in four weeks.
- **Çete Savaşları:** papers and a statement at the station: heat −6, once in three days, from 20 up.
- **Son Köy Manager:** the village's papers and two of the desk's own moves (public housing, support for businesses).
- **Son 100 Gün:** it has no telephone to open, so one event card: a night on e-Vatandaş.
- **Not touched:** SOCIAL ENGINE, which is being worked on in its own chat. Hanedanian and FETRET have no telephones in their time.
- **Saves:** optional fields only (`tel.ilaclama`, `flags.dilekceHafta`, `ifadeGun`); no key renamed, old saves open as before.
- **Words:** the notices in TC SIM and ADDICTED that named the real service carry the made-up name now.
- **Proof:** `scripts/tc-sim-evatandas.test.mjs`, `scripts/boardworld-evatandas.test.mjs`, `src/game/evatandas.test.ts`, new cases in `apartman-telefon`, `racon-telefon`, `son-koy-phone` and ADDICTED `v16`; the phone checks in a browser of Apartman (five sizes, three languages), Racon (122), Çete (133 pages) and ADDICTED; every page looked at on 390 x 632, 320 and sideways.

## 2026-12-26 — Irrevocable: a twelfth game and a twelfth book

- **Why:** the owner's own game about a one-way journey from New York to Ushuaia by way of Alaska, in a camper, with a dog; he played it and gave the word to publish.
- **What:** `/oyna/irrevocable`, source in `src/games/irrevocable/`, page files built by `scripts/irrevocable/build.mjs`. Turkish, English and Polish, following the site's language button. A leather book in dark ochre with a camper driving into the sun; under a hand the sun burns, the tail lamps come on and the wheels leave dust, and one enters through the sun. On the smallest phones the last book of a shelf leans over its neighbour instead of over the edge of the screen. The shelf of Sources is measured for twelve spines, so a phone no longer squeezes them. Strategy & Management now holds six books, like Life & City.
- **Sound:** the owner kept the car radio of the game (26 December 2026): synthesised, only after the first touch, with a switch. `scripts/silence.test.mjs` gives it the same narrow exception as SOCIAL ENGINE and a test of its own. No vibration.
- **Saves:** new keys `irv.*`; nothing of another game is touched.
- **Proof:** `scripts/irrevocable-oyun.test.mjs`, the shared checks of the home page and Sources with twelve books, the built site looked at on a phone and a desktop.
- Native follow-up: no.

## 2026-12-26 — Irrevocable: the first screen on a small phone, and the language of the bar

- **What:** on 320 px the names of the languages stay on one line. Inside the site the game opens in the language the bar shows, Turkish when nothing was chosen, instead of the browser's.
- **Unchanged:** a language chosen in the game stays until the bar changes; opened alone, the game still follows the browser. Saves and keys as they were.
- **Release:** together with the guides below, on the owner's word.
- Native follow-up: no.

## 2026-12-26 — Guides: branches are no longer built at Cloudflare

- **What:** `AGENTS.md` and `OPS.md` say what is true since 24 December 2026: previews of branches are off, only a merge into `main` takes build minutes, about one and a half. The rules stay: push once when the work is finished, one release for a finished piece.

## 2026-12-26 — SOCIAL ENGINE: e-Vatandaş on the telephone, and room for more than one quarter (package W1)

- **e-Vatandaş:** the twenty-first application, under the same name and with the same papers as in the sister games. Eight papers read from the life as it stands (a clean record says so, and how many need looking at is said in one sentence), each of them leading to its own page or counter; five applications that go through the rules that were there. Nothing is saved, no figure was changed.
- **W1:** the map is no longer the only one. A quarter is one file of data (`world/areas/<city>/<district>/<quarter>.ts`), fetched when somebody goes there; piers, stops and one's own car lead to it, and a life can be saved there. Until a second quarter is on the list the player sees no difference.
- **Proof:** 620 saves of twenty lives are the same byte for byte, twenty views by day and by night the same pixel for pixel; forty-five kinds of life spent three days each in a quarter written for the tests, 2,089 buttons pressed.
- **Files:** rules, words and pages lie in nine folders by subject (`docs/social-engine/DOSYALAR.md`); how to write a quarter is in `docs/social-engine/SEMT_REHBERI.md`. `world/people.ts`, `world/lines.ts`, `ui/app.ts` and `ui/audio.ts`, which other scripts read, stay where they were.
- **Saves:** optional fields only (`place`, `yolda`, `areas`, a neighbour's `area`), written when somebody leaves Daramcık. The version stays 11.
- Native follow-up: no.

## 2026-12-26 — SOCIAL ENGINE: Kadıköy itself (package W2)

- **What:** the first real place one can go to, by bus, ferry, underground or on foot: the pier and its square, Altıyol with the bull, Bahariye with its tram and the opera, the fish market, Kadife Sokak, Moda, and Haydarpaşa across the water. The places and their order are the real ones; all 25 shops and houses and all 43 people are made up. Four posts with twenty things that come up in them, five stories with fifteen ends, and a day of the year of its own. One can work there and live in Daramcık, or the other way round.
- **How:** posts, stories, the day, the tram line and the landmarks are data beside the map (`kadikoy.ts`, `kadikoy.yapilar.ts`), checked by `tests/semt-kurallari.ts`; the rules of work read a post as it stands from where the player is. The shared new-day card (`public/games/shared/canlilik/social-engine.js`, this game's own profile) names the place one is in.
- **Saves:** no new field. `career.job.post` may now name a post of another quarter (`kad.pasaj`); an older build would not know it, a newer one always does. The version stays 11.
- **For the places to come:** thirty more, one in each district of the three cities, are to be written by ChatGPT Codex in this same format (the owner's word, 26 December 2026). `scripts/social-engine/semt-yeni.mjs` starts a place, `semt-bak.mjs` checks it, says when a file that is not the place's own was touched, and takes its pictures; `docs/social-engine/YERLER.md` lists them. Coaches from other cities stop at one place of each city.
- **Proof:** `tests/kadikoy.test.ts`, `tests/semtler.test.ts` (every listed place), `scripts/social-engine/semtler.mjs` in the page checks.
- Native follow-up: no.

## 2026-12-26 — Irrevocable: no radio and no sound

- **Why:** the owner found the music unnecessary and asked for the radio to go entirely.
- **What:** the synthesiser, the channels with their hosts, the chip on the screen, the app in the phone, the button and box while driving and the key R are gone. Tomorrow's weather comes from satellite internet alone. In the stories people still speak of radios.
- **Silence:** `scripts/silence.test.mjs` is back to one exception, SOCIAL ENGINE; Irrevocable is held to the rule like every other game.
- **Saves:** unchanged. The old preference `irv.radyo` is simply not read any more.
- Native follow-up: no.

## 2026-12-26 — SOCIAL ENGINE: moving house (package W3a)

- **What:** rooms can be rented in every quarter one has been to, at that district's price. The lorry comes the next morning at nine: carry, take leave, meet whoever looks down the stairs of the new house. One sleeps, eats, pays rent and lets days go by there as in Daramcık; the shop, the school and the friends stay where they are, a post is reached from the stop, and a move to another city ends it.
- **How:** `sim/family/tasinma.ts`; `homeOfTier` reads the home from the quarter it is in, so that nobody who asks for it had to change.
- **Saves:** optional fields only (`home.semt`, `tasin`, a neighbour's `isi`). A life that has not moved is the same byte for byte: 620 saves of twenty lives. The version stays 11.
- **Proof:** `tests/tasinma.test.ts`, `scripts/social-engine/tasinma.mjs` in the page checks; thirty-seven kinds of life lived eighteen days each in Kadıköy.
- Native follow-up: no.

## 2026-12-26 — SOCIAL ENGINE: a closed house in Kadıköy (package K1)

- **What:** Kaybolanlar Kulübü, asked for by the owner for Kadıköy alone. Behind the seventh machine of a laundry two people broadcast from half past eleven to half past two. One listens at the glass for three nights, answers a question, and is let in: three callers a night, a third line that never speaks, a shelf of lost things to be carried back to whoever lost them. People, words and record titles are the game's own.
- **How:** data beside the quarter (`world/areas/istanbul/kadikoy/kulup.ts`), rules in `sim/play/kayip.ts`. A building may now be `gizli`: no hours, no mat, no mark on the map, and its door does not open to whoever pushes it.
- **Saves:** one optional field (`player.kayip`), written at the first night one listens. Two new neighbours move into Kadıköy the next time a life is there. A life that never leaves Daramcık is the same byte for byte. The version stays 11.
- **Proof:** `tests/kayip.test.ts`, `scripts/social-engine/kayip.mjs` in the page checks.
- Native follow-up: no.

## 2026-12-27 — SOCIAL ENGINE: property away from home (package W3b)

- **What:** in every quarter one has been to, a flat of each of its five sizes is for sale at that district's price: bought from the agent's page or the paper on a door, let and mended over the telephone, lived in after a lorry has come. One of three managers sees to it all for eight in a hundred of the rent and writes an account on the second of the month; one of them can be caught at it.
- **How:** `sim/money/uzak.ts`, `sim/money/mudur.ts`. Nothing is written in a quarter's file for it: the listings come from its homes and its district.
- **With it (W3c):** reputation, how many know one and how wanted one is belong to the quarter one is in (`sim/street/yeradi.ts`); they are put by when one leaves and taken up again when one is back. The file at the courthouse and the bank's opinion are the same everywhere.
- **And (W3d):** a quarter may have a corner of its own (`Semt.kose`, `sim/crime/yerkose.ts`): in Kadife Sokak two stand of an evening. One is greeted, treats, stands there for a night, or wants the corner and has to hold it.
- **Saves:** optional fields only (`Property.tier`, `Property.mud`, `player.mudur`, `areas[…].ad`, `player.kose`). The version stays 11.
- **Proof:** `tests/uzak.test.ts`, `scripts/social-engine/uzak.mjs` in the page checks; 620 saves of twenty lives are the same byte for byte.
- Native follow-up: no.

## 2026-12-27 — Site and games: what made a phone freeze

- **Why:** the owner's report, "freezes and trouble all over TarikLab on the phone".
- **Weak line:** a game that was already on the phone still asked for each of its 40 to 142 files at every opening: 4 to 12 seconds on a weak line, and no game at all on a line that is up but silent. The site's worker now asks one question, which release is out (`/surum.json`), and opens the copy it has while that is the answer. Every release has a store of its own per game folder, a file is kept only when it is byte for byte the one the build listed, an open page keeps the release it began with, and one release back stays. `scripts/release-files.mjs` is the last step of the build. Without `surum.json` the worker behaves as before.
- **TC SIM:** the frame of the living room carried the mark of a settings button and collected one more listener at every redraw. A tap on the room drew the page again as often as one had played (74 times after half a minute, two to eight seconds on a slow phone), and it silently wrote the choice "still picture". The buttons have a mark of their own (`data-sahne-secimi`). A look nobody chose is forgotten once: `tariklab.tc-sim.sahne.v1` keeps its name and counts only together with the new key `tariklab.tc-sim.sahne.v1.secildi`. Whoever really had chosen it chooses once more.
- **Home page:** the shadow of the brass plates was a filter that was blurred anew for every frame of the living covers; it is a plain shadow now and looks the same. The light that runs over a cover is no longer drawn once it has passed. In WebKit without a graphics card 32 frames a second became 63.
- **ADDICTED:** the heartbeat at the edge of the screen is a second sheet that fades in and out instead of a filter over the whole screen.
- **Proof:** `scripts/release-files.test.mjs` (same release, new release, silent line, no line, wrong bytes, old stores), `scripts/tc-sim-responsive.test.mjs`; all twelve games and the home page opened in WebKit and Chromium on a line that went silent.
- **Saves:** no key renamed, no field dropped.
- Native follow-up: the listener on the frame of the room, if the native TC SIM shares that screen.

## 2026-12-27 — SOCIAL ENGINE • Kadıköy shop branch and local police station (W3e)

- Players can lease the ground floor of Saatli Han, choose a manager, check receipts in person and move money remotely. Local customers pay from their own pockets. A low till stops time and links to the branch book.
- Kadıköy handles custody, release and impounded vehicles at its own station. Charges follow the player. A quarter without a station still uses Daramcık.
- A move takes adopted pets to the new home. Loading an older save reunites a pet left on the previous map with its household.
- Map destinations give long names more room and wrap within the button. The browser audit checks each destination as well as the map panel.
- Saves keep version 11 and the existing keys. The optional branch list lives on the parent shop. No new media or dependencies.
- Coverage includes the shopkeeper bot, old saves, ordinary and narrated days, succession, local reputation, vehicle recovery and touch and desktop trips through both doors.
- No native changes are required.

## 2026-12-27 — SOCIAL ENGINE • Vehicles and passengers (V1)

- Daramcık and Kadıköy now share oriented vehicle collisions, steering, reverse, district-aware services, traffic, accident reports and maintenance. People can take scheduled buses, shared vans, local and cross-district taxis, bicycles and lifts in either direction.
- Keep the existing save keys and version. Vehicle wear, an open report, passengers and seat choices are optional. A held brake is released on load. No new permissions, media files or dependencies.
- Mobile controls add brake and reverse. The game draws the street bus, while the journey controls remain separate from the transition layer reserved for V2. No native changes required.

## 2026-12-27 — SOCIAL ENGINE • Journeys (V2)

- Eighteen real metro and tram lines of Istanbul, Ankara and Izmir, with their stations in order and the day each stretch opened. Places on the map that name a station are joined by rail; a line that is not open yet says its day.
- Every way of travelling now has a scene of its own, drawn by code: metro, tram, bus, shared van, taxi, one's own car or motorbike, a neighbour's car, ferry, coach, on foot and the moving lorry. The clock runs as fast as the scene does. A button, Space, E or Enter skips it; reduced motion shows one still picture.
- The first arrival in a quarter by bus or train used to end at the pier. One now gets off where the vehicle stops. Çankaya has its own traffic, and each quarter's file says where its cars run.
- Saves keep version 11 and the existing keys. An open journey may carry where it began, its line and the taxi fare, all optional. No new permissions, media files or dependencies. No native changes are required.

## 2026-12-27 — CLOCKED: a thirteenth game and a thirteenth book

- **Why:** the owner's own game, made from his idea of a street where time is money; he asked for everything the site needs and kept its sound and its vibration.
- **What:** `/oyna/clocked`, plain files in `public/games/clocked/`, Turkish. A wine-red book: a man in a clock whose hands close on him like scissors; under a hand the rim lights up and a second hand ticks, and one enters through the clock.
- **For the site:** a question for the age before the title, a way back to TarikLab, a page "Nasıl oynanır", licence texts of both typefaces, every button of the title within reach on a phone held sideways.
- **Sound and vibration:** a second exception to the silence of the site (owner, 27 December 2026). Synthesised, only once a life starts, switched off for good if asked; vibration is off until switched on. `scripts/silence.test.mjs` names the files and has a test of its own.
- **Shelf:** Life & City holds seven books. A spine is 38 px or wider on phones from 360 px on; on a 320 px phone it is 34 px (38 before). The check says so.
- **Saves:** new keys `clocked-*`; nothing of another game is touched.
- **Proof:** `scripts/clocked-oyun.test.mjs`, the browser checks in `scripts/clocked/`, the shared checks of the home page and Sources with thirteen books, the built site looked at on phones and a desktop.
- Native follow-up: no.

## 2026-12-27 — SOCIAL ENGINE • Ankara and Izmir, and what each quarter lives by (A2, A3, M1)

- Fifteen quarters can be visited, lived and worked in besides Daramcık, Kadıköy and Çankaya: Ulus, Keçiören, Yenimahalle, Mamak, Etimesgut, Sincan, Gölbaşı; Konak, Karşıyaka, Bornova, Buca, Bayraklı, Balçova, Karabağlar, Gaziemir. Each is one data file that is fetched on the way there.
- Every quarter has places of its own over and above its shops: a pavyon in Ankara, clubs, bars and taverns on the coast, a bath, a cable car, a racecourse, a wholesale hall, an industrial estate. A district that would not have one does not. `world/areas/mekan.ts` holds the kinds and who has what.
- Rail follows the network of December 2026 from the first day, with suburban trains (Marmaray, Başkentray, İZBAN). The calendar and the prices still begin in 2017. A suburban train has a journey scene of its own, and Izmir's streets have the long new tram.
- Night drawing: a landmark's windows light up in the shape of their glass, and only what shines stays bright. Street signs carry a small lamp. The same drawings by day.
- Saves keep version 11 and the existing keys. A table in a pavyon, its unpaid bill and visit counters are optional. No new permissions, media files or dependencies.

## 2026-12-27 — CLOCKED: a map on the screen, keys that say what they do, a calmer clock

- **Why:** the owner played the release: what is what and which key does what was not clear, there was no map, and the game ran too fast.
- **What:** a small map of the street that is always there and opens the Atlas; a strip of keys that lights up the one to press and names the act; on a phone the button itself says "Bakkala gir". A new key, K, opens the watch, and so does a touch on the arm. A tour of six steps in the first life, with the clock standing still.
- **Pace:** 0.82 minutes a second instead of one, a third of that while a choice is read; "Akış hızı" in Ayarlar, "Hızlı" is the old one. Notes stay five to eleven seconds.
- **Balance and saves:** untouched. One month of each of the 29 bots is identical to the recorded one, 60 of 60 weeks of the first edition too. New optional key `clocked-tanit`, new optional fields in `clocked-ayarlar`.
- **Next:** `docs/clocked/GENISLEME.md` holds the plan for four new quarters; `scripts/clocked/icerik-denetle.mjs` checks their content.
- Native follow-up: no.

## 2026-12-27 — CLOCKED: the first new quarter, on the shared branch only

- **Why:** the owner wants the game to grow into five quarters, and nothing goes live until all of it is ready. Everything collects on `clocked/genisleme`.
- **What:** a bus stop on the second day, and Rakkas Çarşısı behind it: a covered bazaar with six shops, three people with a story of five steps, fourteen street scenes and a new day job at the cloth counter. Map, Atlas, saves, deaths and the guide know the quarter.
- **How:** `semt.js` puts the home street aside and back again; `icerik.js` is packed from `scripts/clocked/icerik/*.json`. Without a trip none of it runs, so recorded months stay the same.
- **Balance:** an average day at the counter pays what an average day at the depot pays (31.7 against 31.5 hours). A whole month in the bazaar is not measured yet.
- **Next:** Astra Codex writes the other three quarters and draws the pictures; see `docs/clocked/GENISLEME.md`.
- Native follow-up: no.

## 2026-12-27 — CLOCKED quarter stories and artwork (A1)

- Added three districts of dialogue, daily jobs, messages and street encounters to the content pack on `clocked/genisleme`. Street access follows in A2.
- Four arrival views, twelve interiors and twenty-four portrait frames are stored with their prompts. The game copies come from `icerik-yap.mjs`. The register tracks them as A080–A119.
- The full content check and the browser asset, silence and registry checks passed. Native apps need no changes.

## 2026-12-27 — CLOCKED playable districts (A2)

- Zemberek, Kum Saati and Yelkovan add eighteen doors, three ten-hour jobs and new stops on `clocked/genisleme`. The four districts now use the arrival art, interiors and both portrait expressions.
- All jobs share one daily shift. A saved unfinished shift costs the day. The new ledgers are optional and validated. Storage keys and the original balance tables stay unchanged.
- Chromium covered travel, all 232 choices, services, shifts, saved games and phone layouts. The plain edition matched 60 recorded weeks. The 29 seed-one months matched commit `0460461`. The requested `ay_son.jsonl` reference was absent.
- Branch only. No release or native changes.

## 2026-12-27 — CLOCKED F1: skills, ranks, a bag, home goods and three sides, measured by commuting bots

- **Why:** the plan's next package after the four quarters. Branch `clocked/genisleme` only; nothing is released.
- **What:** four skills that grow by use (Kol, El, Dil, Ayak), ranks after 4, 9 and 15 days in one job, a bag of six, four home goods bought in the quarters and installed at home, pawning, gifts, evidence, and three sides of which only one can be joined, each with one door in the last week.
- **Where:** `gelisim.js`, loaded after the quarters. It uses no dice and only reads the locked tables, so a player who never leaves the home street has the same month: the 29 recorded months and the 60 weeks of the first edition are identical.
- **Balance:** `test/semt-ay.py`, twelve seeds a bot. The four jobs pay 2.8 to 5.3 percent more than the depot before 9 to 11 hours of fares. Three prices changed after the first run (infirmary 2 to 3 hours, insurance 1.5 to 2.5, Kol 15 to 8 percent a step) because evening work with a daily rest was 9 percent ahead; it is 5 to 6 now.
- **Not measured:** home goods and the three sides over a month, Firefox and WebKit for the new checks, a real phone. `docs/clocked/GENISLEME.md` section 8 lists them for the next package.
- Native follow-up: no.

## 2026-12-27 — CLOCKED O1: the expansion comes together and goes live

- **Why:** the owner asked to finish the expansion and release it in one go ("yayınla bitir").
- **What:** a phone page for skills, bag, home and sides ("Hüner"), four side endings for the thirtieth night, and an exit button that stays in sight in long menus. Everything collected on `clocked/genisleme` (map and calmer clock, four quarters, five jobs, skills) ships with it.
- **Checked:** Chromium, Firefox and WebKit for the quarters and the skills; phone sizes from 320 px; the 29 recorded months and the 60 weeks of the first edition are identical; months with home goods and sides measured by bots.
- **Saves:** same keys, old saves open; every new field is optional and validated.
- **Not tried:** a real phone.
- Native follow-up: no.

## 2026-12-27 — CLOCKED: the first touch anywhere brings up the touch buttons

- **Why:** seen on the live release at phone size: until the player touched an empty spot of the street, a phone showed the keyboard strip and no buttons.
- **What:** any touch, the age gate included, switches to touch controls. Mouse and keyboard players see no change. `test/ekran.py` now taps its way in without setting anything by hand.
- Native follow-up: no.

## 2026-12-27 — SOCIAL ENGINE • Istanbul, and what each quarter alone has (A4, M2)

- Twelve quarters of Istanbul join Kadıköy: Eminönü, Sultanahmet, Beyoğlu, Galata, Beşiktaş, Ortaköy, Bebek, Üsküdar, Kuzguncuk, Balat, Karagümrük and the Islands. Ferries follow the direct sailings of the winter timetable.
- Every quarter has one property of its own that is no flat: a shop in the covered bazaar, an old cinema, a boat, a racehorse, a wooden mansion on the island. It is bought at its door, put right in three steps, looked after by a neighbour, and sold for less than was put into it.
- New rules hang on the places of a quarter: a table at which the street settles its affairs, haggling in the bazaar, boat trips with a book of sights, home matches, the paddock. Daramcık has all of them in a form of its own.
- No engines on the Islands: horse carriages until the winter of 2019, quiet electric cars from the summer of 2020, as it was. Whoever misses the last boat, in any quarter, can take a room, sleep in a place of their own there or sit it out on a bench.
- The metrobus runs where it really does: forty-four stations, day and night, with stairs up to it in Kadıköy, Karagümrük and Balat. One guesses where the door will stand, takes this one or the next, finds a seat, looks down from the bridge, moves to the door in time, and has the machine at the way out give back what has not been ridden.
- Saves keep version 11 and the existing keys. A metrobus ticket, a special property, the state of a racon table, a match-day record and the counters of the trips are optional. No new permissions, media files or dependencies.
- The checks of this game may run longer before they are cut off (`social-engine-quality.yml`: 60 and 120 minutes); none was removed or loosened.
- Native follow-up: no.

## 2026-12-27 — SOCIAL ENGINE: Istanbul's next five, and Boğaziçi University

- Şişli, Mecidiyeköy, Eyüpsultan, Ümraniye and Sarıyer can be visited, lived and worked in, each with a property of its own; the metrobus stops at Mecidiyeköy and Eyüpsultan as well.
- A new past, by choice only: a graduate of Galatasaray Lisesi, who may start as a student of Boğaziçi in one of eight departments. Chance still deals the six it always dealt, so a seed gives the life it gave.
- A school may stand in another quarter: one leaves from the stop in time for the road. Clubs, the grass of the campus, three days of festival in May; its students, all of them grown up, may be courted and married as neighbours are.
- Saves keep version 11 and the existing keys; no new fields, permissions, media files or dependencies.
- Native follow-up: no.

## 2026-12-28 — CLOCKED F2: the last polish on the live expansion

- **Why:** the owner asked for the closing pass and its release.
- **What:** the morning card announces a quarter on the day its bus stop opens; the first skill step says once where the skills page is; five replies in the three newer quarters whose outcome was hard to read were rewritten after a full read of every line.
- **Unchanged:** every rule and number. The 60 weeks of the first edition and the 29 recorded months are identical; saves are untouched.

## 2026-12-28 — SOCIAL ENGINE: the ground for a second country

- Nothing to be seen yet but the weather: Ankara and İzmir have skies of their own; Istanbul's is dealt as it always was.
- Under it: countries, sums said in złoty where one pays in them, permits and citizenship of Poland and Turkey as in 2017, a gate that leads by air. Warsaw comes with its own streets; the plan is `docs/social-engine/KURESEL.md`.
- Saves keep version 11 and the existing keys; no new fields.
- Native follow-up: no.

## 2026-12-28 — SOCIAL ENGINE: by air, and stops one can find

- Four airports under their own names, four airlines that exist nowhere else: a ticket at any stop, the hall, the gate that whistles, the seats, the belt. An officer with a stamp stands at every border; none is crossed without papers.
- Every stop has a sign in the colour of its kind, on the street and on both maps; the nearest two are pointed to while they are out of sight. "Rota" on the map asks where one wants to be, walks one to the right stop and opens its page. Every house on the big map has the colour and the picture of what it is.
- Daramcık is a part of Kadıköy: the tram runs through both, from any stop of the one to the middle of the other. The boat from its pier goes across the water.
- One passport and one visa for the whole game: the flight reads what the police and the travel agency gave. A guest abroad has ninety days in a hundred and eighty; e-Vatandaş shows the passport and the days that are left.
- Istanbul has its last five quarters: Gaziosmanpaşa, Beykoz, Bakırköy, Ataşehir and Emirgan, each with a property of its own. Every stop has a building; fourteen stations of the metrobus have their own skyline.
- Warsaw, by air: Śródmieście and Mokotów with seventy-two neighbours, its metro as of 2027, the office for foreigners from the queue to the passport, Polish, six words a day, and SGH, from the application to the diploma and what Ankara says to it. `player.dil` and `school.at.harc` are optional.
- To live there: a contract signed there, rent and wages in złoty that keep their worth, a letter for whoever has no card yet, and what working without one costs. `ucus.soz`, `ucus.pit` and `house.palet` are optional. Under it: Astra's standing list of jobs (`docs/social-engine/ASTRA.md`).
- Born in Warsaw: the creator asks where a life begins; eight pasts, a first morning, a family and feasts of that country, an e-visa and a residence permit for Turkey, its citizenship, and a registry office in Warsaw. `bio.kok`, `ucus.yurt`, `ucus.evize` and `ucus.nikah` are optional.
- Five more districts of Warsaw with a property each, fourteen neons to be found on foot after dark, a boat on the Vistula from May to September, haggling in the yard of Praga, and the city's own buses, trams, metro and taxis; a taxi has the number of the city it is in.
- Pictures of its own for a telephone in Warsaw, for the eight towns a Polish family can live in, for the office for foreigners, the registry and the language notebook. The goal card points at what is in the quarter one stands in, and at one's own home for what is done there.
- Whoever lives in another quarter comes home there from a ward or a journey, not to Daramcık; a ride on the tram of another quarter ends in it.
- After 2017 the removal van and the week's money of a corner no longer grow twice with prices.
- Saves keep version 11 and the existing keys. `player.ucus` and the ticket of a flight are optional. No new permissions, media files or dependencies.
- Native follow-up: no.

## 2026-12-28 — SOCIAL ENGINE: under the open sky

- Eleven things to learn, a step a day, each where there is room for it: a sail in the gulf of İzmir, a rowing crew on the Bosporus, a wing over the lakes south of Ankara, a carpet with a mill, a wreck off the Islands, and the rest. Six hills, a tent, a jar that belongs to a museum.
- Three more games of the hand (golf, a wing, a sail); all of them can be left to the dice. One more badge.
- A wedding feast of two days in Warsaw, and a table in Praga where the yard settles its own affairs.
- What has a date of its own (a note of hand, a passport, a parent who has fallen, the great days) reaches whoever has moved to another quarter; it used to wait in Daramcık.
- From an audit of Warsaw: no shared minibus there, somebody at every open counter, złoty at the cash machine, a called taxi a step away from whoever waits, and no street sign in front of whoever gets off, in every city.
- Whoever lives in another quarter meets neighbours at that quarter's own café, hears of work there, and is no longer told the news of Daramcık's streets.
- `player.acik` and `player.wesele` are optional; saves keep version 11 and the existing keys. No new maps, permissions, media files or dependencies.
- Native follow-up: no.

## 2026-12-28 — SOCIAL ENGINE: what three lives in Turkey brought to light

- The first day ends for whoever moves away on it; before that no time could be let go by in another city.
- A tram puts one down at the stop on its board; İstanbul's T4 and T5 are trams on every sign; from an island one is at work with the first boat.
- What is paid at the signing of a lease stands on its button; the page of the bank says at what hour the rent is due.
- In a lit shop with an empty counter one can call out. Markets of cloth, toys and rings sell no groceries.
- A scrolled page keeps its closing button in a strip of its own; on a phone on its side a venue's picture stands beside the words.
- Saves keep version 11 and the existing keys. No new permissions, media files or dependencies.
- Native follow-up: no.
## 2026-12-29 — Portal and Sources cover loading

- Request the two displayed covers first and fill a shelf on selection. A tap without focus or movement now selects a book in WebKit.
- Reserve the same space on Sources and request covers as the reader approaches them, including after language switches.
- No asset, storage, game or offline release format changes. No native follow-up.

## 2026-12-29 — TC SIM releases the previous opening screen

- Returning from character creation or switching slots left a window resize listener holding each old screen. The game now removes it and cancels the preview timers when the opening screen changes or play begins.
- In headless Chromium at all four viewport sizes, ten visits to the form and back left one opening listener instead of 21. Starting a new life then left zero instead of 22.
- The regression test is `scripts/tc-sim-intro.test.mjs`. Save keys, fields, rules and artwork are unchanged.
- Native clients that embed this opening screen should take the same cleanup.

## 2026-12-29 — CLOCKED character drawing

- The game computes shades once per character and reads adjacent alpha values directly when drawing outlines.
- A browser check compares every pixel of 87 character sheets with the original artwork in `d3dcebdd`.
- Save keys and fields, game timing, random draws and the offline file list stay the same. No new dependencies or permissions.
- Native follow-up: no.

## 2026-12-29 — Son 100 Gün scene painting

- Scrolling a scene completely out of view stops canvas painting. Particle movement and random draws continue on the same schedule.
- The first frame back shows the current scene, even when only one pixel is visible.
- Save keys and fields and the offline file list stay the same. No new permissions or dependencies.
- Native follow-up: no.

## 2026-12-29 — Son Köy road clearances

- Both village renderers skip distant roads and samples before measuring the distance to a path.
- The road samples, clearance rules, scene detail and animation timing stay the same.
- No changes to save keys or fields, the offline file list, permissions or dependencies.
- Native follow-up: no.

## 2026-12-29 — Son 100 Gün age confirmation with full storage

- A player who confirms their age can open a readable save even if the browser cannot store the answer.
- An unwritten confirmation lasts only on the current page. Declining still returns to the menu.
- Both save formats and all keys and fields stay the same. No new permissions or dependencies.
- Native follow-up: no.

## 2026-12-29 — SOCIAL ENGINE room images after travel

- On arriving in another quarter, the renderer releases the previous quarter's room canvases along with its ground and façade images.
- A return visit draws the room again from the building and its furnishings. The simulation, save keys and version 11 fields are unchanged.
- The generated script names changed with their content hashes. No new permissions, assets or dependencies.
- Native follow-up: no.

## 2026-12-29 — FETRET production JSON

- Compact nine production JSON files before the release hashes are computed. Source data, strings, numbers and URLs remain intact.
- No changes to the worker, save format, game rules, art or permissions. No native follow-up.

### 2026-12-29 — FETRET live cover
- Web change: Closing the selection screen now releases the paused cover's WebGL context and both listeners. Back still resumes the same cover.
- Content, artwork, gameplay, rules, UI design, save keys and shared content are unchanged.
- Native follow-up: no.
- Commits: pending

## 2026-12-29 — ADDICTED backdrop listener lifetime

- Closing a chapter morning or replacing an ending with the result card now releases the tap listener on the shared overlay.
- The scene delay, early reveal on a backdrop tap and reduced motion behavior are unchanged.
- Save key `addicted_kayit_v3` and all save fields are unchanged. No new permissions, assets or dependencies.
- Native follow-up: no.

### 2026-12-29 — Irrevocable roadside animals
- Web change: Replacing or passing an animal now frees its geometry. Rebuilding the road clears any remaining animal and keeps the shared material.
- Content, artwork, gameplay, rules, UI design, save keys and shared content are unchanged.
- Native follow-up: no.
- Commits: pending

## 2026-12-29 — ADDICTED age prompt when browser storage fails

- A failed read now shows the 18+ prompt. An explicit yes lasts on the current page even if the browser cannot store it.
- The existing age and language preferences, game saves, visible text and rules are unchanged. No new keys, permissions, assets or dependencies.
- Native follow-up: no.

### 2026-12-29 — Racon Manager save previews

- Web change: Menu cards show the same save the game opens, including a valid backup when the primary is missing or invalid.
- Content: no.
- Artwork: no.
- Gameplay/rules: no. Save keys, fields and writes are unchanged.
- UI/presentation: yes. Only the data shown on the existing cards changes.
- Shared-content source: no.
- Native follow-up: yes. Use the same recovery order for the preview and the load action.
- Verification: both the live pinned file and the Racon archive continuity record track the new index. The historical snapshot is unchanged.
- Commits: pending.

## 2026-12-29 — SOCIAL ENGINE: the map is the street itself

- The big map and the corner map show the street as it is painted, further away, in every quarter; the city beyond has each city's own houses and streets.
- Forty-six quarters of four cities follow their real street plans, with thirty-two local house types; identifiers are unchanged.
- The player walks at 3.8 and runs at 6.1 cells a second (2.6 and 4.2 before); pursuers and companions keep pace.
- Saves keep version 11 and the existing keys. No new permissions, media files or dependencies.
- Native follow-up: no.

## 2026-12-29 — SOCIAL ENGINE map and navigation audit

- Map names lead to the corresponding doors and stops. Edges include the spires and shore. Warsaw door mats use Polish, cached by city.
- Corrected walking entrances, rail and airport transfers, taxi stops and recovery of saved room and street positions in 47 districts.
- Save version 11, keys, grid and permissions stay unchanged. Refresh the generated game bundle. No native changes.

## 2026-12-29 — SOCIAL ENGINE gameplay audit

- Follow the route card for school and cross-district goals. The clock summary includes payments made during interruptions and separates cash from bank deposits.
- Fixed a trapped seat exit, repeated insolvency alerts, invitation and partner labels, and joystick interception on short touch screens.
- Refresh the bundled game. Save keys and version 11, permissions, economy constants and native interfaces are unchanged.

## 2026-12-30 — SOCIAL ENGINE visual polish

- The opening screen and phone keep the main actions within reach. An appointment leaves all 22 apps accessible in portrait and landscape.
- Neighbours have distinct faces. The four waterfronts, Warsaw rooms and airport arrivals reflect the city. Reduced motion keeps feedback visible without flashing the screen.
- Refresh the generated web bundle. This visual pass keeps save version 11, keys, rules, permissions and native interfaces unchanged.

## 2026-12-30 — SOCIAL ENGINE final review

- The summary of passed days keeps its exact figures and ends with a line from the street. An answered event keeps its own title above the outcome. Shelters and kiosks turn see-through in front of the player. A life that begins in Warsaw starts on its feet, so the first button leads to the door instead of the bed.
- Refresh the generated web bundle. Save version 11, keys, rules, permissions and native interfaces are unchanged.
- The purse shows a change only for money earned or spent, not when a life is opened or lira become złoty. The new-day band fits one line on a phone.

## 2026-12-31 — Çete Savaşları: the whole country

- Twelve cities and 29 quarters instead of four quarters of İstanbul. A new game chooses its city and quarter; that city is open at once. From level 3 every level opens one more city, the nearest first, the last at 13. A second sheet of the map (Türkiye) loads when it is opened, in the city view and in the phone.
- Each quarter gives something of its own, has a rival who sits there and a face. Jobs, rivals and attacks of a closed city wait until it opens.
- Save keys are unchanged. `turf` holds more quarters; a save from before loads with the four it has and the owners of the others are seated on opening (`eksikRakipler`). New achievements: `sehir_uc`, `ulke`.
- New asset: `src/game/ulke-veri.ts` (A120), Natural Earth and GeoNames. No new permissions or dependencies.
- Native follow-up: yes. Same rules, texts and map data.

## 2026-12-31 — Racon Manager: the country

- New page "Türkiye" (`ulke.js`, `ulke-veri.js`): the same twelve cities and 29 quarters. A new game chooses its home quarter; an older save is asked once. Rank opens cities; a quarter is held by money, by a word at the table or by a show of force, keeps its loyalty through visits and pays every week.
- "Mahalleler" left the menu and stands on this page. The save gains `ulke`; no key is renamed and no field is dropped.
- New asset: `public/games/racon/ulke-veri.js` (A121). Turkish, English and Polish.
- Native follow-up: yes. Same rules and texts.

## 2026-12-31 — ADDICTED: a twelfth addiction, and a warning when nothing is saved

- Compulsive pornography use as a behavioural addiction (`porno`), after ICD-11 6C72. Nothing explicit is shown or told; the game is about sleep, attention, closeness and shame. Its own withdrawal, evening choices, phone actions (a membership, a lunch break, a lock on the screen), escalation (`tirman`), clinic, endings, duel, picture and one achievement.
- When the browser cannot write the save, the player is told at once and once a day, not on the thirtieth.
- Key `addicted_kayit_v3` is unchanged. New optional fields: `tirman`, `filtre`. No new permissions, assets or dependencies.
- Native follow-up: yes. Same texts and rules.

## 2026-12-31 — Irrevocable: photographs stay with their journey

- A save code of another journey no longer brings up the photographs of the one it replaces; the question says so beforehand. A code of the same journey keeps them. New journeys carry a number (`no`); older saves are told apart by their diaries.
- Keys `irv.*` are unchanged. English and Polish for the one new sentence.
- Native follow-up: no.

## 2026-12-31 — Son Köy: cards for the literary neighbours

- The six neighbours who come later stand in the phone's contacts with a face and a card: who they are, what they want and fear, what is overheard, what you decided and, once their matter is settled, a secret. The cards read the save and keep nothing.
- Save keys and fields are unchanged. Turkish, English and Polish. No new assets.
- Native follow-up: yes. Same cards.

## 2026-12-31 — Home page and Sources

- "Son oynadığın" follows every way into a game (a shared link, a typed address, the way back), not only the shelf. Key `tariklab.portal.son` is unchanged.
- A cover on Sources opens its game. The credits name Natural Earth and GeoNames for the two new maps.
- Native follow-up: no.

## 2026-12-31 — Build tools: two security patches

- ws 8.23.1→8.23.4 (override) and js-yaml 4.3.2→4.3.3, for advisories published this month. Both are build tools; nothing of them reaches the browser.
- Native follow-up: no.

## 2026-12-31 — SOCIAL ENGINE food, trades, street music

- Every quarter of every city has a warm meal, a grocer and a window that is open all night. Hunger names the nearest open place and a press walks there; the map lists where one eats, with price, filling value and hours. Whoever has no money can take the bread somebody else has paid for, once a day.
- Eighty-four shops do their own trade instead of only talking. None of it earns money.
- Busking pays less at a corner that has just heard one, in the rain, at empty hours and with tired hands, and says why. Money already earned is untouched.
- The barber, chemist, clinic, tailor, bath, coffee house and the other counters every quarter shares carry the name of their own house and of whoever works there, instead of Daramcık's. Houses too narrow for a room show their inside on the page. Whoever stands at a counter is dressed for the trade.
- Mokotów is rebuilt around the SGH campus and Pole Mokotowskie (#617), and 84 shops have interiors of their own trade (#618).
- Refresh the generated web bundle. Save version 11 and all keys are unchanged; new counters live in the open `done` table, so older saves open as they were. No permissions or native interfaces change.

## 2026-12-31 — SOCIAL ENGINE barbers, clinics, pharmacies and tailors one walks into

- Eleven quarters have 38 rooms for the four trades (#621). Whoever keeps one stands at the counter by day; the second counter at the street door is gone. Seven counters none of the neighbours keeps have somebody who comes in to work and is not saved.
- A life saved before this finds the neighbours at their new counters; whoever was given another job in that life keeps it. Save version 11 and all keys are unchanged.
- The two at the microphones of the club in Kadıköy are no longer late to their own broadcast when they are still on the way (80 nights: 4 missed before, none now).
- Whoever walks to an interview or to work at a door that a counter shares is let in there: the counter a step nearer no longer opens instead. The button is redrawn on every frame, and a press does what was written on it when the finger came down.
- A long word in a message card breaks where the card ends on a 320 px telephone.
- The game's own checks run each of the twenty suites in three parts, the longest first. None was removed or loosened.
- Refresh the generated web bundle. No permissions or native interfaces change.

## 2026-12-31 — FETRET shows what happened, what it is for and what to do next

- A decision no longer closes its window at once: the window turns to the result, with every number that changed (before and after), what that number is for, and what happens next.
- A strip above the map always shows how many provinces the prince holds of those the throne takes, how many were won since the start, and the next step. Both halves open what they name.
- When a season closes, a summary opens (it can be switched off in Settings); until now the clock stopped there without saying why. The strip names the other reasons the clock stops by itself.
- The cards of the four supports and of Divan Power say what they do, what happens when they fall, how to raise them, and their effect today, read from the engine's own sums.
- Battles, the death of a brother and the passing of the claim to an heir have a short silent scene that a touch or a key skips and that reduced motion leaves out. A province taken or lost and a goal reached open a ribbon on the map, and the map moves there once the report is closed. New map view: Conquests.
- On the relief map the colour of a taken province spreads from the border the army crossed, or from its city (#623). Close up, endowments, inns, walls, siege camps, ruined fields and revolt torches stand on the models, armies come in four sizes, and the colours of the land follow the calendar. The spread that ran under the battle report plays once more when the report is closed. The flat map is unchanged.
- The engine works out a day about five times faster (#624) with the same results: past journal entries are shared instead of copied, and rival decisions no longer build reports nobody reads. The balance tool can export final states and exact sample counts.
- No rule, number, difficulty or saved field changed. One new local key, `tariklab.fetret.v2.mevsimBasi`, remembers how the season began; losing it only shortens one summary.
- Native follow-up: refresh the generated web bundle. No permissions or native interfaces change.
