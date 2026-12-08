/* =========================================================================
   GAME.JS — engine, physics, camera, world rendering, HUD, panels & flow.
   Native resolution 480×270, scaled with nearest-neighbor.
   ========================================================================= */
'use strict';

const VW = 480, VH = 270;
const GRAV = 1500, JUMP_V = 585, MAX_FALL = 560, RUN_SPD = 150;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ------------------------------------------------------------ player art
   Idle-sheet avatars. shared: one sprite set for all heroes for now —
   set per-world entries below to give each hero its own art later.
   Files under assets/ ; a missing file quietly falls back to the
   procedural hero, so nothing breaks. */
const AVATAR_FILES = {
  shared: { right: 'assets/hero-idle-right.png', left: 'assets/hero-idle-left.png' },
  attack: { sheet: 'assets/hero-attack-right.png', columns: 6 },  // 6-frame right-facing attack
  // per-world overrides example:
  // witcher: { right: 'assets/witcher-idle-right.png' },
  perWorld: false,
  columns: 3,
  targetH: 40,        // hero height in native pixels
};

/* ---------------------------------------------------- combat constants */
const ATTACK_DUR = 0.34;     // seconds per swing
const ATTACK_DMG = 1;        // enemy HP lost per hit
const MAX_ATK_RANGE = 34;    // reach in front of the hero (native px)

/* ---------------------------------------------------- enemy sprite config
   One sprite sheet per world. The current roster of three creatures all
   face LEFT in their art → facesR: false everywhere (mirror logic uses
   this when the foe walks right). fly: true makes the foe hover. */
const ENEMY_FILES = {
  witcher: { sheet: 'assets/enemy-witcher.png', columns: 4, targetH: 30, facesR: false, fly: false }, // antlered stag beast
  elden:   { sheet: 'assets/enemy-elden.png',   columns: 5, targetH: 26, facesR: false, fly: true  }, // winged red-caped scribe
  cyber:   { sheet: 'assets/enemy-cyber.png',   columns: 5, targetH: 30, facesR: false, fly: false }, // horned red brute
};

const ENEMY_STYLE = {
  witcher: { name: 'DROWNER', body: '#75836b', dark: '#46523f', eyes: '#ffd96a', hp: '#e04a3a' },
  elden:   { name: 'HOLLOW',  body: '#4a3a42', dark: '#2c2228', eyes: '#ff8a4a', hp: '#e04a3a' },
  cyber:   { name: 'SENTRY',  body: '#39404e', dark: '#22252e', eyes: '#67f4ff', hp: '#ff4ad2' },
};

