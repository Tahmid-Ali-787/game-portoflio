/* =========================================================================
   WORLDS.JS — level + atmosphere definitions for the three connected realms.
   Native view: 480×270. Ground top sits at y=230.
   ========================================================================= */
'use strict';

const SECTIONS = {
  home:          { title: 'Home · Introduction',      world: 'witcher' },
  about:         { title: 'About Me',                 world: 'witcher' },
  skills:        { title: 'Skills',                   world: 'witcher' },
  projects:      { title: 'Projects',                 world: 'witcher' },
  experience:    { title: 'Work Experience',          world: 'elden'   },
  education:     { title: 'Education',                world: 'elden'   },
  certifications:{ title: 'Certifications',           world: 'elden'   },
  achievements:  { title: 'Achievements',             world: 'elden'   },
  services:      { title: 'Services',                 world: 'cyber'   },
  testimonials:  { title: 'Testimonials',             world: 'cyber'   },
  blog:          { title: 'Blog / Notes',             world: 'cyber'   },
  contact:       { title: 'Contact',                  world: 'cyber'   },
};

/* ----------------------------------------------------- drawing helpers */
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(s => g.addColorStop(s[0], s[1]));
  return g;
}
function stars(c, count, W, ymax, seed) {
  let s = seed;
  for (let i = 0; i < count; i++) {
    s = (s * 97 + 31) % 9973;
    const x = s % W, y = (s * 7) % ymax;
    c.globalAlpha = 0.25 + ((s % 7) / 10);
    c.fillStyle = '#cfd8ff'; c.fillRect(x, y, 1, 1);
  }
  c.globalAlpha = 1;
}
function ridge(c, W, baseY, amp, step, color, seed) {
  let s = seed;
  c.fillStyle = color;
  c.beginPath(); c.moveTo(0, 270);
  for (let x = 0; x <= W; x += step) {
    s = (s * 97 + 41) % 9973;
    const h = baseY - amp * (0.35 + (s % 100) / 100);
    c.lineTo(x, h);
    s = (s * 89 + 17) % 9973;
    c.lineTo(x + step, h - amp * ((s % 40) / 100));
  }
  c.lineTo(W, 270); c.closePath(); c.fill();
}
function pine(c, x, y, h, color) {
  c.fillStyle = color;
  for (let i = 0; i < h; i += 4) {
    const w = Math.max(2, (h - i) * 0.55);
    c.fillRect(x - w / 2, y - i, w, 3);
  }
  c.fillRect(x - 1, y - 2, 2, 3);
}
function pinesRow(c, W, baseY, seed, color, hMin, hMax) {
  let s = seed;
  for (let x = 6; x < W; x += 22 + (s % 26)) {
    s = (s * 97 + 31) % 9973;
    pine(c, x, baseY, hMin + (s % (hMax - hMin)), color);
  }
}
function castleSil(c, x, y, color, tinted) {
  c.fillStyle = color;
  c.fillRect(x, y - 34, 52, 34);                 // keep
  c.fillRect(x - 8, y - 40, 20, 40); c.fillRect(x + 40, y - 44, 16, 44); // towers
  for (let i = 0; i <= 44; i += 8) c.fillRect(x - 8 + i, y - 44, 4, 3); // battlement
  c.fillRect(x + 14, y - 50, 8, 12);             // main tower
  c.fillStyle = tinted;
  c.fillRect(x - 3, y - 34, 2, 4); c.fillRect(x + 46, y - 40, 2, 4); c.fillRect(x + 17, y - 48, 2, 4); // lit windows
}
function tower(c, x, y, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y - h, 10, h);
  c.fillRect(x - 3, y - h - 4, 16, 4);
  for (let i = 0; i <= 10; i += 5) c.fillRect(x - 3 + i, y - h - 7, 2, 3);
  c.fillStyle = '#00000042'; c.fillRect(x + 4, y - h + 4, 3, h - 4);
}
function ruinArch(c, x, y, color) {
  c.fillStyle = color;
  c.fillRect(x, y - 26, 4, 26); c.fillRect(x + 20, y - 22, 4, 22);
  c.fillRect(x, y - 28, 24, 4);                  // broken top bar
  c.fillRect(x + 6, y - 34, 3, 7);
}
function bldg(c, x, y, w, h, base, winCol, seed) {
  let s = seed;
  c.fillStyle = base; c.fillRect(x, y - h, w, h);
  c.fillStyle = '#00000030'; c.fillRect(x + w - 2, y - h, 2, h);
  for (let yy = y - h + 5; yy < y - 6; yy += 7) {
    for (let xx = x + 3; xx < x + w - 4; xx += 6) {
      s = (s * 97 + 31) % 9973;
      if (s % 10 < 4) c.fillStyle = winCol, c.fillRect(xx, yy, 2, 3);
      else if (s % 10 === 4) c.fillStyle = '#1b1235', c.fillRect(xx, yy, 2, 3);
    }
  }
}
function antenna(c, x, y, col) {
  c.fillStyle = col;
  c.fillRect(x, y - 14, 1, 14);
  c.fillRect(x - 2, y - 12, 5, 1);
  c.globalAlpha = 0.5 + 0.5 * Math.sin(x * 3 + y);
  c.fillRect(x - 1, y - 15, 1, 1); // beacon blink (static here)
  c.globalAlpha = 1;
}

