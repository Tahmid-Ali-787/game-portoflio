# HOW-IT-WORKS.md — the whole portfolio, explained from zero

This document explains **every file** of your "Realms Portfolio" — what it does,
how it talks to the others, and why it was built this way. Read it top to bottom
and you will understand 100% of what was built.

---

## 0. The big picture (read this first)

Your portfolio is a **playable 2D platformer that contains your portfolio**.
Instead of scrolling a page, a visitor:

1. Lands on a title screen → enters your world
2. Walks a pixel-art hero around one of **3 worlds** (Victor Shire, Dark Sanctum, Neon Sprawl)
3. Walks up to glowing objects (info signs) → presses **E** → a **content panel opens**
   (About, Skills, Projects, … 12 sections in total)
4. Steps into glowing **portals** to travel between worlds (every world connects to both others)
5. Can also open the **world map (M)** to teleport, or the classic
   **portfolio index (P)** to read everything as a normal document

Everything changed for the visitor also works for you: **all your actual CV data
lives in exactly one file — `js/content.js`.** Edit that file, reload, done.

### The three technical pillars

1. **Canvas game at a tiny "native" resolution.** The game renders onto a canvas
   that is only **480 × 270 pixels**, and the CSS stretches that canvas to fill
   the browser window with nearest-neighbor upscaling (`image-rendering: pixelated`).
   Tiny grid + fat pixels = instant retro look, and old laptops render it at 60fps.
2. **Procedural art.** No sprite PNGs were needed for the world — every house,
   tree, torch, portal, enemy and hero is drawn in code, pixel by pixel. (Your
   real photos *are* used for the hero and enemies now — see "sprite sheets").)
3. **Data-driven panels.** The 12 message boxes that open in-game are plain HTML
   generated from your data (`content.js`) by small template functions
   (`game.js → PANELS`). Same engine, same file structure, zero frameworks.

There is **no build step**: no npm, no bundler, no server required. You can
double-click `index.html` (runs from `file://`) or drop the folder onto any
static host (GitHub Pages, Netlify, itch.io — anywhere HTML works).

---

## 1. The file map — who does what

```
game-portfolio/
├── index.html        ← the empty stage: canvas + overlay screens + buttons
├── css/
│   └── style.css     ← all visual chrome: pixel font, panels, chips, touch UI
├── js/
│   ├── content.js    ← ★ YOUR DATA. The one file you edit forever (~13 KB)
│   ├── sprites.js    ← pixel-art drawing library (~27 KB, no images needed)
│   ├── worlds.js     ← the 3 level designs as data (~24 KB)
│   ├── audio.js      ← WebAudio synth: all sound effects + music, no files (~5 KB)
│   └── game.js       ← THE ENGINE: loop, physics, cameras, panels, combat (~50 KB)
├── assets/           ← your real sprites (hero idle sheets, attack, enemies)
│   ├── hero-idle-right.png   (3 idle frames, right-facing)
│   ├── hero-idle-left.png    (3 idle frames, left-facing)
│   ├── hero-attack-right.png (6 attack frames — you'll drop this in)
│   ├── enemy-witcher.png     (4 frames, stag beast)
│   ├── enemy-elden.png       (5 frames, winged scribe)
│   └── enemy-cyber.png       (5 frames, red brute)
├── README.md         ← quick-start + controls summary
├── HOW-IT-WORKS.md   ← this file
└── assets/README.txt ← sprite-drop instructions
```

**Load order in `index.html` matters**: content → sprites → worlds → audio → game.
Each file assigns a JavaScript object (`CONTENT`, `SPRITES`, `WORLDS`, `AUDIO`,
`GAME`) onto the global scope — plain script files, no modules, so they all
see each other. `game.js` comes last because it uses everything above it.

---

## 2. `index.html` — the empty stage

This file contains **no game logic at all**. It lays out five layers stacked on
top of each other (later elements float above earlier ones):

