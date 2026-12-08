/* =========================================================================
   SPRITES.JS — procedural pixel art.
   Everything is drawn with fillRect on integer coordinates so it stays crisp
   at native scale. No image assets anywhere.
   ========================================================================= */
'use strict';

const SPRITES = (() => {

  /* ------------------------------------------------------------- helpers */
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w, h); };
  const TAU = Math.PI * 2;

  /* ------------------------------------------------- character rendering
     Origin: (x, y) = center of FEET on the ground.
     State:  idle | walk | run | jump | fall | land | interact (t=seconds).
     pal: {skin, hair, coat, coat2, boots, trim} + flags {cape, cloak,
     sword, visor, neon}                                                        */

  function poseFor(state, t) {
    switch (state) {
      case 'walk': case 'run': {
        const s = state === 'run' ? 4 : 3;
        const a = t * (state === 'run' ? 13 : 9);
        return {
          stride: s * Math.sin(a),
          bob: Math.abs(Math.sin(a)) > 0.6 ? 1 : 0,
          armSw: Math.sin(a) * 2,
          crouch: 0, lean: state === 'run' ? 1 : 0,
        };
      }
      case 'jump':  return { stride: 2, bob: 0, armSw: 0, crouch: 0, lean: 1, tuck: true, armUp: true };
      case 'fall':  return { stride: -3, bob: 0, armSw: 0, crouch: 0, lean: 0, spread: true, armUp: true };
      case 'land':  return { stride: 1, bob: 0, armSw: 0, crouch: 3, lean: 0 };
      case 'interact': return { stride: 0, bob: 0, armSw: 0, crouch: 0, lean: 0, reach: true };
      default: { // idle
        const b = Math.sin(t * 2.4) > 0 ? 1 : 0;
        return { stride: 0, bob: b, armSw: 0, crouch: 0, lean: 0 };
      }
    }
  }

  function drawPerson(c, x, y, state, t, dir, pal) {
    const P = poseFor(state, t);
    const F = dir || 1; // facing: 1 right, -1 left
    const X = (lx) => x + lx * F;              // mirrored x
    const crouch = P.crouch;
    const yTop = y - 26 + P.bob + crouch;      // head base

    const skin = pal.skin, hair = pal.hair, coat = pal.coat,
          coat2 = pal.coat2, boot = pal.boots, trim = pal.trim;

    // --- cape / cloak (behind everything) ---
    if (pal.cape) {
      const wave = Math.sin(t * 6) * 1.5;
      px(c, X(-6), yTop + 4, 4, 18 - crouch, pal.cape);
      px(c, X(-6), yTop + 4 + 15, 4 + wave, 3, pal.cape); // flutter
      px(c, X(-7), yTop + 8, 2, 10 - crouch / 2, pal.cape);
    }
    if (pal.cloak) {
      const sw = Math.sin(t * 4) * 1.5;
      px(c, X(-5), yTop + 5, 5, 14, pal.cloak);
      px(c, X(-6), yTop + 14, 8 + sw, 8, pal.cloak);         // wide bottom
      px(c, X(-6), yTop + 19, 3, 3, pal.coat2);              // tatters
      px(c, X(-2), yTop + 20, 2, 3, pal.coat2);
    }

    // --- sword on back (diagonal) ---
    if (pal.sword) {
      px(c, X(-7), yTop + 6, 2, 12, pal.sword);
      px(c, X(-6), yTop + 5, 2, 2, '#c9a227');
      px(c, X(-6), yTop + 16, 3, 2, '#5b3a1e');
    }

    // --- legs ---
    const legY = yTop + 16;
    const sA = P.stride || 0, sB = -(P.stride || 0);
    const liftA = P.tuck ? 3 : 0, liftB = P.tuck ? 0 : (P.spread ? 1 : 0);
    // back leg
    px(c, X(-3 + sB), legY + liftB, 3, 6 - liftB - (P.tuck ? 0 : 0), coat2);
    px(c, X(-3 + sB), legY + 6 - liftB + (P.tuck ? 1 : 0), 3, 2, boot);
    // front leg
    px(c, X(0 + sA), legY + liftA, 3, 6 - liftA, coat, dark(coat, 12));
    px(c, X(0 + sA), legY + 6 - liftA + (P.tuck ? 1 : 0), 3, 2, boot);

    // --- torso ---
    px(c, X(-3 + P.lean), yTop + 8 - crouch, 6, 9, coat);
    px(c, X(-3 + P.lean), yTop + 15 - crouch, 6, 2, trim);       // belt/trim
    if (pal.cloak) { px(c, X(-1 + P.lean), yTop + 8 - crouch, 2, 7, pal.coat2); }
    if (pal.neon) {  // cyber glow lines
      px(c, X(-2 + P.lean), yTop + 10 - crouch, 4, 1, pal.neon);
      px(c, X(1 + P.lean), yTop + 8 - crouch, 1, 7, pal.neon);
    }

    // --- arms ---
    const armY = yTop + 9;
    // back arm
    const bdy = P.armUp ? -2 : (P.armSw > 0 ? 1 : 0);
    px(c, X(-5 + (P.armSw > 0 ? 1 : -1)), armY + bdy, 2, 5, coat2);
    // front arm
    const when = P.reach ? 4 : (P.armUp ? -2 : (P.armSw < 0 ? 2 : 0));
    const fdx = P.reach ? F * 3 : 0;
    px(c, X(3) + fdx + (P.armSw < 0 ? F : 0), armY + when, 2, 5, coat);
    px(c, X(3) + fdx + (P.armSw < 0 ? F : 0), armY + when + 4, 2, 2, skin); // hand
    if (pal.visor && (P.reach || P.armUp)) { // spark at hand
      px(c, X(4) + fdx - 1, armY + when + 5, 2, 2, pal.visor);
    }

    // --- head ---
    const hx = X(-3);
    px(c, hx, yTop, 6, 6, skin);
    px(c, hx, yTop, 6, 2, hair);                       // hair / helmet top
    if (pal.cloak) { px(c, hx, yTop, 6, 4, pal.hair); px(c, hx + (F > 0 ? 2 : 0), yTop + 4, 4, 1, pal.coat2); }
    else { px(c, hx + (F > 0 ? -0 : 0), yTop, 2, 3, hair); }   // side hair
    // eye
    const eyeCol = pal.visor || '#1a1a24';
    if (pal.visor) px(c, hx + 1, yTop + 2, 5, 2, pal.visor);   // glowing visor strip
    else px(c, hx + 2 + (F > 0 ? 1 : -1), yTop + 3, 1, 1, eyeCol);
    if (pal.beard) px(c, hx, yTop + 4, 5, 2, pal.beard);
    if (pal.neon)  px(c, hx + (F > 0 ? 4 : -1), yTop - 2, 1, 2, pal.neon); // antenna
  }

  // darken a #rrggbb color by n
  function dark(hex, n) {
    const v = parseInt(hex.slice(1), 16);
    const r = Math.max(0, ((v >> 16) & 255) - n), g = Math.max(0, ((v >> 8) & 255) - n), b = Math.max(0, (v & 255) - n);
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }

  /* Static NPC: simple standing character. */
  function drawNPC(c, x, y, t, pal) {
    // a tiny idle sway by re-drawing with slight vertical offset
    const bob = NPC_BOB(x, t) > 0 ? 1 : 0;
    drawPerson(c, x, y, 'idle', t + bob, -1, pal);
  }
  const NPC_BOB = (x, t) => Math.sin(t * 2 + x * 0.7);

  /* ------------------------------------------------------------- tiles */

  const tileCache = new Map();
  function groundPattern(world) {
    if (tileCache.has(world.id)) return tileCache.get(world.id);
    const p = document.createElement('canvas'); p.width = 32; p.height = 32;
    const c = p.getContext('2d');
    const base = world.pal.ground, dark2 = dark(base, 14);
    px(c, 0, 0, 32, 32, base);
    // deterministic speckles
    let seed = 7;
    for (let i = 0; i < 26; i++) {
      seed = (seed * 97 + 41) % 1024;
      const sx = seed % 30, sy = (seed * 3) % 30;
      px(c, sx, sy, 2, 2, i % 3 ? dark2 : world.pal.groundDeep);
    }
    tileCache.set(world.id, c.createPattern(p, 'repeat'));
    return tileCache.get(world.id);
  }

  function drawGround(c, x, y, w, h, world) {
    c.save();
    c.translate(x - 0.0001, y - 0.0001);
    c.fillStyle = groundPattern(world);
    c.fillRect(0, 0, w, h);
    c.restore();
    px(c, x, y, w, 3, world.pal.groundTop);        // top edge / snow / neon lip
    px(c, x, y + 3, w, 1, dark(world.pal.groundTop, 30));
    px(c, x, y, w, 2, '#ffffff22');               // sheen
  }

  function drawPlatform(c, x, y, w, h, kind, pal) {
    const base = kind === 'wood' ? pal.wood : kind === 'steel' ? pal.steel : pal.stone;
    px(c, x, y, w, h, dark(base, 10));
    px(c, x, y, w, 2, dark(base, -0));
    // pattern per kind
    if (kind === 'wood') {
      for (let i = 0; i < w; i += 8) px(c, x + i + 2, y + 3, 1, h - 3, dark(base, 28));
      for (let i = 0; i < h; i += 4) px(c, x, y + i, w, 1, dark(base, 22));
    } else if (kind === 'steel') {
      px(c, x, y + h - 3, w, 3, dark(base, 30));
      for (let i = 6; i < w; i += 14) px(c, x + i, y + 4, 2, 2, '#0ff'); // rivets
      px(c, x, y + 2, w, 1, '#ffffff33');
      if (pal.steelGlow) px(c, x, y + h - 2, w, 2, pal.steelGlow);
    } else {
      for (let i = 0; i < w; i += 12) px(c, x + i, y + 4, 6, 5, dark(base, 24));
      for (let i = 0; i < h; i += 4) px(c, x, y + i, w, 1, dark(base, 18));
    }
    px(c, x, y, w, 2, pal.platEdge || '#ffffff55');
  }

  /* ------------------------------------------------- prop drawing
     Props are interactive portfolio objects. (x, y) = ground center of prop. */

  function glow(c, x, y, r, col, t) {
    const g = c.createRadialGradient(x, y, 2, x, y, r);
    const pulse = 0.10 + 0.05 * Math.sin(t * 3 + x);
    g.addColorStop(0, col + '55'); g.addColorStop(1, col + '00');
    c.save(); c.globalAlpha = pulse * 3; c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore();
  }

  function drawProp(c, key, x, y, t, world) {
    const pal = world.pal;
    switch (key) {

      case 'sign': { // wooden sign — HOME
        glow(c, x, y - 14, 26, '#ffd98a', t);
        px(c, x - 1, y - 18, 2, 18, pal.wood);
        px(c, x - 2, y - 2, 4, 2, pal.stone);
        const wob = Math.sin(t * 2) * 0.02;
        c.save(); c.translate(x, y - 20); c.rotate(wob);
        px(c, -9, -4, 18, 9, dark(pal.wood, -6));
        px(c, -9, -4, 18, 1, dark(pal.wood, 30));
        px(c, -7, -1, 12, 1, dark(pal.wood, 40)); px(c, -7, 1, 8, 1, dark(pal.wood, 40));
        c.restore(); break;
      }

      case 'board': { // notice board with papers — ABOUT
        glow(c, x, y - 20, 30, '#9ad9ff', t);
        px(c, x - 1, y - 8, 3, 8, pal.wood); px(c, x + 6, y - 8, 3, 8, pal.wood);
        px(c, x - 12, y - 26, 24, 20, dark(pal.wood, -10));
        px(c, x - 11, y - 25, 22, 18, dark(pal.wood, 16));
        px(c, x - 8, y - 22, 6, 7, '#e8ddc0'); px(c, x + 1, y - 21, 6, 7, '#d9cf9f');
        const fl = Math.sin(t * 3) > 0.4 ? 1 : 0;
        px(c, x - 2 - fl, y - 20, 6, 8, '#f1e7c8');
        break;
      }

      case 'forge': { // anvil + forge glow — SKILLS
        glow(c, x, y - 10, 34, '#ff9c3f', t);
        px(c, x - 4, y - 6, 8, 6, pal.stone);
        px(c, x - 10, y - 8, 20, 3, '#3a3f4d');
        px(c, x - 6, y - 13, 14, 5, '#2c3140');
        px(c, x - 10, y - 12, 4, 2, '#2c3140'); px(c, x + 6, y - 12, 5, 2, '#2c3140');
        // glowing coals
        px(c, x - 8, y - 4, 5, 3, '#ff7a2f');
        px(c, x - 6, y - 3, 3, 1, '#ffd23f');
        // sparks
        for (let i = 0; i < 3; i++) {
          const s = (t * 22 + i * 7.3) % 12;
          px(c, x - 5 + i * 5, y - 16 - s, 1, 1, '#ffb545');
        }
        // hammer resting
        px(c, x + 7, y - 5, 2, 5, '#6b4a28'); px(c, x + 6, y - 7, 5, 3, '#556');
        break;
      }

      case 'quest': { // quest board — PROJECTS
        glow(c, x, y - 22, 32, '#c9b04b', t);
        px(c, x - 1, y - 10, 2, 10, pal.wood); px(c, x + 7, y - 10, 2, 10, pal.wood);
        px(c, x - 11, y - 30, 22, 22, dark(pal.wood, -6));
        px(c, x - 10, y - 29, 20, 20, dark(pal.wood, 14));
        const quiver = Math.sin(t * 2.6);
        px(c, x - 8, y - 27, 6, 8, '#ecdfb4'); px(c, x, y - 26, 6, 8, '#d9caa0');
        px(c, x - 4 - (quiver > 0.5 ? 1 : 0), y - 24, 6, 8, '#f4ead0');
        px(c, x - 5, y - 27, 1, 2, '#7c4'); px(c, x + 2, y - 26, 1, 2, '#d44'); px(c, x - 2, y - 24, 1, 2, '#46a');
        break;
      }

      case 'banner': { // ancient banners — EXPERIENCE
        glow(c, x, y - 30, 34, '#e0b34a', t);
        px(c, x - 1, y - 34, 2, 34, pal.stone);
        const sw = Math.sin(t * 2.2) * 2;
        px(c, x - 8 + sw, y - 30, 8, 24, '#3a2f56'); px(c, x - 8 + sw, y - 30, 8, 2, '#d0a53f');
        px(c, x - 5 + sw, y - 26, 2, 6, '#d0a53f');
        px(c, x + 2 - sw, y - 28, 7, 20, '#243a4e'); px(c, x + 2 - sw, y - 28, 7, 2, '#8ac4e0');
        px(c, x - 8 + sw, y - 6, 8, 3, '#2b2340'); px(c, x + 2 - sw, y - 8, 7, 3, '#1c2e3c');
        break;
      }

      case 'book': { // monumental tome — EDUCATION
        glow(c, x, y - 14, 30, '#ffd98a', t);
        px(c, x - 12, y - 5, 24, 5, pal.stone);
        const o = Math.sin(t * 1.6) * 1.5;
        px(c, x - 9, y - 14 + o, 18, 9, '#4a3a6b'); px(c, x - 9, y - 14 + o, 18, 2, '#6b57a3');
        px(c, x - 1, y - 14 + o, 2, 9, '#e8dcc0'); px(c, x - 7, y - 10 + o, 4, 1, '#d9caa0');
        px(c, x + 3, y - 9 + o, 5, 1, '#d9caa0'); px(c, x + 2, y - 7 + o, 6, 1, '#d9caa0');
        px(c, x - 9, y - 15 + o, 18, 1, '#2b2340');
        break;
      }

      case 'relic': { // floating golden seals — CERTIFICATIONS
        glow(c, x, y - 18, 34, '#ffd98a', t);
        px(c, x - 10, y - 4, 20, 4, pal.stone);
        for (let i = 0; i < 3; i++) {
          const fy = y - 12 - i * 8 + Math.sin(t * 2 + i * 2.1) * 2;
          px(c, x - 5 + i * 2, fy - 4, 6, 6, '#8a6d2b'); px(c, x - 4 + i * 2, fy - 3, 4, 4, '#e8b53f');
          px(c, x - 3 + i * 2, fy - 2, 2, 2, '#fff2c8');
        }
        break;
      }

      case 'trophy': { // shrine of accomplishments — ACHIEVEMENTS
        glow(c, x, y - 20, 36, '#ffd96a', t);
        px(c, x - 12, y - 4, 24, 4, pal.stone); px(c, x - 8, y - 8, 16, 4, pal.stone);
        const fx = x - 6 + Math.round(Math.sin(t * 1.4) * 2);
        px(c, fx, y - 22, 12, 14, '#b98a2d'); px(c, fx + 2, y - 18, 8, 8, '#f0c75a');
        px(c, fx - 2, y - 21, 3, 3, '#b98a2d'); px(c, fx + 11, y - 21, 3, 3, '#b98a2d');
        px(c, fx + 5, y - 8, 2, 4, '#8a6117');
        px(c, fx - 1, y - 24, 5, 2, '#ffd96a');
        break;
      }

      case 'terminal': { // service kiosk — SERVICES
        glow(c, x, y - 18, 34, '#45f0ff', t);
        px(c, x - 9, y - 26, 18, 26, '#171d33');
        px(c, x - 7, y - 24, 14, 12, '#0b1020');
        const scan = ((t * 30) % 12) | 0;
        px(c, x - 6, y - 23 + scan, 12, 1, '#45f0ff55');
        for (let i = 0; i < 3; i++) px(c, x - 5, y - 22 + i * 3, 6 + ((i * 5 + t * 20) % 8 | 0), 1, '#45f0ff');
        px(c, x - 6, y - 8, 12, 3, '#ff3ff0');     // logo strip
        px(c, x - 3, y - 4, 6, 4, '#2c3560');
        break;
      }

      case 'holo': { // hologram figure — TESTIMONIALS
        glow(c, x, y - 16, 32, '#9f6bff', t);
        px(c, x - 8, y - 4, 16, 4, '#171d33');
        px(c, x - 2, y - 4, 4, 2, '#45f0ff');
        c.save(); c.globalAlpha = 0.55 + 0.15 * Math.sin(t * 5);
        drawPerson(c, x, y - 2, 'idle', t, 1, PAL_CYBER_GHOST);
        c.restore();
        for (let i = 0; i < 3; i++) {
          const s = (t * 18 + i * 5) % 14;
          px(c, x - 6 + i * 5, y - 8 - s, 1, 2, '#9f6bff');
        }
        break;
      }

      case 'lantern': { // warm street lantern (witcher decor)
        glow(c, x, y - 16, 26, '#ffb545', t);
        px(c, x - 1, y - 8, 2, 8, pal.wood);
        px(c, x - 1, y - 18, 2, 11, '#4b3f30');
        px(c, x - 3, y - 20, 6, 5, '#2b2318');
        const fl = 0.7 + 0.3 * Math.sin(t * 9 + x);
        c.save(); c.globalAlpha = fl;
        px(c, x - 2, y - 19, 4, 3, '#ffd23f'); px(c, x - 1, y - 18, 2, 2, '#fff2c8');
        c.restore();
        px(c, x - 4, y - 21, 8, 1, '#4b3f30');
        break;
      }
      case 'candle': { // sanctum candle (elden decor)
        glow(c, x, y - 8, 20, '#ffd98a', t);
        px(c, x - 3, y - 2, 7, 2, pal.stone);
        px(c, x - 1, y - 8, 2, 7, '#d9caa0');
        const cf = 0.75 + 0.25 * Math.sin(t * 11 + x * 2);
        c.save(); c.globalAlpha = cf;
        px(c, x - 1, y - 10, 2, 2, '#ffd23f'); px(c, x, y - 10, 1, 1, '#ffffff');
        c.restore();
        break;
      }
      case 'lamp': { // neon street lamp (cyber decor)
        glow(c, x, y - 28, 30, '#ff3ff0', t);
        px(c, x - 1, y - 30, 2, 30, '#171d33');
        px(c, x - 5, y - 33, 10, 4, '#171d33');
        const lf = 0.65 + 0.35 * Math.sin(t * 4 + x);
        c.save(); c.globalAlpha = lf;
        px(c, x - 4, y - 32, 8, 2, '#ff3ff0'); px(c, x - 3, y - 32, 6, 1, '#ffd8f4');
        c.restore();
        px(c, x - 3, y - 2, 6, 2, '#2c3560');
        break;
      }

      case 'datapad': { // blog datapad — BLOG
        glow(c, x, y - 14, 28, '#3fe08f', t);
        px(c, x - 7, y - 2, 14, 2, '#171d33');
        const o = Math.sin(t * 1.8) * 1.2;
        px(c, x - 8, y - 14 + o, 16, 12, '#10182e');
        px(c, x - 6, y - 12 + o, 12, 8, '#1d2b4d');
        px(c, x - 5, y - 11 + o, 7, 1, '#3fe08f'); px(c, x - 5, y - 9 + o, 9, 1, '#3fe08f66'); px(c, x - 5, y - 7 + o, 5, 1, '#3fe08f66');
        break;
      }

      case 'beacon': { // contact beacon
        glow(c, x, y - 16, 34, '#ff4fd8', t);
        px(c, x - 5, y - 14, 10, 14, '#171d33');
        px(c, x - 4, y - 13, 8, 7, '#2c1440');
        const k = Math.sin(t * 4) * 0.5 + 0.5;
        px(c, x - 2, y - 11, 4, 2, '#ff4fd8'); px(c, x - 2, y - 11 + Math.round(k * 2), 4, 2, '#9f6bff');
        // antenna ring
        const rr = 6 + Math.sin(t * 3) * 3;
        c.save(); c.globalAlpha = 0.6; c.strokeStyle = '#ff4fd8'; c.lineWidth = 1;
        c.beginPath(); c.arc(x, y - 18, rr, 0, TAU); c.stroke(); c.restore();
        px(c, x - 1, y - 6, 2, 6, '#2c3560');
        break;
      }
    }

    // floating node label handled by game.js (canvas text)
  }

  const PAL_CYBER_GHOST = { skin: '#9f6bff', hair: '#45f0ff', coat: '#9f6bff33', coat2: '#45f0ff55', boots: '#45f0ff', trim: '#fff', neon: '#fff' };

  /* ---------------------------------------------------- portal rendering */

  const PORTAL_DEST = {
    witcher: { color: '#3fae63', label: 'VICTOR SHIRE · Old Glyph Portal' },
    elden:   { color: '#e0b34a', label: 'DARK SANCTUM · Golden Rift' },
    cyber:   { color: '#45f0ff', label: 'NEON SPRAWL · Data Gate' },
  };

  function drawPortal(c, x, y, t, color, label) {
    const w = 26, h = 40;
    const cy = y - h / 2 - 2;
    // base plinth
    px(c, x - 14, y - 4, 28, 4, '#2b2340');
    px(c, x - 10, y - 6, 20, 3, '#4b4266');
    // glow
    const g = c.createRadialGradient(x, cy, 2, x, cy, 34);
    g.addColorStop(0, color + '88'); g.addColorStop(1, color + '00');
    c.save(); c.globalAlpha = 0.55 + 0.18 * Math.sin(t * 3.2);
    c.fillStyle = g; c.beginPath(); c.arc(x, cy, 32, 0, TAU); c.fill(); c.restore();
    // ellipse body
    c.save();
    c.globalAlpha = 0.85;
    const bodyG = c.createLinearGradient(x, cy - h / 2, x, cy + h / 2);
    bodyG.addColorStop(0, '#ffffff');
    bodyG.addColorStop(0.35, color);
    bodyG.addColorStop(1, '#1a1030');
    c.fillStyle = bodyG;
    c.beginPath(); c.ellipse(x, cy, w / 2, h / 2, 0, 0, TAU); c.fill();
    c.globalAlpha = 1;
    // ring
    c.strokeStyle = color; c.lineWidth = 2; c.setLineDash([7, 5]);
    c.lineDashOffset = -t * 26;
    c.beginPath(); c.ellipse(x, cy, w / 2 + 2, h / 2 + 2, 0, 0, TAU); c.stroke();
    c.lineDashOffset = t * 40; c.setLineDash([3, 6]); c.strokeStyle = '#ffffffaa';
    c.beginPath(); c.ellipse(x, cy, w / 2 - 3, h / 2 - 4, 0, 0, TAU); c.stroke();
    c.restore();
    // rising runes / sparks
    for (let i = 0; i < 5; i++) {
      const p = ((t * 0.35 + i * 0.23) % 1);
      const sy = cy + h / 2 - p * h * 1.6;
      const sx = x + Math.sin(t * 2 + i * 2.4) * (w / 2 + 4);
      c.save(); c.globalAlpha = 1 - p; c.fillStyle = '#fff';
      c.fillRect(sx - 1, sy - 1, 2, 2); c.restore();
    }
  }

  /* ------------------------------------------------ vignette + overlays */

  function vignette(c, W, H) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(4,4,14,0.35)'); g.addColorStop(0.3, 'rgba(0,0,0,0)');
    g.addColorStop(0.85, 'rgba(0,0,0,0.10)'); g.addColorStop(1, 'rgba(4,4,14,0.42)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }

  /* ------------------------------------------------------- mini thumb (map) */

  function drawThumb(c, W, H, world, t) {
    // sky
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, world.sky[0]); g.addColorStop(1, world.sky[world.sky.length - 1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (world._drawParallaxMini) world._drawParallaxMini(c, W, H, t);
    else if (world.renderParallaxStatic) world.renderParallaxStatic(c, W, H, t);
    const gy = H - 14;
    drawGround(c, 0, gy, W, 14, world);
    drawPortal(c, W - 22, gy, t, PORTAL_DEST[world.portals[0].target].color);
    drawPerson(c, W * 0.3, gy, Math.sin(t) > 0.9 ? 'idle' : 'idle', t, 1, world.heroPal);
  }

  /* ------------------------------------------------ image avatar loader
     Slices a single-row idle sheet into equal cells and memoizes frame
     canvases. No getImageData anywhere → works fine from file:// (certain
     browsers taint files loaded from file:// on readback).
     Returns a promise of {frames: Canvas[], ready: true}. */

  /* --------------------------------------- generic sprite-sheet loader
     Slices a single-row sheet into equal cells, keys near-white
     backgrounds to transparent (so opaque-bg PNGs work), trims each cell
     to its content bbox and re-anchors it bottom-center, then builds
     mirrored left frames. Degrades gracefully on file:// (tainted canvas
     → skip keying/trimming). */

  function keyOutWhite(cv) {
    try {
      const c = cv.getContext('2d');
      const img = c.getImageData(0, 0, cv.width, cv.height);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        if (mn >= 240 && mx - mn <= 12) d[i + 3] = 0;                 // pure white bg
        else if (mn >= 215 && mx - mn <= 14) d[i + 3] = Math.min(d[i + 3], 90); // soften halo
      }
      c.putImageData(img, 0, 0);
      return true;
    } catch (e) { return false; }   // tainted canvas (file://) → leave as-is
  }

  function trimCell(c, w, h) {
    try {
      const d = c.getImageData(0, 0, w, h).data;
      let minX = w, maxX = -1, minY = h, maxY = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 24) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
      if (maxX < 0) return { x: 0, y: 0, w, h };
      return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
    } catch (e) { return { x: 0, y: 0, w, h }; }   // tainted → skip trim
  }

  function loadSheet(url, columns = 6) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const cw = Math.floor(img.width / columns), ch = img.height;
        // pass 1: slice, key white, trim to content bbox
        const cells = [];
        let maxW = 0, maxH = 0;
        for (let i = 0; i < columns; i++) {
          const cv = document.createElement('canvas');
          cv.width = cw; cv.height = ch;
          const c = cv.getContext('2d');
          c.imageSmoothingEnabled = false;
          c.drawImage(img, i * cw, 0, cw, ch, 0, 0, cw, ch);
          keyOutWhite(cv);
          const bb = trimCell(c, cw, ch);
          cells.push({ key: cv, bb });
          if (bb.w > maxW) maxW = bb.w;
          if (bb.h > maxH) maxH = bb.h;
        }
        // pass 2: re-anchor every frame bottom-center on a shared canvas
        // (copies from the KEYED cell so removed white stays removed)
        const framesR = [], framesL = [];
        for (let i = 0; i < columns; i++) {
          const { key, bb } = cells[i];
          const cv = document.createElement('canvas');
          cv.width = maxW; cv.height = maxH;
          const c = cv.getContext('2d');
          c.imageSmoothingEnabled = false;
          c.drawImage(key, bb.x, bb.y, bb.w, bb.h,
            (maxW - bb.w) >> 1, maxH - bb.h, bb.w, bb.h);
          framesR.push(cv);
          // mirrored left frame (pure transform — no readback, file:// safe)
          const lv = document.createElement('canvas');
          lv.width = maxW; lv.height = maxH;
          const lc = lv.getContext('2d');
          lc.imageSmoothingEnabled = false;
          lc.translate(maxW, 0); lc.scale(-1, 1);
          lc.drawImage(cv, 0, 0);
          framesL.push(lv);
        }
        resolve({ framesR, framesL, ready: true });
      };
      img.onerror = () => reject(new Error('sheet not found: ' + url));
      img.src = url;
    });
  }

  function loadAvatar(url, columns = 3) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const cw = Math.floor(img.width / columns), ch = img.height;
        const frames = [];
        for (let i = 0; i < columns; i++) {
          const cv = document.createElement('canvas');
          cv.width = cw; cv.height = ch;
          const c = cv.getContext('2d');
          c.imageSmoothingEnabled = false;
          c.drawImage(img, i * cw, 0, cw, ch, 0, 0, cw, ch);
          frames.push(cv);
        }
        resolve({ frames, ready: true });
      };
      img.onerror = () => reject(new Error('avatar image not found: ' + url));
      img.src = url;
    });
  }

  /* Run a code-driven sequence from idle-only frames.
     state:  idle | walk | run | jump | fall | land | interact
     The frame stays the same while airborne/landing — squash & stretch and
     a ghost trail (base game.js) carry the motion.                            */
  function avatarFrame(av, st, t, facing = 1) {
    const frames = (facing < 0 && av.framesL) || av.framesR || av.framesL;
    let idx = 0;
    if (st === 'idle') idx = Math.floor(t * 2.4) % frames.length;
    else if (st === 'walk') idx = Math.floor(t * 6.5) % frames.length;
    else if (st === 'run') idx = Math.floor(t * 10) % frames.length;
    else idx = Math.floor(t * 2.4) % frames.length;      // punctuate air with movement
    return frames[idx % frames.length];
  }

  function drawAvatar(c, av, x, y, st, t, facing, vx, vy, ghost) {
    const f = avatarFrame(av, st, t, facing);
    let sx = 1, sy = 1;
    if (st === 'jump') { sy = 1.12; sx = 0.90; }
    else if (st === 'fall') { sy = 1.05; sx = 0.96; }
    else if (st === 'land') { sy = 0.74; sx = 1.22; }
    if (st === 'walk') { sy = 1 + 0.02 * Math.sin(t * 10); }
    if (st === 'run') { sy = 1 + 0.035 * Math.sin(t * 14); }
    const s = av.scale || 1;
    const w = f.width * s, h = f.height * s;
    c.save();
    if (ghost) c.globalAlpha = 0.26;
    c.translate(x, y);
    if (facing < 0 && !av.framesL) c.scale(-1, 1);
    c.scale(sx, sy);
    c.drawImage(f, -w / 2, -h, w, h);
    c.restore();
    if (ghost) c.globalAlpha = 1;
  }

  /* --------------------------------------------- attack-sheet wrapper
     Same pipeline as enemy sheets (slice → key white → trim →
     bottom-center anchor → mirrored left frames).                  */

  function loadAttack(url, columns = 6) {
    return loadSheet(url, columns);
  }

  return {
    px, dark, drawPerson, drawNPC, NPC_BOB, poseFor,
    drawGround, drawPlatform, drawProp, drawPortal, glow,
    vignette, groundPattern, drawThumb, PORTAL_DEST,
    loadAvatar, drawAvatar, loadSheet, loadAttack,
  };
})();