/* ------------------------------------------------------------- worlds */

/* —— Victor Shire concept-art helpers: golden-hour village —— */
function longhouse(c, x, y, w, h) {
  // y = ground line; silhouette hut with thatch roof + ridge sticks
  const wallH = Math.max(6, Math.round(h * 0.42));
  const eaveY = y - wallH;
  c.fillStyle = '#131720';                       // walls
  c.fillRect(x, eaveY, w, wallH);
  c.fillStyle = '#0c0f14';                       // door void
  c.fillRect(x + (w * 0.4) | 0, y - (wallH * 0.62) | 0, Math.max(4, w * 0.1) | 0, (wallH * 0.62) | 0);
  // warm window
  c.fillStyle = '#ffb545'; c.fillRect(x + (w * 0.16) | 0, eaveY + 3, 3, 3);
  // thatch roof: eaves wider than walls, soft apex
  const rise = h - wallH;
  c.fillStyle = '#26211a';
  c.beginPath();
  c.moveTo(x - w * 0.07, eaveY);
  c.lineTo(x + w * 0.5, eaveY - rise);
  c.lineTo(x + w * 1.07, eaveY);
  c.closePath(); c.fill();
  c.fillStyle = '#3a3126' + '';                  // thatch texture streaks
  for (let i = 6; i < w * 0.94; i += 9) {
    const ty = eaveY - (rise * Math.min(1, Math.abs(i - w * 0.5) / (w * 0.5)));
    c.fillRect(x - w * 0.07 + i, ty, 3, Math.max(2, (rise * 0.4) | 0));
  }
  // golden-hour rim on the sunny roof side
  c.fillStyle = '#d99a4e99';
  c.fillRect((x - w * 0.07) | 0, eaveY - 1, w * 1.14, 1);
  // ridge poles — crossed sticks along the apex
  c.fillStyle = '#12161d';
  c.fillRect((x + w * 0.42) | 0, eaveY - rise - 2, w * 0.5, 2);
  for (let i = 0; i < w * 0.30; i += 7) {
    c.fillRect((x + w * 0.44 + i) | 0, eaveY - rise - 5, 1, 4);
    c.fillRect((x + w * 0.44 + i + 2) | 0, eaveY - rise - 4, 1, 3);
  }
}
function gateFrame(c, x, y, hgt) {
  c.fillStyle = '#171b22';
  c.fillRect(x, y - hgt, 3, hgt);
  c.fillRect(x + 26, y - hgt - 3, 3, hgt + 3);
  c.fillRect(x - 2, y - hgt - 4, 34, 3);
  c.fillRect(x + 12, y - hgt + 6, 2, hgt - 6);   // hanging post
}
function fenceRow(c, x, y, len) {
  for (let i = 0; i < len; i += 13) {
    c.fillStyle = '#1a1e26';
    c.fillRect(x + i, y - 9, 2, 9);
    c.fillStyle = '#242a33';
    c.fillRect(x + i, y - 7, 12, 1);
    c.fillRect(x + i, y - 3, 12, 1);
  }
}
function torchPole(c, x, y) {
  c.fillStyle = '#171b22';
  c.fillRect(x, y - 14, 2, 14);
  c.fillRect(x - 2, y - 15, 6, 2);
  c.fillStyle = '#ffb545'; c.fillRect(x - 1, y - 19, 4, 4);
  c.fillStyle = '#fff3d6'; c.fillRect(x, y - 18, 2, 2);
}