| Layer | What it is | When you see it |
|---|---|---|
| `<canvas id="game">` | The 480×270 play field | always |
| `#hud` (+ top-right buttons) | MAP / PORTFOLIO / SOUND buttons, log counter | while playing |
| `#controls-strip` | The translucent "A/D → Move · SPACE → Jump …" bar | always while playing |
| `#touch-controls` | On-screen ◀ ▶ ⚔ E JUMP buttons | phones/tablets only |
| `#title-screen`, `#map-screen`, `#panel-overlay`, `#help-overlay`, `#transition`, `#world-banner` | Full-screen overlay dialogs | when opened |

These overlays start **hidden** (CSS class) and the engine shows/hides them by
toggling one class: `.visible`. So "opening a panel" is literally:
showPanel → add class → fill `.panel-body` with HTML.

Also here: the `<title>`, your name in `<h1>` (for SEO/no-JS readers), and the
script tags ending in **`?v=N`**.

### Why `?v=15` after every JS file?

`?v=N` is a **cache-buster**. Browsers cache script files; when we change
`game.js` at v14 and you reload, the browser may serve the old cached file
and you'd never see the fix. Bumping the number makes the URL "new", forcing a
fresh download. Rule of thumb: **changed a JS/CSS file? bump the number** (the
current version is safe to leave as-is if you deploy fresh).

---

## 3. `css/style.css` — the pixel chrome

Key concepts in this file:

- **Pixel font**: Press Start 2P (imported from Google Fonts). It is a bitmap
  font: it looks *crisp* only at sizes that are multiples of ~8px. That's why
  in-game labels use 8px, and why earlier small-font attempts looked "mushy".
- **`image-rendering: pixelated`** on the canvas — the magic that turns the
  480×270 grid into clean fat pixels instead of blur when stretched fullscreen.
- **Overlay system**: every dialog (`.screen` / `#panel-overlay`) is absolutely
  positioned over the whole screen with `opacity: 0; pointer-events: none;` and
  becomes interactive only with `.visible { opacity: 1; pointer-events: auto }`.
- **Panels** (`.panel`): a bordered retro window with a header row
  (title + close button) and a scrollable body (`.panel-body`). The **index
  panel** gets the modifier class `.index-panel` making it slightly bigger
  (860×780 vs 760×640) — small CSS-only difference.
- **The sticky tag rail** (`.sec-nav`): inside the index, the row of 12 section
  chips is `position: sticky; top: …` with a **solid** background
  (`#10101f`, fully opaque) — so when you scroll the index, content slides
  *underneath* the chips and the chips stay visible on top, always.
- **`#touch-controls`**: hidden by default; a `pointer: coarse` media query
  shows it only on touch devices (phones/tablets), never on desktop mice.
- **`#controls-strip`**: DOM element (real text, not canvas) so the font renders
  razor-sharp at any window size; translucent so it never blocks the world.

---

## 4. `js/content.js` — ★ your entire portfolio text

This file is a single global object:

```js
const CONTENT = {
  profile:  { name, role, tagline, location, availability, email, short, links[] },
  home:     { heading, note, intro[], controls[][] },
  about:    { heading, paragraphs[], facts[][] },
  skills:   [ { group, items[] } × 7 ],
  projects: [ { name, thumb, desc, problem, role, tech[], features[], results, links } × 3 ],
  experience: [ { title, org, dates, duties[], tech[], achievements[], link } ],
  education:  [ { degree, field, org, dates, coursework?, honors? } ],
  certifications: [ { name, org, date, id?, link? } ],
  achievements: [ { name, desc, date, org, link? } ],
  services: [ { title, desc } ],
  testimonials: [ { quote, name, role } ],
  blog: [ { title, date, tags[], excerpt } ],
  contact: { heading, note, email, socials[], availability },
};
```

Nothing here is "code", it's all arrays and strings — safe to edit even if
you barely know JavaScript, as long as you keep quotes/bullets balanced.

**How it becomes game content:** each section is *also* declared in
`worlds.js → SECTIONS` with `{ title, world }`. The engine maps every glowing
prop to a `node` key (e.g. `'about'`), and pressing E triggers
`GAME.showPanel('about')`, which runs `PANELS.about()` — a function in
`game.js` that reads `CONTENT.about` and returns an HTML string. Change
content.js → the panel changes. Change nothing in the engine.