/* ==================================================================== game */
const GAME = {

  canvas: null, ctx: null,
  state: 'title',          // title | map | play | panel | transition | index | help
  world: null,
  player: null,
  camX: 0, camTargetX: 0,
  t: 0, last: 0, acc: 0, frame: 0,
  input: { left: 0, right: 0, jumpHeld: 0 },
  jumpBuf: 0, coyote: 0, interactT: 0,
  attackT: 0, attackDir: 1, attackHit: null,   // sword swing state
  playerHurtT: 0,                              // cosmetic flash when enemies touch you
  enemies: [],                                 // live combat vals per world
  onGround: false, wasGround: false,
  focus: null,             // interactive object within reach
  particles: [],
  visited: new Set(JSON.parse(localStorage.getItem('wp_visited') || '[]')),
  soundOn: true,
  hintSeen: false,

  /* ---------------------------------------------------------- boot */
  init() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = VW; this.canvas.height = VH;
    this.ctx.imageSmoothingEnabled = false;

    this.fitStage();
    addEventListener('resize', () => this.fitStage());
    addEventListener('orientationchange', () => setTimeout(() => this.fitStage(), 80));
    window.visualViewport?.addEventListener('resize', () => this.fitStage());

    // persistent progress
    this.updateLogbook();

    this.soundOn = AUDIO.enabled;
    this.updateSoundButtons();

    // start title demo in the witcher world
    this.player = this.makePlayer();
    this.loadWorld('witcher', null, true);
    this.player.x = 220; this.player.y = this.world.groundY;

    this.loadAvatar();
    this.loadEnemySprites();
    this.bindInput();
    this.bindUI();
    requestAnimationFrame(ts => this.loop(ts));
  },

  /* one shared idle-sheet avatar; quiet fallback to procedural hero */
  loadAvatar() {
    const cfg = AVATAR_FILES;
    const src = cfg.shared;
    const av = { ready: false, framesR: null, framesL: null, atkR: null, atkL: null, atkScale: 1, scale: 1 };
    SPRITES.loadAvatar(src.right, cfg.columns).then(r => {
      av.framesR = r.frames; av.ready = true;
      av.scale = cfg.targetH / r.frames[0].height;
      if (src.left) {
        SPRITES.loadAvatar(src.left, cfg.columns).then(l => {
          av.framesL = l.frames;
        }).catch(() => {});
      }
    }).catch(() => { /* keep procedural hero */ });
    // attack sheet — optional; without it the swing is drawn procedurally
    if (cfg.attack && cfg.attack.sheet) {
      SPRITES.loadAttack(cfg.attack.sheet, cfg.attack.columns).then(r => {
        av.atkR = r.framesR; av.atkL = r.framesL;
        av.atkScale = cfg.targetH / r.framesR[0].height;
      }).catch(() => { /* procedural slash fallback */ });
    }
    this.avatar = av;
  },

  /* per-world enemy sheets — same slice/key/trim/mirror pipeline as the
     hero and attack sheets. Missing files quietly keep the procedural foe. */
  loadEnemySprites() {
    this.enemyArt = {};
    Object.entries(ENEMY_FILES).forEach(([id, cfg]) => {
      const art = { ready: false, framesR: null, framesL: null, scale: 1, facesR: cfg.facesR, fly: cfg.fly };
      this.enemyArt[id] = art;
      SPRITES.loadSheet(cfg.sheet, cfg.columns).then(r => {
        art.framesR = r.framesR; art.framesL = r.framesL;
        art.scale = cfg.targetH / r.framesR[0].height;
        art.ready = true;
      }).catch(() => { /* procedural enemy stays */ });
    });
  },

  fitStage() {
    const stage = document.getElementById('stage');
    const cs = stage ? getComputedStyle(stage) : null;
    const padX = cs ? (parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)) : 0;
    const padY = cs ? (parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) : 0;
    const vw = window.visualViewport ? window.visualViewport.width : innerWidth;
    const vh = window.visualViewport ? window.visualViewport.height : innerHeight;
    const iw = Math.max(240, vw - padX);
    const ih = Math.max(160, vh - padY);
    // scale to fill as much of the viewport as possible
    // (nearest-neighbor 'pixelated' rendering keeps the art crisp)
    const s = Math.max(0.5, Math.min(iw / VW, ih / VH));
    const cv = this.canvas;
    cv.style.width = (VW * s) + 'px';
    cv.style.height = (VH * s) + 'px';
  },

  setState(s) {
    this.state = s;
    document.body.classList.toggle('state-play', s === 'play');
    if (s !== 'play') this.clearInput();
    this.fitStage();
  },

  clearInput() {
    this.input.left = 0;
    this.input.right = 0;
    this.input.jumpHeld = 0;
    this.jumpBuf = 0;
    document.querySelectorAll('#touch-controls .tbtn.active').forEach(b => b.classList.remove('active'));
  },

  isTouchUI() {
    return document.body.classList.contains('has-touch') || matchMedia('(pointer: coarse)').matches;
  },

  /* ------------------------------------------------------------- worlds */
  makePlayer() {
    return { x: 90, y: 230, w: 10, h: 24, vx: 0, vy: 0, facing: 1, state: 'idle', landT: 0, safeX: 90, safeY: 230 };
  },

  loadWorld(id, arrivalFrom = null, silent = false) {
    this.world = WORLDS[id];
    if (!this.world.LAYERS) this.world.LAYERS = this.world.buildLayers();
    if (!this.sky) this.sky = {};
    if (!this.sky[id]) {
      const sc = document.createElement('canvas'); sc.width = VW; sc.height = VH;
      const c = sc.getContext('2d');
      const g = c.createLinearGradient(0, 0, 0, VH);
      this.world.sky.forEach((s, i) => g.addColorStop(i / Math.max(1, this.world.sky.length - 1), s));
      c.fillStyle = g; c.fillRect(0, 0, VW, VH);
      stars(c, 70, VW, 120, id === 'cyber' ? 61 : 87);
      this.sky[id] = sc;
    }
    this.particles = this.makeParticles();
    AUDIO.setWorld(id);
    this.onGround = false; this.focus = null;
    this.attackT = 0; this.playerHurtT = 0;
    this.spawnEnemies();
    if (arrivalFrom) {
      const portal = this.world.portals.find(p => p.target === arrivalFrom);
      const px0 = portal ? portal.x : this.world.spawn.x;
      this.player.x = px0 - 34; this.player.y = this.world.groundY;
      this.player.safeX = this.player.x; this.player.safeY = this.player.y;
      this.player.vy = 0; this.player.vx = 0;
    } else if (!silent) {
      this.player.x = this.world.spawn.x; this.player.y = this.world.spawn.y;
      this.player.safeX = this.player.x; this.player.safeY = this.player.y;
      this.player.vy = 0; this.player.vx = 0;
    }
    this.camX = clamp(this.player.x - VW / 2, 0, this.world.width - VW);
  },

  makeParticles() {
    const fx = this.world.fx, arr = [];
    for (let i = 0; i < fx.count; i++) {
      const p = { x: Math.random() * VW, y: Math.random() * VH, seed: Math.random() * 1000 };
      if (fx.kind === 'snow') { p.vy = 20 + Math.random() * 34; p.vx = (Math.random() - 0.4) * 16; p.s = Math.random() < 0.78 ? 1 : 2; }
      else if (fx.kind === 'rain') { p.vy = 360 + Math.random() * 110; p.vx = -46; p.len = 4 + Math.random() * 4; }
      else { /* embers */ p.vy = -(14 + Math.random() * 30); p.vx = 0; p.s = Math.random() < 0.6 ? 1 : 2; }
      p.col = fx.colors[i % fx.colors.length];
      arr.push(p);
    }
    return arr;
  },

  /* ================================================================ combat
     The hero swings a sword; enemies lose HP and die. Enemy contact hits
     are cosmetic only — Geralt is unkillable (it's a portfolio, after all). */

  spawnEnemies() {
    this.enemies = [];
    const cfg = this.world.enemies || [];
    const grounds = this.world.platforms.filter(pl => pl.kind === 'ground');
    cfg.forEach((c, i) => {
      const seg = grounds[c.seg % grounds.length];
      if (!seg) return;
      const x = seg.x + seg.w * clamp(c.t ?? 0.5, 0.06, 0.94);
      this.enemies.push({
        kind: this.world.id,
        homeX: x, range: c.range || 70,
        x, y: seg.y, w: 12, h: 16, dir: i % 2 ? -1 : 1, vx: 0,
        hp: c.hp || 3, maxHp: c.hp || 3,
        state: 'patrol', hurtT: 0, deathT: 0, respawnT: 0, touchCd: 0,
      });
    });
  },

  groundYAt(x) {
    const s = this.world.platforms.find(g => g.kind === 'ground' && x >= g.x && x <= g.x + g.w);
    return s ? s.y : null;
  },

  doAttack() {
    if (this.state !== 'play' || this.attackT > 0) return;
    this.attackT = ATTACK_DUR;
    this.attackDir = this.player.facing;
    this.attackHit = new Set();          // each enemy can be hit once per swing
    AUDIO.sfx('swing');
  },

  puffAt(x, y, col) {
    for (let i = 0; i < 9; i++) this.bursts.push({
      x: x + (Math.random() - .5) * 12, y: y + (Math.random() - .5) * 6,
      vx: (Math.random() - .5) * 110, vy: -Math.random() * 70,
      life: 0.42, col,
    });
  },

  /* sword hit resolution — called inside step() during the active window */
  resolveAttackHits() {
    const P = this.player;
    const prog = 1 - this.attackT / ATTACK_DUR;          // 0 → 1 through the swing
    const reach = MAX_ATK_RANGE * (0.7 + 0.5 * prog);    // extends as the blade arcs
    const x1 = this.attackDir > 0 ? P.x + 2 : P.x - reach;
    const x2 = this.attackDir > 0 ? P.x + reach : P.x - 2;
    this.enemies.forEach(e => {
      if (e.state !== 'patrol' || this.attackHit.has(e)) return;
      if (e.x > x1 && e.x < x2 && Math.abs((e.y - e.h / 2) - (P.y - P.h / 2)) < 24) {
        this.attackHit.add(e);
        e.hp -= ATTACK_DMG;
        e.hurtT = 0.28;
        e.vx = this.attackDir * 170;                     // knockback
        e.dir = this.attackDir;
        AUDIO.sfx('hit');
        this.puffAt(e.x, e.y - e.h * 0.6, '#ffe9a8');
        if (e.hp <= 0) {
          e.state = 'dying'; e.deathT = 0.55;
          AUDIO.sfx('enemydie');
          this.puffAt(e.x, e.y - e.h * 0.5, '#ff8a6a');
          this.toast('⚔ Enemy down — ' + (ENEMY_STYLE[e.kind] ? ENEMY_STYLE[e.kind].name : 'foe') + ' slain');
        }
      }
    });
  },

  updateEnemies(dt) {
    const P = this.player;
    this.enemies.forEach(e => {
      if (e.hurtT > 0) e.hurtT -= dt;
      if (e.touchCd > 0) e.touchCd -= dt;

      if (e.state === 'dying') {
        e.deathT -= dt;
        if (e.deathT <= 0) { e.state = 'dead'; e.respawnT = 7; }
        return;
      }
      if (e.state === 'dead') {
        e.respawnT -= dt;
        if (e.respawnT <= 0) {
          e.state = 'patrol'; e.hp = e.maxHp;
          e.x = e.homeX; e.y = this.groundYAt(e.homeX) ?? e.y;
          e.vx = 0;
          this.puffAt(e.x, e.y - 8, '#9aa4b2');
        }
        return;
      }

      // knockback glide + decay
      e.x += e.vx * dt;
      e.vx -= e.vx * Math.min(1, dt * 7);

      // chase the hero when close, patrol home ground otherwise
      const dx = P.x - e.x;
      if (Math.abs(dx) < 96 && Math.abs(P.y - e.y) < 46) {
        e.chasing = true;
        e.dir = dx > 0 ? 1 : -1;
        e.x += e.dir * 34 * dt;
      } else {
        e.chasing = false;
        e.x += e.dir * 22 * dt;
        if (e.x > e.homeX + e.range) { e.x = e.homeX + e.range; e.dir = -1; }
        if (e.x < e.homeX - e.range) { e.x = e.homeX - e.range; e.dir = 1; }
      }
      // never walk off a ledge
      const gy = this.groundYAt(e.x + e.dir * 12);
      if (gy === null) e.dir *= -1;
      else e.y = gy;

      // enemy touching the hero: cosmetic shove + flash, zero damage
      if (Math.abs(e.x - P.x) < (e.w + P.w) / 2 - 1 &&
          Math.abs((e.y - e.h / 2) - (P.y - P.h / 2)) < (e.h + P.h) / 2 - 1) {
        if (e.touchCd <= 0) {
          e.touchCd = 1.0;
          this.playerHurtT = 0.35;
          P.vx = (P.x < e.x ? -1 : 1) * 150;
          AUDIO.sfx('hurt');
          this.puffAt(P.x, P.y - 12, '#ff6a5a');
        }
      }
    });
  },

  /* -------------------------------------------------------------- input */
  bindInput() {
    const k = e => e.key.toLowerCase();
    addEventListener('keydown', e => {
      if (this.state === 'panel' || this.state === 'index' || this.state === 'help' || this.state === 'map') {
        if (e.key === 'Escape') { this.resumeFromOverlay(); e.preventDefault(); }
        return;
      }
      const key = k(e);
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) e.preventDefault();
      AUDIO.wake();
      switch (key) {
        case 'a': case 'arrowleft':  this.input.left = 1; break;
        case 'd': case 'arrowright': this.input.right = 1; break;
        case 'w': case 'arrowup': case ' ':
          if (!e.repeat) this.jumpBuf = 0.13;
          this.input.jumpHeld = 1; break;
        case 'e': case 'enter':
          if (!e.repeat) this.doInteract(); break;
        case 'j': case 'x':
          if (!e.repeat) this.doAttack(); break;
        case 'm': if (this.state === 'play') this.showMap(); break;
        case 'p': if (this.state === 'play') this.showPanel(null, 'index'); break;
        case 'h': if (this.state === 'play') this.showHelp(); break;
        case 'f': this.toggleSound(); break;
      }
    });
    addEventListener('keyup', e => {
      const key = k(e);
      switch (key) {
        case 'a': case 'arrowleft':  this.input.left = 0; break;
        case 'd': case 'arrowright': this.input.right = 0; break;
        case 'w': case 'arrowup': case ' ': this.input.jumpHeld = 0; break;
      }
    });
    // clear held keys/touches if tab loses focus
    addEventListener('blur', () => this.clearInput());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.clearInput(); });

    // mark touch UI if user touches screen (helps hybrid/WebView devices)
    addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') document.body.classList.add('has-touch');
    }, { passive: true });

    // slide-friendly left/right D-pad with multi-touch pointer capture
    const tcLeft = document.getElementById('tc-left');
    const btnL = document.getElementById('btn-left');
    const btnR = document.getElementById('btn-right');
    if (tcLeft && btnL && btnR) {
      const movePointers = new Map();
      const syncMove = () => {
        let dir = 0;
        for (const d of movePointers.values()) dir = d;
        this.input.left = dir === -1 ? 1 : 0;
        this.input.right = dir === 1 ? 1 : 0;
        btnL.classList.toggle('active', dir === -1);
        btnR.classList.toggle('active', dir === 1);
      };
      const dirForX = x => {
        const rl = btnL.getBoundingClientRect();
        const rr = btnR.getBoundingClientRect();
        const mid = (rl.right + rr.left) / 2;
        return x < mid ? -1 : 1;
      };
      tcLeft.addEventListener('pointerdown', e => {
        e.preventDefault(); AUDIO.wake();
        tcLeft.setPointerCapture?.(e.pointerId);
        movePointers.set(e.pointerId, dirForX(e.clientX));
        syncMove();
      });
      tcLeft.addEventListener('pointermove', e => {
        if (!movePointers.has(e.pointerId)) return;
        e.preventDefault();
        const d = dirForX(e.clientX);
        if (movePointers.get(e.pointerId) !== d) {
          movePointers.set(e.pointerId, d);
          syncMove();
        }
      });
      const endMove = e => {
        if (!movePointers.has(e.pointerId)) return;
        movePointers.delete(e.pointerId);
        syncMove();
      };
      tcLeft.addEventListener('pointerup', endMove);
      tcLeft.addEventListener('pointercancel', endMove);
    }

    // jump button with pointer capture so thumb drift doesn't cut jump short
    const btnJump = document.getElementById('btn-jump');
    if (btnJump) {
      const jumpPointers = new Set();
      btnJump.addEventListener('pointerdown', e => {
        e.preventDefault(); AUDIO.wake();
        btnJump.setPointerCapture?.(e.pointerId);
        jumpPointers.add(e.pointerId);
        if (jumpPointers.size === 1) {
          this.jumpBuf = 0.13;
          this.input.jumpHeld = 1;
          btnJump.classList.add('active');
        }
      });
      const endJump = e => {
        if (!jumpPointers.has(e.pointerId)) return;
        jumpPointers.delete(e.pointerId);
        if (jumpPointers.size === 0) {
          this.input.jumpHeld = 0;
          btnJump.classList.remove('active');
        }
      };
      btnJump.addEventListener('pointerup', endJump);
      btnJump.addEventListener('pointercancel', endJump);
    }

    const bindTap = (id, fn) => {
      const el = document.getElementById(id); if (!el) return;
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); AUDIO.wake();
        el.classList.add('active');
        fn();
      });
      const off = () => el.classList.remove('active');
      el.addEventListener('pointerup', off);
      el.addEventListener('pointercancel', off);
      el.addEventListener('pointerleave', off);
    };
    bindTap('btn-use', () => this.doInteract());
    bindTap('btn-atk', () => this.doAttack());

    // tap/click on canvas: interact if tapping directly on focused prop/prompt, otherwise attack
    document.getElementById('game').addEventListener('pointerdown', e => {
      if (this.state !== 'play') return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault(); AUDIO.wake();
      if (this.focus) {
        const rect = this.canvas.getBoundingClientRect();
        const cx = (e.clientX - rect.left) * (VW / rect.width);
        const cy = (e.clientY - rect.top) * (VH / rect.height);
        const cam = Math.round(this.camX);
        const px = this.focus.gx - cam;
        const promptX = clamp(px, 88, VW - 88);
        const py = this.focus.gy;
        if ((Math.abs(cx - px) < 34 || Math.abs(cx - promptX) < 56) && Math.abs(cy - py) < 52) {
          this.doInteract();
          return;
        }
      }
      this.doAttack();
    });
  },

  bindUI() {
    document.getElementById('btn-enter')?.addEventListener('click', () => this.showMap());
    document.getElementById('btn-portfolio')?.addEventListener('click', () => this.showPanel(null, 'index'));
    document.getElementById('btn-help')?.addEventListener('click', () => this.showHelp());
    document.getElementById('btn-help2')?.addEventListener('click', () => this.showHelp());
    document.getElementById('btn-sound-title')?.addEventListener('click', () => this.toggleSound());
    document.getElementById('btn-sound-hud')?.addEventListener('click', () => this.toggleSound());
    document.getElementById('btn-map-hud')?.addEventListener('click', () => this.state === 'play' && this.showMap());
    document.getElementById('btn-index-hud')?.addEventListener('click', () => this.showPanel(null, 'index'));
    // panel close & backdrop tap to dismiss
    document.querySelectorAll('.panel-close').forEach(b => b.addEventListener('click', () => this.resumeFromOverlay()));
    ['panel-overlay', 'map-screen', 'help-overlay'].forEach(id => {
      const ov = document.getElementById(id);
      ov?.addEventListener('click', e => { if (e.target === ov) this.resumeFromOverlay(); });
    });

    // index tag rail: sync scroll so the clicked section lands BELOW the
    // sticky, solid tags bar — never hidden underneath it
    document.getElementById('panel-overlay').addEventListener('click', e => {
      const a = e.target.closest('.sec-nav a');
      if (!a) return;
      e.preventDefault();
      const pb = document.querySelector('.panel-body');
      const target = pb.querySelector(a.getAttribute('href'));
      const nav = pb.querySelector('.sec-nav');
      if (!target) return;
      // when pinned, the rail's bottom edge sits one full rail-height below
      // the panel's top (measured live) — aim 8px below it, wherever the
      // rail height lands (it wraps to multiple rows on narrow panels)
      const navH = nav.getBoundingClientRect().height;
      const delta = target.getBoundingClientRect().top - pb.getBoundingClientRect().top;
      const targetTop = pb.scrollTop + delta - navH - 8;
      pb.scrollTo({ top: targetTop, behavior: 'smooth' });
      // some environments stall smooth scrolling — snap into place if stuck
      const snap = () => { if (Math.abs(pb.scrollTop - targetTop) > 6) pb.scrollTo({ top: targetTop, behavior: 'auto' }); };
      setTimeout(snap, 280);
      setTimeout(() => { snap(); document.removeEventListener('scrollend', snap); }, 620);
    });
  },

  toggleSound() {
    AUDIO.wake();
    this.soundOn = AUDIO.toggle();
    this.updateSoundButtons();
  },
  updateSoundButtons() {
    const icon = this.soundOn ? '🔊' : '🔇';
    const word = this.soundOn ? 'SOUND ON' : 'SOUND OFF';
    const titleBtn = document.getElementById('btn-sound-title');
    if (titleBtn) titleBtn.textContent = `${icon} ${word}`;
    const hudBtn = document.getElementById('btn-sound-hud');
    if (hudBtn) hudBtn.innerHTML = `${icon}<span class="hud-sound-txt"> ${word}</span>`;
  },
  updateLogbook() {
    const el = document.getElementById('log-count');
    if (el) el.textContent = `LOG ${this.visited.size}/12`;
  },

  /* -------------------------------------------------------- interaction */
  interactables() {
    const world = this.world, out = [];
    world.props.forEach(p => { if (p.node && p.key !== 'portal') out.push({ type: 'node', x: p.x, gx: p.x, gy: world.groundY - 30, label: p.label || SECTIONS[p.node].title.toUpperCase(), ref: p }); });
    world.portals.forEach(p => {
      const dest = WORLDS[p.target];
      out.push({ type: 'portal', x: p.x, gx: p.x, gy: world.groundY - 46, label: `ENTER PORTAL → ${dest.name}`, ref: p });
    });
    return out;
  },

  focusUpdate() {
    let best = null, bd = 34;
    this.interactables().forEach(it => {
      const d = Math.abs(this.player.x - it.x);
      if (d < bd) { bd = d; best = it; }
    });
    this.focus = best;
    const useBtn = document.getElementById('btn-use');
    if (useBtn) useBtn.classList.toggle('ready', !!(best && this.state === 'play'));
  },

  doInteract() {
    if (this.state !== 'play') return;
    this.focusUpdate();
    const f = this.focus;
    if (!f) { AUDIO.sfx('ui'); return; }
    this.player.facing = f.x > this.player.x ? 1 : -1;
    this.interactT = 0.45;
    AUDIO.sfx('interact');
    setTimeout(() => {
      if (this.state !== 'play') return;
      if (f.type === 'node') this.showPanel(f.ref.node);
      else this.travel(f.ref.target);
    }, 170);
  },

  /* ------------------------------------------------------------ discovery */
  discover(nodeKey) {
    if (this.visited.has(nodeKey)) return;
    this.visited.add(nodeKey);
    localStorage.setItem('wp_visited', JSON.stringify([...this.visited]));
    this.updateLogbook();
    AUDIO.sfx('discover');
    this.toast(`✦ Section discovered — ${SECTIONS[nodeKey].title.replace(/·.*/, '').trim()}`);
    // sparkle burst on player
    for (let i = 0; i < 14; i++) this.bursts.push({
      x: this.player.x + (Math.random() - .5) * 12, y: this.player.y - 14,
      vx: (Math.random() - .5) * 120, vy: -Math.random() * 140 - 30,
      life: 0.7, col: '#ffd96a',
    });
  },
  bursts: [],

  /* --------------------------------------------------------- transitions */
  travel(targetId) {
    AUDIO.sfx('portal');
    this.setState('transition');
    const ov = document.getElementById('transition');
    const dest = WORLDS[targetId];
    ov.querySelector('.trans-name').textContent = dest.name;
    ov.querySelector('.trans-sub').textContent = dest.subtitle;
    ov.classList.add('visible');
    setTimeout(() => {
      this.loadWorld(targetId, this.world.id);
      setTimeout(() => {
        ov.classList.remove('visible');
        this.showWorldBanner();
        setTimeout(() => { this.setState('play'); }, 250);
      }, 260);
    }, 620);
  },

  showWorldBanner() {
    const b = document.getElementById('world-banner');
    b.querySelector('.wb-name').textContent = this.world.name;
    b.querySelector('.wb-sub').textContent = this.world.subtitle;
    b.classList.remove('visible'); void b.offsetWidth;
    b.classList.add('visible');
    setTimeout(() => b.classList.remove('visible'), 2400);
  },

  toast(text) {
    const holder = document.getElementById('toasts');
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = text;
    holder.appendChild(el);
    setTimeout(() => el.classList.add('gone'), 2100);
    setTimeout(() => el.remove(), 2600);
  },

  /* ==================================================== UI: over screens */
  showMap() {
    if (this.state !== 'play' && this.state !== 'title') return;
    AUDIO.sfx('switch');
    if (this.state === 'play') this.setState('map');
    const ms = document.getElementById('map-screen');
    ms.classList.add('visible');
    const holder = ms.querySelector('#map-cards');
    if (!holder.dataset.built) {
      holder.dataset.built = '1';
      Object.values(WORLDS).forEach(w => {
        const card = document.createElement('button');
        card.className = 'world-card w-' + w.id;
        const cv = document.createElement('canvas'); cv.width = 160; cv.height = 90;
        card.appendChild(cv);
        card.insertAdjacentHTML('beforeend',
          `<div class="wc-meta"><span class="wc-name">${w.name}</span><span class="wc-sub">${w.subtitle}</span>
           <span class="wc-go">→ TRAVEL HERE</span></div>`);
        card.addEventListener('click', () => {
          AUDIO.sfx('switch');
          ms.classList.remove('visible');
          document.getElementById('title-screen').classList.add('hidden');
          setTimeout(() => {
            this.loadWorld(w.id, null, false);
            this.player = this.player || this.makePlayer();
            this.player.x = w.spawn.x; this.player.y = w.spawn.y;
            this.setState('play');
            this.showWorldBanner();
            if (!this.hintSeen) {
              const hint = this.isTouchUI()
                ? 'Objects pulse gold when they hold a portfolio section — tap E nearby.'
                : 'Objects pulse gold when they hold a portfolio section — press E nearby.';
              setTimeout(() => this.toast(hint), 2600);
              this.hintSeen = true;
            }
          }, 290);
        });
        holder.appendChild(card);
      });
    }
    // draw thumbs
    [...holder.children].forEach(card => {
      const w = card.querySelector('canvas'), id = card.className.match(/w-(\w+)/)[1];
      const c = w.getContext('2d');
      c.imageSmoothingEnabled = false;
      const s = 160 / VW; c.save(); c.scale(s, s);
      SPRITES.drawThumb(c, VW, VH, WORLDS[id], this.t);
      c.restore();
    });
  },

  resumeFromOverlay() {
    AUDIO.sfx('ui');
    ['panel-overlay', 'map-screen', 'help-overlay'].forEach(id => document.getElementById(id)?.classList.remove('visible'));
    if (this.state === 'help') this.setState(this.helpPrev || 'play');
    else if (this.state === 'map') this.setState('play');
    else if (this.state === 'panel') this.setState(this.panelPrev || 'play');
  },

  showHelp() {
    this.helpPrev = this.state === 'help' ? this.helpPrev : this.state;
    const ov = document.getElementById('help-overlay');
    ov.classList.add('visible');
    ov.querySelector('.help-close').onclick = () => { ov.classList.remove('visible'); this.setState(this.helpPrev || 'play'); };
    this.setState('help');
  },

  /* ------------------------------------------------------------ panels */
  showPanel(nodeKey, mode) {
    this.panelPrev = this.state === 'panel' ? this.panelPrev : this.state;
    this.setState('panel');
    AUDIO.sfx('interact');
    const ov = document.getElementById('panel-overlay');
    ov.classList.add('visible');
    // the classic index gets a slightly roomier panel
    ov.querySelector('.panel').classList.toggle('index-panel', mode === 'index');
    const title = ov.querySelector('.panel-title'), body = ov.querySelector('.panel-body');
    if (mode === 'index') {
      title.textContent = 'PORTFOLIO INDEX';
      body.innerHTML = PANELS.index();
    } else {
      const meta = SECTIONS[nodeKey];
      title.textContent = meta.title.toUpperCase();
      body.innerHTML = PANELS[nodeKey] ? PANELS[nodeKey]() : '<p>Coming soon.</p>';
      this.discover(nodeKey);
    }
    ov.querySelector('.panel-world').textContent = nodeKey ? WORLDS[SECTIONS[nodeKey].world]?.name : 'ALL REALMS';
    body.scrollTop = 0;
  },

  /* ================================================== physics & stepping */
  step(dt) {
    const P = this.player;
    this.jumpBuf -= dt; this.coyote -= dt; this.interactT -= dt;
    if (P.landT > 0) P.landT -= dt;
    if (this.playerHurtT > 0) this.playerHurtT -= dt;

    // sword swing: resolve hits in the active window, then tick down
    if (this.attackT > 0) {
      this.resolveAttackHits();
      this.attackT -= dt;
    }

    const dir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    if (dir) P.facing = dir;
    const grounded = this.onGround;
    const accel = grounded ? 16 : 7;
    P.vx += (dir * RUN_SPD - P.vx) * Math.min(1, dt * accel);
    if (!dir && Math.abs(P.vx) < 3) P.vx = 0;

    // jump
    if (this.jumpBuf > 0 && (grounded || this.coyote > 0)) {
      P.vy = -JUMP_V; this.onGround = false; this.jumpBuf = 0; this.coyote = 0;
      AUDIO.sfx('jump');
      for (let i = 0; i < 5; i++) this.bursts.push({ x: P.x + (Math.random() - .5) * 8, y: P.y - 1, vx: (Math.random() - .5) * 60, vy: Math.random() * 40, life: 0.3, col: '#ffffff88' });
    }
    if (!this.input.jumpHeld && P.vy < -250) P.vy = -250;   // variable jump height
    P.vy = Math.min(MAX_FALL, P.vy + GRAV * dt);

    // horizontal move + solid collision
    let nx = P.x + P.vx * dt;
    const solids = this.world.platforms.filter(pl => pl.kind === 'ground');
    for (const s of solids) {
      if (nx - P.w / 2 < s.x + s.w && nx + P.w / 2 > s.x && P.y > s.y + 4) {
        nx = P.vx > 0 ? s.x - P.w / 2 : s.x + s.w + P.w / 2;
        P.vx = 0;
      }
    }
    P.x = nx;

    // vertical move + one-way platforms
    const prevY = P.y;
    let ny = P.y + P.vy * dt;
    this.onGround = false;
    for (const pl of this.world.platforms) {
      const overlapX = nx + P.w / 2 > pl.x && nx - P.w / 2 < pl.x + pl.w;
      if (!overlapX) continue;
      if (P.vy >= 0 && prevY <= pl.y + 2 && ny >= pl.y) {
        ny = pl.y; P.vy = 0;
        this.onGround = true;
        if (this.fellFar) { AUDIO.sfx('land'); P.landT = 0.16; this.puff(); this.fellFar = false; }
        break;
      }
    }
    P.y = ny;

    if (this.onGround) {
      this.coyote = 0.10;
      if (P.vy === 0) {
        // remember safe spot on solid ground only
        const onSolid = solids.some(s => nx > s.x - 2 && nx < s.x + s.w + 2 && Math.abs(P.y - s.y) < 4);
        if (onSolid) { P.safeX = P.x; P.safeY = P.y; }
      }
      if (Math.abs(P.vx) > 12 && (this.t * 6 | 0) !== this.lastStep) { AUDIO.sfx('step'); this.lastStep = (this.t * 6) | 0; }
      if (Math.abs(P.vx) > 118) P.state = 'run';
      else if (Math.abs(P.vx) > 12) P.state = 'walk';
      else P.state = 'idle';
    } else {
      P.state = P.vy < -30 ? 'jump' : 'fall';
      if (P.vy > 200) this.fellFar = true;
    }
    if (P.landT > 0) P.state = 'land';

    // fell out of world → respawn
    if (P.y > VH + 60) {
      P.x = P.safeX; P.y = P.safeY - 2; P.vy = 0; P.vx = 0;
      AUDIO.sfx('respawn'); this.puff();
    }

    // camera
    this.camTargetX = clamp(P.x - VW / 2 + P.facing * 18, 0, this.world.width - VW);
    this.camX += (this.camTargetX - this.camX) * Math.min(1, dt * 5);

    this.focusUpdate();
    this.updateEnemies(dt);
    this.wasGround = this.onGround;
  },

  puff() {
    for (let i = 0; i < 8; i++) this.bursts.push({
      x: this.player.x + (Math.random() - .5) * 10, y: this.player.y - 2,
      vx: (Math.random() - .5) * 90, vy: -Math.random() * 50,
      life: 0.35, col: this.world.id === 'cyber' ? '#67f4ff99' : '#ffffffaa',
    });
  },

  /* ------------------------------------------------------------- render */
  loop(ts) {
    const dt = Math.min(0.05, (ts - this.last) / 1000 || 0.016);
    this.last = ts; this.t += dt; this.frame++;
    const playing = this.state === 'play';
    if (playing || this.state === 'title') {
      this.acc += dt;
      let guard = 0;
      while (this.acc > 1 / 60 && guard++ < 4) {
        if (playing) this.step(1 / 60);
        this.acc -= 1 / 60;
      }
    }
    this.updateParticles(dt, playing);
    // gentle demo pan on the title screen — stay near the opening area
    if (this.state === 'title') {
      this.camX = (Math.sin(this.t * 0.06) * 0.5 + 0.5) * 520;
    }
    if (this.state !== 'transition' || this.frame % 2) this.render();
    requestAnimationFrame(t2 => this.loop(t2));
  },

  updateParticles(dt, playing) {
    const fx = this.world.fx;
    this.particles.forEach(p => {
      if (fx.kind === 'snow') {
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(this.t * 1.4 + p.seed) * 9) * dt;
        if (p.y > VH + 2) { p.y = -3; p.x = Math.random() * VW; }
      } else if (fx.kind === 'rain') {
        p.y += p.vy * dt; p.x += p.vx * dt;
        if (p.y > VH + 4) { p.y = -12 - Math.random() * 30; p.x = Math.random() * (VW + 90); }
        if (p.x < -10) p.x += VW + 80;
      } else { // embers
        p.y += p.vy * dt; p.x += Math.sin(this.t * 0.9 + p.seed) * 10 * dt;
        if (p.y < -4) { p.y = VH + 3; p.x = Math.random() * VW; }
      }
    });
    this.bursts = this.bursts.filter(b => (b.life -= dt) > 0);
    this.bursts.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 300 * dt; });
  },

  render() {
    const c = this.ctx, world = this.world;
    if (!world) return;
    // sky
    c.drawImage(this.sky[world.id], 0, 0);
    // parallax layers
    world.LAYERS.forEach(L => {
      const off = -((this.camX * L.f) % VW + VW) % VW - VW;
      c.drawImage(L.canvas, off, 0);
      c.drawImage(L.canvas, off + VW, 0);
      c.drawImage(L.canvas, off + VW * 2, 0);
    });
    if (world.live) world.live(c, VW, VH, this.t);

    const cam = Math.round(this.camX);
    c.save();
    c.translate(-cam, 0);

    // platforms
    world.platforms.forEach(pl => {
      if (pl.kind === 'ground') SPRITES.drawGround(c, pl.x, pl.y, pl.w, pl.h, world);
      else SPRITES.drawPlatform(c, pl.x, pl.y, pl.w, pl.h, pl.kind, world.pal);
    });

    // props & npcs (portals are drawn from world.portals)
    const labelJobs = [];
    world.props.forEach(pr => {
      if (pr.key === 'portal') return; // portals are drawn from world.portals
      const seg = world.platforms.find(s => s.kind === 'ground' && pr.x >= s.x && pr.x <= s.x + s.w);
      const y = seg ? seg.y : world.groundY;
      if (pr.key === 'npc') SPRITES.drawNPC(c, pr.x, y, this.t, pr.pal);
      else SPRITES.drawProp(c, pr.key, pr.x, y, this.t, world);
      if (pr.node) {
        // floating marker gem
        const fy = y - 44 + Math.sin(this.t * 2.4 + pr.x) * 2.5;
        SPRITES.glow(c, pr.x, fy, 8, '#ffd96a', this.t);
        SPRITES.px(c, pr.x - 2, fy - 2, 4, 4, '#ffd96a');
        SPRITES.px(c, pr.x - 1, fy - 1, 2, 2, '#fff2c8');
        // visited check
        if (this.visited.has(pr.node)) {
          SPRITES.px(c, pr.x + 5, fy - 6, 1, 1, '#7fe07f');
          SPRITES.px(c, pr.x + 6, fy - 5, 1, 1, '#7fe07f');
          SPRITES.px(c, pr.x + 6, fy - 4, 1, 1, '#7fe07f');
        }
        labelJobs.push([pr.x, y - 8, pr.label, '#e8ecf2']);
      }
    });

    // portals
    world.portals.forEach(pt => {
      SPRITES.drawPortal(c, pt.x, world.groundY, this.t, SPRITES.PORTAL_DEST[pt.target].color);
      labelJobs.push([pt.x, world.groundY - 56, SPRITES.PORTAL_DEST[pt.target].label, SPRITES.PORTAL_DEST[pt.target].color]);
    });

    // player (skip on title demo? no—hero standing is charming)
    this.drawPlayer(c);

    // enemies & HP bars
    this.drawEnemies(c);

    // bursts
    this.bursts.forEach(b => {
      c.globalAlpha = clamp(b.life * 2, 0, 1);
      SPRITES.px(c, b.x - 1, b.y - 1, 2, 2, b.col);
      c.globalAlpha = 1;
    });

    // near labels, always drawn ABOVE the hero so text stays readable
    labelJobs.forEach(([lx, ly, text, col]) => {
      if (Math.abs(this.player.x - lx) < 110) this.label(c, lx, ly, text, col);
    });

    c.restore();

    // vignette & world tint & particles (screen space)
    const tints = { witcher: 'rgba(255,170,80,0.08)', elden: 'rgba(224,179,74,0.07)', cyber: 'rgba(255,63,240,0.05)' };
    c.fillStyle = tints[world.id]; c.fillRect(0, 0, VW, VH);

    // drifting mist (fantasy worlds)
    if (world.fx.kind !== 'rain') {
      const mistCol = world.id === 'elden' || world.id === 'witcher' ? 'rgba(240,205,140,0.06)' : 'rgba(150,180,230,0.06)';
      for (let i = 0; i < 3; i++) {
        const my = 150 + i * 36;
        let mx = ((this.t * (7 + i * 4) - this.camX * 0.35 * (i + 1)) % (VW + 260));
        mx = ((mx % (VW + 260)) + (VW + 260)) % (VW + 260) - 130;
        c.fillStyle = mistCol;
        c.fillRect(mx, my, 170 + i * 30, 22);
        c.fillRect(mx + 200, my + 10, 120 + i * 20, 16);
      }
    }

    // vignette over everything
    SPRITES.vignette(c, VW, VH);

    // cosmetic damage flash when enemies connect (purely visual)
    if (this.playerHurtT > 0) {
      c.fillStyle = 'rgba(255,60,40,' + (this.playerHurtT * 0.45).toFixed(3) + ')';
      c.fillRect(0, 0, VW, 4); c.fillRect(0, VH - 4, VW, 4);
      c.fillRect(0, 0, 4, VH); c.fillRect(VW - 4, 0, 4, VH);
    }

    this.particles.forEach(p => {
      c.fillStyle = p.col;
      if (this.world.fx.kind === 'rain') { c.fillRect(p.x, p.y, 1, p.len); }
      else SPRITES.px(c, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, p.col);
    });

    // interaction prompt — explicit "reveal" sentence for first-time viewers.
    // focus positions are WORLD coords; the canvas was restored to screen
    // space, so they must be offset by the camera to land on the prop.
    if (this.focus && (this.state === 'play')) {
      const cam = Math.round(this.camX);
      const fx = clamp(this.focus.gx - cam, 88, VW - 88);   // keep plate fully on-screen
      const fy = this.focus.gy + Math.sin(this.t * 4) * 2;
      const coarse = this.isTouchUI();
      const verb = coarse ? 'TAP' : 'PRESS';
      const action = this.focus.type === 'portal' ? 'ENTER' : 'REVEAL';
      this.prompt(c, fx, fy - 12, `${verb} E TO ${action}`);
    }

    // persistent controls strip (DOM, top center; shown during play/title)
    this.updateControlsStrip();
  },

  /* persistent controls strip lives in the DOM now (crisp at any scale);
     here we only show/hide it with the game state */
  updateControlsStrip() {
    const el = document.getElementById('controls-strip');
    if (el) el.classList.toggle('visible', this.state === 'play' || this.state === 'title');
  },

  label(c, x, y, text, col) {
    c.font = '8px "Press Start 2P", "Courier New", monospace';
    c.textAlign = 'center';
    const w = c.measureText(text).width;
    c.globalAlpha = 1;
    c.fillStyle = '#0a0a14e8';
    c.fillRect(x - w / 2 - 6, y - 11, w + 12, 16);
    c.fillStyle = '#ffffff';                       // bright text
    c.fillText(text, x, y + 2);
    // colored underline keeps the flavor color readable too
    c.fillStyle = col; c.fillRect(x - w / 2 - 2, y + 6, w + 4, 1);
    c.globalAlpha = 1;
    c.textAlign = 'left';
  },

  prompt(c, x, y, text) {
    c.font = '8px "Press Start 2P", "Courier New", monospace';
    c.textAlign = 'center';
    const w = c.measureText(text).width + 16;
    c.fillStyle = '#0d0d1cf5'; c.fillRect(x - w / 2, y - 16, w, 22);
    c.strokeStyle = '#ffd96a'; c.lineWidth = 1; c.strokeRect(x - w / 2 + 1.5, y - 14.5, w - 3, 19);
    c.fillStyle = '#ffffff';
    c.fillText(text, x, y + 4);
    c.textAlign = 'left';
  },

  drawPlayer(c) {
    const P = this.player;
    // soft shadow
    c.fillStyle = '#00000045';
    c.beginPath(); c.ellipse(P.x, P.y + 2, 7, 2.4, 0, 0, 7); c.fill();
    const av = this.avatar;
    if (av && av.ready) {
      // sword swing — the attack sheet replaces the idle art entirely
      if (this.attackT > 0 && av.atkR) { this.drawAttackFrames(c, av, P); return; }
      // afterimage while falling fast — sells speed without extra frames
      if (P.state === 'fall' && P.vy > 320 && Math.floor(this.t * 30) % 2 === 0) {
        SPRITES.drawAvatar(c, av, P.x - P.vx * 0.04, P.y - P.vy * 0.02, 'fall', this.t, P.facing, P.vx, P.vy, true);
      }
      SPRITES.drawAvatar(c, av, P.x, P.y, P.state, this.t, P.facing, P.vx, P.vy, false);
      // without the attack sheet, add a procedural crescent slash on top
      if (this.attackT > 0) this.drawProceduralSlash(c);
      return;
    }
    SPRITES.drawPerson(c, P.x, P.y, P.state, this.t, P.facing, this.world.heroPal);
    if (this.attackT > 0) this.drawProceduralSlash(c);
  },

  /* your 6-frame attack sheet, right-facing (left frames are mirrored) */
  drawAttackFrames(c, av, P) {
    const prog = 1 - this.attackT / ATTACK_DUR;
    const idx = Math.min(av.atkR.length - 1, Math.floor(prog * av.atkR.length));
    const f = (this.attackDir > 0 ? av.atkR : av.atkL)[idx];
    const s = av.atkScale;
    // small lunge: pushes out during the wind-up, settles back on recovery
    const lunge = prog < 0.35 ? (prog / 0.35) * 4 : 4 - ((prog - 0.35) / 0.65) * 4;
    const w = f.width * s, h = f.height * s;
    c.drawImage(f, P.x - w / 2 + this.attackDir * lunge, P.y - h, w, h);
  },

  /* crescent slash fallback until assets/hero-attack-right.png exists */
  drawProceduralSlash(c) {
    const P = this.player;
    const prog = 1 - this.attackT / ATTACK_DUR;
    const fade = clamp((1 - prog) * 1.7, 0, 1);
    c.save();
    c.translate(P.x, P.y - 13);
    if (this.attackDir < 0) c.scale(-1, 1);
    c.globalAlpha = fade * 0.9;
    c.strokeStyle = '#f2f6ff'; c.lineWidth = 2;
    c.beginPath();
    c.arc(4, 0, MAX_ATK_RANGE * 0.72, -2.3, -2.3 + 2.5 * Math.min(1, prog * 1.5 + 0.25));
    c.stroke();
    c.globalAlpha = fade * 0.55;
    c.strokeStyle = '#ffd96a'; c.lineWidth = 1;
    c.beginPath();
    c.arc(4, 0, MAX_ATK_RANGE * 0.58, -2.0, -2.0 + 2.2 * Math.min(1, prog * 1.5 + 0.2));
    c.stroke();
    c.restore();
    c.globalAlpha = 1;
  },

  /* --------------------------------------------- placeholder enemies */
  drawEnemies(c) {
    const cam = Math.round(this.camX);
    this.enemies.forEach(e => {
      if (e.state === 'dead') return;
      if (e.x < cam - 40 || e.x > cam + VW + 40) return;
      this.drawEnemy(c, e);
    });
  },

  drawEnemy(c, e) {
    const st = ENEMY_STYLE[e.kind] || ENEMY_STYLE.witcher;
    const art = this.enemyArt && this.enemyArt[e.kind];
    const flying = (art && art.ready) ? !!art.fly : (e.kind === 'cyber');
    let alpha = 1;
    if (e.state === 'dying') alpha = Math.max(0, e.deathT / 0.55);
    c.save();
    c.globalAlpha = alpha;
    // ground shadow
    c.fillStyle = '#00000038';
    c.beginPath(); c.ellipse(e.x, e.y + 1, 6, 2, 0, 0, 7); c.fill();
    c.translate(e.x, e.y);
    // dying: keel over; hurt: micro-recoil tilt
    const tilt = e.state === 'dying' ? (1 - e.deathT / 0.55) * 1.15 * e.dir
               : e.hurtT > 0 ? -0.14 * e.dir : 0;
    c.rotate(tilt);

    if (art && art.ready) {
      // ---- real sprite sheet ----
      const right = e.dir > 0;
      const set = art.facesR ? (right ? art.framesR : art.framesL)
                             : (right ? art.framesL : art.framesR);
      // walk cycle speeds up while chasing; blink alpha on hurt flash
      const fps = e.chasing ? 9 : 5.5;
      let idx = 0;
      if (e.state === 'patrol' && set.length > 1) {
        idx = Math.floor(this.t * fps + e.homeX * 0.13) % set.length;
      }
      const f = set[idx] || set[0];
      const s = art.scale, w = f.width * s, h = f.height * s;
      if (e.hurtT > 0 && Math.floor(this.t * 30) % 2 === 0) c.globalAlpha = alpha * 0.35;
      if (flying) c.translate(0, -5 + Math.sin(this.t * 4 + e.homeX) * 1.5);
      c.drawImage(f, -w / 2, -h, w, h);
    } else {
      // ---- procedural placeholder foe ----
      const flash = e.hurtT > 0 && Math.floor(this.t * 30) % 2 === 0;
      const body = flash ? '#ffffff' : st.body;
      const dark = flash ? '#ffffff' : st.dark;
      const eye  = flash ? '#222222' : st.eyes;
      const px = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
      const bob = Math.sin(this.t * 8 + e.homeX) * 1;
      if (flying) {
      // hover drone: hull, rotor nubs, blinking sensor core
      const hov = -7 + Math.sin(this.t * 4 + e.homeX) * 1.5;
      px(-5, hov - 10, 10, 6, body);
      px(-5, hov - 4, 10, 1, dark);
      px(-7, hov - 9, 2, 2, dark); px(5, hov - 9, 2, 2, dark);
      if (Math.floor(this.t * 6) % 2) px(-1, hov - 8, 2, 2, eye);
      px(-3, hov - 3, 6, 1, dark);
    } else {
      // legs with a light shuffle
      const stepPh = Math.sin(this.t * 9 + e.homeX) > 0 ? 1 : 0;
      px(-4, -6 + (stepPh ? 0 : 0), 3, 6, dark);
      px(1 + (e.dir > 0 ? stepPh : -stepPh), -6, 3, 6, dark);
      // hunched torso
      px(-5, -12 + bob, 10, 7, body);
      px(-5, -12 + bob, 10, 1, dark);
      // head leaning into facing direction
      px(e.dir > 0 ? 1 : -5, -16 + bob, 6, 5, body);
      px(e.dir > 0 ? 3 : -5, -14 + bob, 2, 1, eye);
      // reaching claw arm
      px(e.dir > 0 ? 5 : -8, -11 + bob, 3, 2, dark);
    }
    }
    c.restore();
    // HP bar once damaged — floats just above the sprite's head
    if (e.hp < e.maxHp && e.state === 'patrol') {
      const bw = 14, bx = e.x - bw / 2;
      const top = (art && art.ready) ? art.scale * art.framesR[0].height : 18;
      const by = e.y - (flying ? top + 12 : top + 6);
      c.fillStyle = '#0a0a14cc'; c.fillRect(bx - 1, by - 1, bw + 2, 4);
      c.fillStyle = st.hp; c.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), 2);
    }
    c.globalAlpha = 1;
  },
};