function worldWitcher() {
  const pal = {
    ground: '#3a3f30', groundTop: '#c19a4c', groundDeep: '#20251b',
    wood: '#5c4530', stone: '#4a5040', steel: '#4a5040', platEdge: '#c7a54f',
  };
  const heroPal = {
    skin: '#e8c39f', hair: '#5b3a1e', beard: '#54432e', coat: '#5a6aa0', coat2: '#41507e',
    boots: '#3b2c1e', trim: '#c94f3f', cape: '#7a2828', sword: '#dfe6ee',
  };
  return {
    id: 'witcher', name: 'VICTOR SHIRE', subtitle: 'Thatched Homes at Golden Hour',
    sky: ['#2a3550', '#6b4a3a', '#cd8f45', '#f2c169'], width: 3600, groundY: 230, pal, heroPal,
    fx: { kind: 'embers', colors: ['#ffd98a', '#fff3d6'], count: 46 },  // drifting golden light-motes
    enemies: [   // seg = ground-leg index, t = position along it (0..1)
      { seg: 1, t: 0.35, range: 80 },
      { seg: 2, t: 0.55, range: 90 },
      { seg: 4, t: 0.30, range: 70 },
    ],
    heroName: 'Wanderer of the Shire',
    spawn: { x: 90, y: 230 },
    platforms: [
      { x: 0, y: 230, w: 700, h: 40, kind: 'ground' },
      { x: 688, y: 192, w: 56, h: 12, kind: 'wood' }, { x: 756, y: 208, w: 64, h: 12, kind: 'wood' },
      { x: 820, y: 230, w: 680, h: 40, kind: 'ground' },
      { x: 1140, y: 174, w: 70, h: 12, kind: 'wood' }, { x: 1236, y: 146, w: 60, h: 12, kind: 'wood' },
      { x: 1478, y: 196, w: 66, h: 12, kind: 'wood' }, { x: 1548, y: 212, w: 54, h: 12, kind: 'wood' },
      { x: 1610, y: 230, w: 674, h: 40, kind: 'ground' },
      { x: 1900, y: 180, w: 80, h: 12, kind: 'wood' }, { x: 2010, y: 152, w: 64, h: 12, kind: 'wood' },
      { x: 2258, y: 202, w: 56, h: 12, kind: 'wood' }, { x: 2334, y: 184, w: 50, h: 12, kind: 'wood' },
      { x: 2438, y: 230, w: 522, h: 40, kind: 'ground' },
      { x: 2948, y: 194, w: 60, h: 12, kind: 'wood' }, { x: 3016, y: 214, w: 50, h: 12, kind: 'wood' },
      { x: 3060, y: 230, w: 540, h: 40, kind: 'ground' },
    ],
    props: [
      { key: 'sign', node: 'home', x: 140, label: 'HOME · INTRODUCTION' },
      { key: 'npc', x: 200, pal: { skin: '#d8b48f', hair: '#3d3d3d', coat: '#6b7a4f', coat2: '#54613c', boots: '#3b2c1e', trim: '#b39333' } },
      { key: 'board', node: 'about', x: 950, label: 'ABOUT ME · THE CAMP' },
      { key: 'lantern', x: 380 }, { key: 'lantern', x: 1120 },
      { key: 'forge', node: 'skills', x: 1800, label: 'SKILLS · THE FORGE' },
      { key: 'lantern', x: 1700 }, { key: 'lantern', x: 2050 },
      { key: 'quest', node: 'projects', x: 2520, label: 'PROJECTS · QUEST BOARD' },
      { key: 'lantern', x: 2700 },
      { key: 'portal', node: 'elden', x: 3180, label: 'PORTAL A → DARK SANCTUM' },
      { key: 'portal', node: 'cyber', x: 3450, label: 'PORTAL B → NEON SPRAWL' },
    ],
    portals: [
      { target: 'elden', x: 3180, key: 'elden' },
      { target: 'cyber', x: 3450, key: 'cyber' },
    ],
    buildLayers() {
      // L0: burning sunset clouds, sun glow, distant blue ridges (.15)
      const l0 = mk(480, 270); {
        const c = l0.getContext('2d');
        // stacked warm cloud banks
        for (let i = 0; i < 14; i++) {
          const cy = 34 + (i * 9) % 92;
          const cx = (i * 137) % 470;
          const cw = 60 + (i * 53) % 120;
          c.fillStyle = i % 3 === 0 ? '#f5d08a' : '#e09a45';
          c.globalAlpha = 0.30 + (i % 4) * 0.08;
          c.fillRect(cx, cy, cw, 4 + (i % 3) * 3);
          c.globalAlpha = 0.5;
          c.fillStyle = '#caa25c';
          c.fillRect(cx + 8, cy + 4, cw * 0.7, 2);
        }
        c.globalAlpha = 1;
        // deep clean blue before the sun
        c.fillStyle = '#2a3550cc';
        c.fillRect(300, 0, 180, 150);
        // sun glow low on the left
        const sun = c.createRadialGradient(110, 120, 6, 110, 120, 120);
        sun.addColorStop(0, '#ffd98aae'); sun.addColorStop(1, '#ffd98a00');
        c.fillStyle = sun; c.fillRect(0, 20, 240, 230);
        // distant blue hills +
        ridge(c, 480, 168, 52, 22, '#232c40', 11);
        pinesRow(c, 480, 196, 5, '#1b2330', 14, 30);
      }
      // L1: thatched longhouses + gate, pines behind (.35)
      const l1 = mk(480, 270); {
        const c = l1.getContext('2d');
        ridge(c, 480, 216, 38, 18, '#1f2737', 7);
        pinesRow(c, 480, 238, 5, '#171f2b', 18, 38);
        longhouse(c, 46, 246, 122, 46);
        longhouse(c, 196, 248, 96, 36);
        gateFrame(c, 158, 250, 30);
        longhouse(c, 312, 250, 128, 40);
        longhouse(c, 448, 252, 60, 34);   // partially offscreen (tiles)
      }
      // L2: near homestead, fences, torches, close grass (.6)
      const l2 = mk(480, 270); {
        const c = l2.getContext('2d');
        longhouse(c, -20, 266, 120, 52);
        longhouse(c, 330, 264, 150, 58);
        fenceRow(c, 180, 268, 150);
        torchPole(c, 166, 268);
        torchPole(c, 320, 266);
        pinesRow(c, 480, 270, 13, '#0f141c', 26, 50);
        // golden grass blades swaying at the very front
        for (let x = 4; x < 480; x += 11) {
          const sway = 1;
          c.fillStyle = (x / 11) % 3 === 0 ? '#a5813c66' : '#7c622f77';
          c.fillRect(x, 266 - sway, 1, 4 + (x % 3));
        }
      }
      return [
        { f: 0.15, canvas: l0 },
        { f: 0.35, canvas: l1 },
        { f: 0.60, canvas: l2 },
      ];
    },
    /* golden-hour live overlay: breathing sun flare */
    live(c, W, H, t) {
      const g = c.createRadialGradient(110, 120, 10, 110, 120, 150);
      g.addColorStop(0, 'rgba(255,210,130,' + (0.10 + 0.03 * Math.sin(t * 1.6)) + ')');
      g.addColorStop(1, 'rgba(255,210,130,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      // warm dusk wash on the right (the cool side of the reference art)
      c.fillStyle = 'rgba(42,53,80,0.10)'; c.fillRect(W * 0.55, 0, W * 0.45, H);
    },
    npcPal: null,
  };
}

function worldElden() {
  const pal = {
    ground: '#3b3e54', groundTop: '#6d739a', groundDeep: '#262839',
    wood: '#4a4030', stone: '#565b74', steel: '#565b74', platEdge: '#a9b0cc', steelGlow: '#e0b34a55',
  };
  const heroPal = {
    skin: '#e5d0bd', hair: '#3d3d52', coat: '#2e3a4a', coat2: '#202833',
    boots: '#1e1e2c', trim: '#cfa540', cloak: '#191926', neon: '#cfa540',
  };
  return {
    id: 'elden', name: 'DARK SANCTUM', subtitle: 'Ruins Beneath a Golden Sky',
    sky: ['#07070f', '#10102a', '#1c1c38'], width: 3600, groundY: 230, pal, heroPal,
    fx: { kind: 'embers', colors: ['#e0b34a', '#ff8a3f', '#ffd98a'], count: 64 },
    enemies: [
      { seg: 1, t: 0.40, range: 80 },
      { seg: 2, t: 0.30, range: 90 },
      { seg: 3, t: 0.60, range: 70 },
      { seg: 4, t: 0.45, range: 90 },
    ],
    heroName: 'Errant of the Sanctum',
    spawn: { x: 90, y: 230 },
    platforms: [
      { x: 0, y: 230, w: 760, h: 40, kind: 'ground' },
      { x: 748, y: 190, w: 60, h: 12, kind: 'stone' }, { x: 826, y: 212, w: 60, h: 12, kind: 'stone' },
      { x: 886, y: 230, w: 640, h: 40, kind: 'ground' },
      { x: 1180, y: 176, w: 72, h: 12, kind: 'stone' }, { x: 1286, y: 150, w: 60, h: 12, kind: 'stone' },
      { x: 1522, y: 198, w: 64, h: 12, kind: 'stone' },
      { x: 1530, y: 230, w: 700, h: 40, kind: 'ground' },
      { x: 1920, y: 184, w: 84, h: 12, kind: 'stone' }, { x: 2030, y: 156, w: 66, h: 12, kind: 'stone' },
      { x: 2300, y: 204, w: 60, h: 12, kind: 'wood' },
      { x: 2230, y: 230, w: 560, h: 40, kind: 'ground' },
      { x: 2796, y: 196, w: 58, h: 12, kind: 'stone' }, { x: 2870, y: 216, w: 52, h: 12, kind: 'stone' },
      { x: 2922, y: 230, w: 678, h: 40, kind: 'ground' },
    ],
    props: [
      { key: 'banner', node: 'experience', x: 520, label: 'EXPERIENCE · HALL OF OATHS' },
      { key: 'candle', x: 380 }, { key: 'candle', x: 640 },
      { key: 'book', node: 'education', x: 1280, label: 'EDUCATION · GRAND ARCHIVE' },
      { key: 'relic', node: 'certifications', x: 2080, label: 'CERTIFICATIONS · RELIC VAULT' },
      { key: 'npc', x: 2140, pal: { skin: '#e5d0bd', hair: '#cfa540', coat: '#8a6d2b', coat2: '#6e5723', boots: '#2b2340', trim: '#ffd98a', cloak: '#6e5723' } },
      { key: 'trophy', node: 'achievements', x: 2600, label: 'ACHIEVEMENTS · SHRINE OF FEATS' },
      { key: 'candle', x: 2950 },
      { key: 'portal', node: 'witcher', x: 3260, label: 'PORTAL A → VICTOR SHIRE' },
      { key: 'portal', node: 'cyber', x: 3500, label: 'PORTAL B → NEON SPRAWL' },
    ],
    portals: [
      { target: 'witcher', x: 3260, key: 'witcher' },
      { target: 'cyber', x: 3500, key: 'cyber' },
    ],
    buildLayers() {
      const l0 = mk(480, 270); {
        const c = l0.getContext('2d');
        stars(c, 60, 480, 150, 17);
        // golden moon w/ halo
        const g = c.createRadialGradient(340, 70, 4, 340, 70, 60);
        g.addColorStop(0, '#e0b34a88'); g.addColorStop(1, '#e0b34a00');
        c.fillStyle = g; c.fillRect(280, 10, 120, 120);
        c.fillStyle = '#e8c96a'; c.beginPath(); c.arc(340, 70, 22, 0, 7); c.fill();
        c.fillStyle = '#d4a83c'; c.fillRect(330, 56, 9, 5); c.fillRect(344, 74, 7, 6);
        ridge(c, 480, 188, 84, 20, '#14142a', 23);
      }
      const l1 = mk(480, 270); {
        const c = l1.getContext('2d');
        // monumental wall silhouette
        c.fillStyle = '#0e0e20';
        c.fillRect(0, 120, 480, 10);                 // wall band
        for (let x = 30; x < 480; x += 90) { c.fillRect(x, 120, 14, 108); tower(c, x + 4, 228, 30, '#101024'); }
        ruinArch(c, 200, 226, '#101024');
        // floating rocks
        c.fillStyle = '#1a1a30';
        c.fillRect(376, 128, 26, 8); c.fillRect(384, 118, 10, 10);
        ridge(c, 480, 240, 34, 16, '#0c0c1c', 41);
      }
      const l2 = mk(480, 270); {
        const c = l2.getContext('2d');
        // twisted trees with golden canopy
        [[60], [180], [320], [430]].forEach(([x], i) => {
          c.fillStyle = '#0a0a16';
          c.fillRect(x, 190, 5, 78);
          c.fillRect(x + 5, 200, 14, 3); c.fillRect(x - 7, 210, 9, 3);
          const gg = c.createRadialGradient(x + 2, 186, 2, x + 2, 186, 26);
          gg.addColorStop(0, '#e0b34a66'); gg.addColorStop(1, '#e0b34a00');
          c.fillStyle = gg; c.fillRect(x - 24, 162, 52, 46);
          c.fillStyle = '#2a2410';
          c.beginPath(); c.arc(x + 2, 186, 9, 0, 7); c.fill();
          c.fillStyle = '#e0b34a'; c.fillRect(x - 1, 178, 3, 3);
        });
        statue(c, 260, 262, '#0d0d1a'); statue(c, 400, 266, '#0b0b16');
      }
      return [
        { f: 0.15, canvas: l0 },
        { f: 0.33, canvas: l1 },
        { f: 0.58, canvas: l2 },
      ];
    },
  };
}

function statue(c, x, y, color) {
  c.fillStyle = color;
  c.fillRect(x - 5, y - 8, 10, 8);      // plinth
  c.fillRect(x - 2, y - 26, 4, 18);     // body
  c.fillRect(x - 1, y - 30, 3, 5);      // head
  c.fillRect(x + 2, y - 24, 6, 3);      // raised sword arm
  c.fillStyle = '#e0b34a33'; c.fillRect(x + 7, y - 26, 1, 10); // glint blade
}

function worldCyber() {
  const pal = {
    ground: '#232a44', groundTop: '#45f0ff', groundDeep: '#141a2e',
    wood: '#3a4368', stone: '#333a58', steel: '#394363', platEdge: '#67f4ff', steelGlow: '#45f0ff77',
  };
  const heroPal = {
    skin: '#e8c39f', hair: '#1b1b28', coat: '#8a25c8', coat2: '#5c1a8a',
    boots: '#15151d', trim: '#ff3ff0', neon: '#45f0ff', visor: '#45f0ff',
  };
  return {
    id: 'cyber', name: 'NEON SPRAWL', subtitle: 'Rain Over the Rooftop Circuit',
    sky: ['#05030f', '#120c2a', '#251647'], width: 3600, groundY: 230, pal, heroPal,
    fx: { kind: 'rain', colors: ['#ffffff', '#dfe9f5'], count: 70 },
    enemies: [
      { seg: 0, t: 0.80, range: 70 },
      { seg: 1, t: 0.25, range: 80 },
      { seg: 2, t: 0.65, range: 90 },
      { seg: 4, t: 0.35, range: 80 },
    ],
    heroName: 'Runner of the Sprawl',
    spawn: { x: 90, y: 230 },
    platforms: [
      { x: 0, y: 230, w: 640, h: 40, kind: 'ground' },
      { x: 628, y: 186, w: 62, h: 12, kind: 'steel' }, { x: 706, y: 210, w: 60, h: 12, kind: 'steel' },
      { x: 766, y: 230, w: 660, h: 40, kind: 'ground' },
      { x: 1060, y: 172, w: 76, h: 12, kind: 'steel' }, { x: 1170, y: 146, w: 64, h: 12, kind: 'steel' },
      { x: 1422, y: 198, w: 66, h: 12, kind: 'steel' },
      { x: 1426, y: 230, w: 690, h: 40, kind: 'ground' },
      { x: 1800, y: 178, w: 88, h: 12, kind: 'steel' }, { x: 1916, y: 150, w: 70, h: 12, kind: 'steel' },
      { x: 2280, y: 206, w: 60, h: 12, kind: 'steel' },
      { x: 2116, y: 230, w: 570, h: 40, kind: 'ground' },
      { x: 2694, y: 192, w: 60, h: 12, kind: 'steel' }, { x: 2768, y: 214, w: 56, h: 12, kind: 'steel' },
      { x: 2824, y: 230, w: 776, h: 40, kind: 'ground' },
    ],
    props: [
      { key: 'terminal', node: 'services', x: 480, label: 'SERVICES · UPLINK KIOSK' },
      { key: 'lamp', x: 120 }, { key: 'lamp', x: 300 },
      { key: 'holo', node: 'testimonials', x: 1300, label: 'TESTIMONIALS · HOLO CLIENTS' },
      { key: 'lamp', x: 1540 },
      { key: 'datapad', node: 'blog', x: 2000, label: 'BLOG · FEED TERMINAL' },
      { key: 'lamp', x: 2170 },
      { key: 'beacon', node: 'contact', x: 2480, label: 'CONTACT · OPEN CHANNEL' },
      { key: 'lamp', x: 2860 },
      { key: 'portal', node: 'witcher', x: 3220, label: 'PORTAL A → VICTOR SHIRE' },
      { key: 'portal', node: 'elden', x: 3480, label: 'PORTAL B → DARK SANCTUM' },
    ],
    portals: [
      { target: 'witcher', x: 3220, key: 'witcher' },
      { target: 'elden', x: 3480, key: 'elden' },
    ],
    buildLayers() {
      const l0 = mk(480, 270); {
        const c = l0.getContext('2d');
        stars(c, 40, 480, 140, 29);
        for (let x = -10; x < 500; x += 34) {
          const h = 60 + (x * 7919) % 130;
          bldg(c, x, 236, 26, h, '#0d0a20', '#2a1e55', x * 13 + 5);
          antenna(c, x + 18, 236 - h, '#45f0ff');
        }
      }
      const l1 = mk(480, 270); {
        const c = l1.getContext('2d');
        // mid buildings + billboards
        bldg(c, 20, 244, 44, 130, '#141033', '#67f4ff', 71);
        bldg(c, 90, 246, 30, 92, '#1a1440', '#ff3ff0', 91);
        bbill(c, 150, 160, '#ff3ff0', '#45f0ff', 'NET');
        bldg(c, 210, 246, 50, 150, '#120e2e', '#ffd96a', 113);
        bldg(c, 290, 244, 36, 110, '#181242', '#45f0ff', 131);
        bbill(c, 344, 150, '#67f4ff', '#ff3ff0', 'CYB');
        bldg(c, 400, 244, 40, 140, '#140f34', '#ff6a9f', 149);
        ridge(c, 480, 252, 26, 14, '#0b0920', 53);
      }
      const l2 = mk(480, 270); {
        const c = l2.getContext('2d');
        c.fillStyle = '#0a0820';
        c.fillRect(0, 180, 480, 14);                       // aerial rail
        for (let x = 24; x < 480; x += 48) c.fillRect(x, 180, 12, 3);
        c.fillStyle = '#1c1642'; c.fillRect(40, 182, 26, 6); // parked pod
        bldg(c, 60, 270, 26, 70, '#0e1128', '#2c4a8f', 199);
        bldg(c, 180, 276, 30, 78, '#0f0c26', '#67f4ff44', 211);
        signStr(c, 250, 210, '#ff3ff0', 'SERVICES ▸');
        signStr(c, 120, 196, '#67f4ff', 'NEON 24/7');
        bldg(c, 330, 274, 26, 66, '#0e1128', '#3a4a6f', 223);
        // vertical neon strips
        for (let x = 0; x < 480; x += 60) {
          c.fillStyle = (x / 60) % 3 === 0 ? '#67f4ff33' : '#ff3ff022';
          c.fillRect(x + 8, 200, 2, 70);
        }
      }
      return [
        { f: 0.15, canvas: l0 },
        { f: 0.33, canvas: l1 },
        { f: 0.58, canvas: l2 },
      ];
    },
    /* flying vehicles & glow, drawn live each frame */
    live(c, W, H, t) {
      // distant sky glow
      c.fillStyle = 'rgba(79,0,120,0.16)'; c.fillRect(0, 0, W, 40);
      // flying vehicles
      for (let i = 0; i < 4; i++) {
        const y = 34 + i * 26 + Math.sin(t + i * 2) * 6;
        const x = ((t * (40 + i * 14) + i * 220) % (W + 160)) - 80;
        if (x < -30 || x > W + 10) continue;
        c.fillStyle = '#0c1030'; c.fillRect(x, y, 12, 3);
        c.fillStyle = i % 2 ? '#67f4ff' : '#ff3ff0';
        c.fillRect(x + 12, y, 3, 2); // headlight
        c.globalAlpha = 0.35; c.fillRect(x + 15, y - 0.5, 10, 2); c.globalAlpha = 1;
      }
      // neon flicker overlay
      if (Math.sin(t * 37) > 0.94 || Math.sin(t * 13 + 2) > 0.97) {
        c.globalAlpha = 0.05; c.fillStyle = '#67f4ff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
      }
    },
  };
}

function bbill(c, x, y, colA, colB, txt) {
  c.fillStyle = '#0d0922'; c.fillRect(x, y, 34, 18);
  c.strokeStyle = colA; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, 33, 17);
  c.fillStyle = colB;
  for (let i = 0; i < 3; i++) c.fillRect(x + 4, y + 4 + i * 4, 10 + ((i * 7) % 16), 2);
  c.fillStyle = '#00000055'; c.fillRect(x + 3, y + 3, 28, 12);
  c.fillStyle = colA; c.font = 'bold 7px monospace'; c.fillText(txt, x + 6, y + 11);
}
function signStr(c, x, y, col, txt) {
  c.fillStyle = '#0d0922ee'; c.fillRect(x, y, txt.length * 5 + 6, 11);
  c.strokeStyle = col; c.strokeRect(x + 0.5, y + 0.5, txt.length * 5 + 5, 10);
  c.fillStyle = col; c.font = '7px monospace'; c.fillText(txt, x + 3, y + 8);
  c.fillStyle = col + '33'; c.fillRect(x - 1, y + 2, 2, 20); c.fillRect(x + txt.length * 5 + 5, y + 2, 2, 20);
}

function mk(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h; return cv;
}

/* --------------------------------------------------------------- exports */

const WORLDS = (() => (
  { witcher: worldWitcher(), elden: worldElden(), cyber: worldCyber() }
))();