The 12 sections are spread across the three worlds so the exploration is
worthwhile:

| World | Sections found there |
|---|---|
| Victor Shire (golden-hour village) | Home · About · Skills · Projects |
| Dark Sanctum (ruins & golden moon) | Experience · Education · Certifications · Achievements |
| Neon Sprawl (neon city, white rain) | Services · Testimonials · Blog · Contact |

---

## 5. `js/sprites.js` — the art department

Two jobs: **draw everything** and **load your real sprite sheets**.

### 5a. Procedural drawing (no image files)

Helpers operate on the canvas context. The most important:

- `px(c, x, y, w, h, color)` — draws rect "sprites" 1–4 px at a time; everything
  in the game is compositions of these.
- `drawGround / drawPlatform` — tiles the ground with a repeating pattern
  colored by the **world palette** (`world.pal`), so the same ground-drawing
  code renders olive-gold in Victor Shire and wet asphalt in Neon Sprawl.
- `drawProp(c, key, x, y, t, world)` — the info-sign objects: `sign` (village
  signpost), `relic` (stone shrine tablet), `terminal` (cyber console)…
  each gets a gentle bob (`t` = game time) and a gold gem marker when discovered.
- `drawPortal(c, x, y, t, color)` — the glowing discs between worlds; swirling
  core + halo, recolored per destination (gold / cyan / magenta).
- `drawPerson / drawNPC` — the fallback hero and the ambient NPCs.
- `glow(c, x, y, r, color, t)` — radial-gradient light blob (torch halos, portal light).
- `drawThumb` — paints a mini screenshot of each world (used by the map cards):
  it actually renders sky + parallax layers + ground + portal into a small canvas.

**Key idea — palettes:** functions receive `world.pal` (ground/grass/wood/… colors).
Worlds decide the *colors*, sprites decide the *shapes*. That's why one ground
function serves three very different worlds.

### 5b. Your real sprite sheets (the loader pipeline)

Your hero photo-avatars and enemy monsters come from PNGs in `assets/`, loaded
by one pipeline (`loadAvatar` / `loadSheet` / `loadAttack` → all the same
machinery in `loadSheet`):

```
PNG file  →  slice into equal cells  →  key out white bg  →  trim to content
          →  re-anchor bottom-center  →  mirror the frames for left-facing
          →  canvas frames ready at engine scale
```

Why each step exists:

- **slice into cells**: your sheet is one row of N frames; engine cuts it evenly.
- **key out white**: many sprite PNGs have opaque white backgrounds (yours did) —
  pure-white pixels become transparent so no white boxes follow the creatures.
- **trim to content**: each frame gets cropped to its drawn pixels. Uneven
  sprite widths would break equal slicing; trimming fixes alignment.
- **re-anchor bottom-center**: all frames of one sheet get the same canvas size
  with the feet exactly at the canvas bottom → the character stays planted on
  the ground line while the animation plays.
- **mirror**: left-facing frames are generated by flipping the right ones —
  you never need to draw both directions.

The loader never reads pixel data when it can avoid it, and it wraps reads
in try/catch, so even under `file://` (where browsers "taint" canvas and deny
pixel reads) it degrades gracefully instead of crashing.

The engine then animates:

- Hero → `drawAvatar(av, x, y, state, …)` picks idle/walk/run/jump/fall/land
  frames + adds **squash & stretch** (jump stretches up 12%, landing squashes
  to 74%) and a ghost trail when falling fast. Used by `game.drawPlayer`.
- Attack sheet → replaces the hero sprite for 0.34s while swinging.
- Enemy sheets → replaces procedural monsters, walk-cycle speeds up while
  chasing (state `e.chasing` set in `game.updateEnemies`).

If a file is missing, everything falls back to procedural drawings — the game
is never broken by a 404 icon.

---

## 6. `js/worlds.js` — the three level designs

Top of the file: `SECTIONS` (which world holds which section, and its color),
then `PORTAL_DEST` labels, then three big factory functions
(`worldWitcher()`, `worldElden()`, `worldCyber()`), each building a **world
object** made of data + two functions:

