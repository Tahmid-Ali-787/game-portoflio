# Realms Portfolio — A Playable 2D Game Portfolio

A complete personal-portfolio website that *is* a game: a classic side-scrolling
pixel-art platformer with three interconnected worlds holding 12 portfolio
sections, reachable through 6 bidirectional portals. Vanilla JavaScript +
Canvas 2D only. No build step, no dependencies, no image/audio assets —
every sprite, tile, parallax layer and sound is generated procedurally at
runtime.

## ▶ Run it

Open `index.html` directly in any modern browser (double-click works —
it's plain `file://`-safe JavaScript, no modules), or serve the folder:

```
npx serve .        # or: python -m http.server
```

## 🎮 How it plays

| Input (desktop) | Action |
|---|---|
| `A` / `D` | Run |
| `SPACE` / `W` / `↑` | Jump (hold for a higher arc) |
| `E` | Look · inspect glowing objects · enter portals |
| `X` / `LEFT CLICK` | Sword attack — strike enemies (drain their HP) |
| `M` | World map (instant travel) |
| `P` | Classic (non-game) portfolio index |
| `H` | Help | 
| `F` | Sound on/off |
| `ESC` | Close panels |

Touch controls appear automatically on phones/tablets.

**Flow:** introductory title screen → illustrated world-selected map →
explore. Each world holds 4 interactive portfolio objects plus
2 portals; portals connect every world to both others
(Witcher ↔ Elden, Elden ↔ Cyberpunk, Witcher ↔ Cyberpunk).
Sections you open are tracked in the HUD logbook (persisted in
`localStorage`) and marked with a ✓ gem.

| World | Sections held |
|---|---|
| **Victor Shire** (Witcher-inspired, golden-hour village) | Home · About · Skills · Projects |
| **Dark Sanctum** (Elden-inspired, ruins & golden moon) | Work Experience · Education · Certifications · Achievements |
| **Neon Sprawl** (Cyberpunk-inspired, neon & rain) | Services · Testimonials · Blog · Contact |

## ✏️ One place to edit everything

**`js/content.js`** is the single content file: name, role, tagline, email,
all 12 sections, links, socials. Nothing else needs to change.

### Tweak gameplay & worlds

- `js/worlds.js` — platforms (add `{x,y,w,h,kind}` rects), prop/NPC/portal
  placement, world sizes, parallax layers, palettes, weather particles
  (`fx.kind`: `snow` | `embers` | `rain`).
- `js/sprites.js` — the procedural pixel-art library (characters, props,
  portals, tiles). Add a new prop by adding a `case` to `drawProp`.
- `js/game.js` — physics constants at the top (`GRAV`, `JUMP_V`,
  `RUN_SPD`), native resolution (`VW`/`VH`), panel builders,
  flow/state machine.
- `js/audio.js` — chiptune SFX + generative world music.
- `css/style.css` — pixel-frame UI styling.

## 🗂 Files

```
game-portfolio/
├── index.html        — canvas + HUD + all overlays
├── css/style.css     — pixel-game chrome
└── js/
    ├── content.js    ← ALL PORTFOLIO DATA (edit me)
    ├── sprites.js    — procedural pixel art
    ├── worlds.js     — 3 world levels & parallax
    ├── audio.js      — WebAudio synth
    └── game.js       — engine, physics, UI
```

## ✅ Good to know

- Progress (discovered sections + sound preference) persists via
  `localStorage`. Clear it to reset the logbook.
- Fully offline-capable; Google Fonts ("Press Start 2P") enhances the look
  but the game falls back to monospace without internet.
- Works from `file://`, any static host, or a CDN — no server required.