/* ====================================================== PANEL BUILDERS */
const PANELS = (() => {
  const esc = s => String(s ?? '').replace(/[<>&]/g, ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[ch]));
  const list = arr => (arr || []).map(i => `<li>${esc(i)}</li>`).join('');
  const links = (obj) => {
    if (!obj) return '';
    const o = typeof obj === 'string' ? { link: obj } : obj;
    const a = [];
    if (o.source) a.push(`<a class="chip small" href="${esc(o.source)}" target="_blank" rel="noopener">⌨ SOURCE</a>`);
    if (o.demo) a.push(`<a class="chip small" href="${esc(o.demo)}" target="_blank" rel="noopener">▶ LIVE DEMO</a>`);
    if (o.link) a.push(`<a class="chip small" href="${esc(o.link)}" target="_blank" rel="noopener">🔗 VERIFY</a>`);
    return a.join(' ');
  };

  const emptyNote = msg => `<p class="faint">${esc(msg)}</p>`;

  const P = {};

  P.home = () => {
    const h = CONTENT.home;
    const name = CONTENT.profile.name, role = CONTENT.profile.role;
    return `
      <div class="hero-line"><span class="bigname">${esc(name)}</span><span class="bigrole">${esc(role)}</span></div>
      ${h.intro.map(p => `<p>${esc(p)}</p>`).join('')}
      <h4>Game controls</h4>
      <table class="controls">${h.controls.map(r => `<tr><td class="ck">${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>
      <p class="faint">${esc(CONTENT.profile.availability)} · ${esc(CONTENT.profile.location)}</p>`;
  };

  P.about = () => {
    const a = CONTENT.about;
    return `${a.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}
      <table class="kv">${a.facts.map(f => `<tr><td class="k">${esc(f[0])}</td><td class="v">${esc(f[1])}</td></tr>`).join('')}</table>`;
  };

  P.skills = () => CONTENT.skills.map(g => `
      <div class="sec-card"><h3>${esc(g.group)}</h3>
      <div class="chips">${g.items.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div></div>`).join('');

  P.projects = () => CONTENT.projects.map(p => `
      <details class="sec-card project"><summary>
        <span class="pj-thumb">${esc(p.thumb)}</span>
        <span class="pj-name">${esc(p.name)}</span><span class="pj-more">+</span></summary>
        <p class="desc">${esc(p.desc)}</p>
        <div class="kv-grid">
          <div><span class="k">Problem</span><p>${esc(p.problem)}</p></div>
          <div><span class="k">My role</span><p>${esc(p.role)}</p></div>
          <div><span class="k">Features</span>${list(p.features).length ? `<ul>${list(p.features)}</ul>` : ''}</div>
          <div><span class="k">Results</span><p>${esc(p.results)}</p></div>
        </div>
        <div class="chips">${p.tech.map(t => `<span class="chip small">${esc(t)}</span>`).join('')}</div>
        <div class="linkrow">${links(p.links)}</div>
      </details>`).join('');

  P.experience = () => (CONTENT.experience.length ? CONTENT.experience.map(e => `
      <div class="sec-card exp">
        <div class="exp-head"><span class="exp-title">${esc(e.title)}</span><span class="exp-org">${esc(e.org)}</span><span class="exp-date">${esc(e.dates)}</span></div>
        <ul>${list(e.duties)}</ul>
        <p class="k inline">Key achievements</p><ul class="ach">${list(e.achievements)}</ul>
        <div class="chips">${e.tech.map(t => `<span class="chip small">${esc(t)}</span>`).join('')}</div>
        <div class="linkrow">${e.link ? `<a class="chip small" href="${esc(e.link)}" target="_blank" rel="noopener">🔗 RELATED</a>` : ''}</div>
      </div>`).join('') : emptyNote('No professional experience yet — currently studying Computer Science & Engineering at Metropolitan University.'));

  P.education = () => CONTENT.education.map(e => `
      <div class="sec-card">
        <h3>${esc(e.degree)} · ${esc(e.field)}</h3>
        <p class="faint">${esc(e.school)} · ${esc(e.dates)}</p>
        ${e.coursework.length ? `<p class="k inline">Coursework</p><ul>${list(e.coursework)}</ul>` : ''}
        ${e.honors.length ? `<p class="k inline">Accomplishments</p><ul>${list(e.honors)}</ul>` : ''}
      </div>`).join('');

  P.certifications = () => (CONTENT.certifications.length ? `<div class="relicgrid">` + CONTENT.certifications.map(ct => `
      <div class="sec-card relic"><span class="relic-seal">✦</span>
        <p class="strong">${esc(ct.name)}</p>
        <p class="faint">${esc(ct.org)} · ${esc(ct.date)}${ct.id ? ' · ID ' + esc(ct.id) : ''}</p>
        ${ct.link ? `<a class="chip small" href="${esc(ct.link)}" target="_blank" rel="noopener">🔗 VERIFY</a>` : ''}
      </div>`).join('') + `</div>` : emptyNote('No certifications yet — currently focused on my Computer Science & Engineering studies.'));

  P.achievements = () => (CONTENT.achievements.length ? CONTENT.achievements.map(a => `
      <div class="sec-card"><h3>🏆 ${esc(a.name)}</h3>
        <p>${esc(a.desc)}</p>
        <p class="faint">${esc(a.org)} · ${esc(a.date)}</p>
        ${a.link ? `<a class="chip small" href="${esc(a.link)}" target="_blank" rel="noopener">🔗 EVIDENCE</a>` : ''}
      </div>`).join('') : emptyNote('No awards or achievements listed yet.'));

  P.services = () => `<div class="relicgrid">` + CONTENT.services.map(s => `
      <div class="sec-card"><h3>${esc(s.title)}</h3><p>${esc(s.blurb)}</p></div>`).join('') + `</div>`;

  P.testimonials = () => (CONTENT.testimonials.length ? CONTENT.testimonials.map(t => `
      <blockquote class="sec-card quote">"${esc(t.quote)}"
        <footer>— <span class="strong">${esc(t.name)}</span>, ${esc(t.role)}</footer>
      </blockquote>`).join('') : emptyNote('No testimonials yet — this section will fill up as I work with more people.'));

  P.blog = () => (CONTENT.blog.length ? CONTENT.blog.map(b => `
      <div class="sec-card"><h3>${esc(b.title)}</h3>
        <p class="faint">${esc(b.date)}</p><p>${esc(b.excerpt)}</p>
        <div class="chips">${b.tags.map(t => `<span class="chip small">${esc(t)}</span>`).join('')}</div>
      </div>`).join('') : emptyNote('No blog posts yet — writing coming soon.'));

  P.contact = () => {
    const h = CONTENT.contact, pr = CONTENT.profile;
    return `
      <div class="hero-line"><span class="bigname">${esc(h.heading)}</span></div>
      <p>${esc(h.note)}</p>
      <table class="kv">
        <tr><td class="k">Email</td><td class="v"><a href="mailto:${esc(h.email)}">${esc(h.email)}</a></td></tr>
        <tr><td class="k">Location</td><td class="v">${esc(pr.location)}</td></tr>
        <tr><td class="k">Availability</td><td class="v">${esc(h.availability)}</td></tr>
      </table>
      <h4>Open channels</h4>
      <div class="chips">${h.socials.map(s => `<a class="chip" href="${esc(s.link)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join('')}</div>`;
  };

  /* classic index of everything */
  P.index = () => {
    const pr = CONTENT.profile;
    const visited = typeof GAME !== 'undefined' && GAME.visited;
    return `
      <div class="hero-line index-hero">
        <span class="bigname">${esc(pr.name)}</span>
        <span class="bigrole">${esc(pr.role)} · ${esc(pr.tagline)}</span>
        <a class="chip small" href="mailto:${esc(pr.email)}">${esc(pr.email)}</a>
      </div>
      <nav class="sec-nav">${Object.entries(SECTIONS).map(([k, v]) =>
        `<a href="#sec-${k}" class="${visited && visited.has(k) ? 'seen' : ''}">${esc(v.title)}</a>`).join('')}</nav>
      ${Object.entries(SECTIONS).map(([k, v]) =>
      `<section id="sec-${k}"><h2 class="sec-heading">${esc(v.title)}</h2>${P[k] ? P[k]() : ''}</section>`).join('')}`;
  };

  return P;
})();

window.addEventListener('DOMContentLoaded', () => GAME.init());