```js
{
  id: 'witcher', name: 'VICTOR SHIRE', subtitle: 'Thatched Homes at Golden Hour',
  sky: ['#2a3550', '#6b4a3a', '#cd8f45', '#f2c169'],   // 4-stop gradient
  width: 3600, groundY: 230,                            // world is 7.5 screens wide
  pal: { … },                                          // ground/wood/grass colors
  heroPal: { … },                                      // fallback hero colors
  fx: { kind: 'embers', colors: [...], count: 46 },    // weather (embers/snow/rain)
  spawn: { x: 90, y: 230 },
  platforms: [ { x,y,w,h, kind:'ground'|'platform' } … ],
  props: [ { key: 'sign'|'relic'|'terminal'|'npc', x, node?: 'about', label } … ],
  portals: [ { x, target: 'elden' } , { x, target: 'cyber' } ],
  enemies: [ { seg, t, range } … ],                     // where foes spawn
  buildLayers() { … } → 3 canvases,                     // background art
  live(c, W, H, t) { … }                               // animated overlays
}
```

- **platforms**: `ground` segments are solid (walls at edges, pit gaps between
  them), `platform` entries are one-way floors you can hop onto.
- **props**: each has a fixed x; those with `node:` are interactive "info areas".
- **portals**: `target` names the destination world; together with the other
  worlds' portals they form a fully-connected triangle — from any world you
  can reach any other world in one hop.
- **enemies** spawn by (`seg` = which ground segment index, `t` = 0–1 position
  along it) — so they're always anchored to real ground, re-computed at load.

### Parallax, in one paragraph

`buildLayers()` renders three *offscreen* canvases (480×270 each): L0 = far sky
(clouds, sun glow, ridge), L1 = mid (longhouses, pines…), L2 = near (fences,
torches, big foreground silhouettes). When rendering, `game.js` draws them with
`f` factors (0.15 / 0.35 / 0.60): each layer is drawn multiple times across the
screen at `x - camX × f`. Distant things slide slowly, near things slide fast —
that *depth illusion* is parallax, and it costs only three draw calls per
frame because the beautiful layers were pre-painted once at load.

`live(c, W, H, t)` is the little animated overlay drawn each frame on top
(Victor Shire's breathing sun flare + cool dusk wash; different per world).

### Music + palette mood

Each world's sky gradient, palette, and weather (`fx`) are set here to match a
mood: golden-hour village → elden's gold-and-ash ruin → neon drizzle. The
`audio.js` scale/step settings per world (`witcher: minor, medieval`,
`cyber: synthwave`) pair with it.

---

## 7. `js/audio.js` — a synthesizer, not an MP3 player

No audio files exist. A tiny WebAudio wrapper:

- `AUDIO.ensure()` creates the AudioContext lazily (browsers only allow sound
  after a user gesture — the first click).
- `note(freq, dur, type, vol, slide)` — one oscillator + gain envelope.
- `sfx(name)` — small sequences: jump blip, land thud, footsteps (random pitch),
  discovery arpeggio, portal sweep, sword swing, hit thud, enemy death rattle…
- `setWorld(id)` — **generative music**: every ~260–340ms it plucks the next
  note of a scale that fits the world (medieval minor for Victor Shire, solemn
  phrygian-ish for Dark Sanctum, synthwave-ish for Neon Sprawl) over a bass
  drone. Never repeats exactly = stays pleasant for long sessions.
- 🔊 button / F key toggles `enabled`; the synth just refuses to play when off.

---

## 8. `js/game.js` — the engine (the brain)

The biggest file. Major systems, in the order they appear:

### 8a. Constants & state machine

```js
VW=480, VH=270 — native resolution
GRAV=1500, JUMP_V=585, MAX_FALL=560, RUN_SPD=150 — tuned feel numbers
ATTACK_DUR=0.34, ATTACK_DMG=1, MAX_ATK_RANGE=34 — combat feel
ENEMY_STYLE — procedural fallback palettes per world
```

`GAME.state` is a simple machine: `title → map → play ⇄ panel/index/help/map`,
plus `transition` while a portal flies the camera. Overlays show/hide by state;
only `play`/`title` run physics.

### 8b. The game loop (heartbeat)

```js
loop(ts) — every animation frame:
  dt = capped delta (max 50ms so a background tab doesn't teleport you)
  accumulate dt; while acc ≥ 1/60 → step(1/60)   (fixed-step physics)
  render()
```

**Why fixed steps?** Physics at exactly 60Hz acts identically on a 144Hz
monitor and a 30fps laptop — the world feeling is deterministic.

**Rendering cadence:** screens (map/panel/help) keep animating gently; during
`transition` the world paints only every other frame (freeze-frame effect).

### 8c. Physics (`step`)

Per 1/60s tick, for the player:

1. **Input** → target horizontal velocity (accelerate toward it; snappier on
   ground than in air).
2. **Jump buffering + coyote time** — if Space was pressed ≤0.13s ago, and you
   left the ground ≤0.10s ago (coyote), you still jump. These two tiny
   forgiveness windows make jumping *feel* fantastic; nearly every review so
   far never noticed their existence, exactly as intended.
3. **Variable jump height** — release Space early → velocity cap drops
   (`P.vy = -250` while still rising): the classic floaty-vs-punchy control.
4. **Gravity** `vy += GRAV*dt`, clamped to MAX_FALL.
5. **Move + collide**: solid `ground` blocks stop horizontal travel; vertical
   pass-through stops on ANY platform when you're falling and your previous
   position was above it (one-way floors).
6. **Safe spots & respawn**: while standing on solid ground, remember
   `(safeX, safeY)`. Fall below the screen → teleport back with a puff of
   particles and a soft sound. Death is a convenience joke, not a punishment.
7. **Camera**: follows the player, biased slightly toward facing direction
   (`+ facing * 18`), smoothed with an exponential ease so it never jerks.

### 8d. World interactions

- `interactables()` collects ALL info props and portals of the current world.
- `focusUpdate()` finds the nearest one within **34px**; that becomes
  `GAME.focus` — the context for both the prompt and the E key.
- The floating **"PRESS E TO REVEAL" / "PRESS E TO ENTER"** plate is drawn each
  frame by converting the focus's *world* x to *screen* x
  (`focus.gx - Math.round(camX)`) — the coordinate conversion was a real bug we
  fixed (the plate used to draw off-screen whenever the camera had panned).
- Pressing E → `doInteract()`: faces the object, small delay (170ms, so the
  input feels deliberate), then opens the panel **or** starts `travel()`.

### 8e. Panels & content rendering

`PANELS` are template functions per section that stringify `content.js` data
into HTML. Everything goes through `esc()` (escapes `<`, `>`, `&`) so your text
can never break the page by containing code characters — small security detail
that also stops broken HTML when you write "+" or quotes in your descriptions.
`discover(nodeKey)` runs on open: adds to `GAME.visited`, saves to
`localStorage` (`wp_visited`), shows a toast "✦ Section discovered", updates
the HUD counter (LOG 4/12) and spawns the sparkle burst behind the hero.

The **index** panel builds one long document with:
- the sticky solid chips rail (top), and
- anchor click syncing: the rail's height is measured live so each clicked
  section lands 8px *below* the rail instead of under it (plus an anti-stall
  snap in case the browser refuses to smooth-scroll).

### 8f. Combat

- **Keys/touch**: J, X, or **left-click/tap anywhere on the canvas** =
  `doAttack()`. Battle button ⚔ on mobile mirrors it.
- `attackT` counts 0.34s down; the **hit window** is the middle of the swing
  (25%→75% progress) with reach growing as the blade arcs.
- Enemies have **3 HP**. Getting hit: white flash + knockback + hit thud +
  spark burst; 0 HP → keel over (rotation + fade) → "⚔ Enemy down" toast →
  respawn at their home point after 7s.
- **Enemies touch you → nothing happens** (by design: `playerHurtT` is a
  cosmetic red edge-flash + shove; there is *no player HP anywhere* — a dead
  hero can't finish a portfolio review!).

### 8g. Effects polish

`bursts` (jump dust, sparks, soul puffs), drifting per-world `particles`
(embers/snow/light rain), the mist bands, the warm world tint, vignette, and a
translucent red border flash on enemy hits — a stack of tiny cheap effects that
read as "juice".

### 8h. Flow control

- `showMap()` — world selection screen with painted thumbnails; travel = teleport.
- `travel(id)` — overlay + portal sound → `loadWorld(newWorld, fromWorld)` →
  arrival portal logic (you appear at the portal that leads BACK home) →
  banner with the world's name → state back to play.
- `loadWorld()` builds (once) each world's sky cache + parallax layers +
  spawns its enemies; palm to world switch the visited set persists.

---

## 9. How a visitor actually "uses" the portfolio (the intended tour)

1. **Title screen** → ENTER MY WORLD → Victor Shire at golden hour.
2. Walk right past longhouses — the **controls strip** is always visible
   (A/D · SPACE · E · X/CLICK · M · P).
3. First glowing sign + "PRESS E TO REVEAL" → HOME panel opens → they read,
   ESC closes, continue right→ skills → projects.
4. A **portal disc** glows — "PRESS E TO ENTER" → Dark Sanctum.
5. Meet monsters → X or click to fight; bosses die; contact does nothing.
6. M at any time = instant map travel; P = the classic document index with
   every section (including all they haven't discovered).
7. Contact panel in Neon Sprawl → mailto: + socials + availability.

Nothing gates the content; even a visitor who never touches the keys can open
P and read 100% of the portfolio. The game is the *presentation*, the data is
one file deep.

---

## 10. Cheat sheet — "I want to change ___"

| Change this… | …in this file |
|---|---|
| Name, email, socials, city, availability | `content.js → profile` |
| Projects, experience, testimonials, blog… | `content.js` (that section's array) |
| Which world holds which section | `worlds.js → SECTIONS` |
| World subtitle / colors / weather intensity | `worlds.js` world factory |
| Enemy spawn spots / chase aggression range | `worlds.js → enemies[]`, `game.js → updateEnemies` |
| Enemy sprite frames / sizes | `assets/enemy-*.png` + `ENEMY_FILES` in `game.js` |
| Hero look | `assets/hero-idle-*.png`, `AVATAR_FILES.targetH` in `game.js` |
| Attack speed / reach / damage | `ATTACK_DUR / MAX_ATK_RANGE / ATTACK_DMG` in `game.js` |
| Jump height, run speed | `GRAV / JUMP_V / RUN_SPD` in `game.js` |
| Panel size, fonts, chip styles | `css/style.css` |
| Force CSS/JS to reload after changes | bump `?v=N` in `index.html` |

## 11. Deploying it

- **Double-click `index.html`** → works from disk (file://). The sprite loader
  gracefully skips pixel-keying under file:// (browser security), so for the
  visuals' sake test over http (`python -m http.server 8477` in this folder).
- **GitHub Pages / Netlify / Vercel / itch.io**: upload the folder as-is.
  No build command, no dependencies, works on any static host.
- SEO note: title + h1 already carry your name; all content is JS-rendered, so
  if you want search engines to index your text, the P-index panels could later
  be mirrored into a hidden `<noscript>` HTML block — ask me when needed.

## 12. Glossary (talking like a game dev)

- **Sprite / sprite sheet** — one image containing several animation frames
  side by side; cutting it into frames at runtime = "slicing".
- **Parallax** — backgrounds moving slower than foreground = depth illusion.
- **Offscreen canvas** — a hidden canvas painted once, blitted repeatedly
  (baked art = cheap frames).
- **Coyote time / jump buffering** — small grace windows that make jump timing
  forgiving.
- **Hitbox** — invisible rectangle used for "did the sword reach the enemy".
- **State machine** — the current screen/mode stored as one string with clear
  transitions (`title`, `play`, `panel`…).
- **Cache-busting** — changing a URL (`?v=8`) so browsers re-fetch fresh files.
- **WebAudio** — the browser's built-in synthesizer API (what `audio.js` plays).

*Written by your dev agent, with love, at 60 frames per second.*
