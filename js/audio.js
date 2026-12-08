/* =========================================================================
   AUDIO.JS — tiny chiptune synth. All sounds are generated with WebAudio,
   no asset files. Starts cleanly on the first user gesture.
   ========================================================================= */
'use strict';

class AudioSys {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.enabled = (localStorage.getItem('wp_sound') ?? '1') === '1';
    this.musicTimer = null;
    this.currentWorld = null;
  }

  ensure() {
    if (this.ctx) return true;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.55 : 0;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.30;
      this.musicGain.connect(this.master);
      return true;
    } catch (e) { return false; }
  }

  /* resume on first gesture */
  wake() { if (this.ensure() && this.ctx.state === 'suspended') this.ctx.resume(); }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('wp_sound', this.enabled ? '1' : '0');
    if (this.ensure()) {
      this.master.gain.setTargetAtTime(this.enabled ? 0.55 : 0, this.ctx.currentTime, 0.05);
      if (this.enabled) this.setWorld(this.currentWorld, true);
    }
    return this.enabled;
  }

  /* ------------------------------------------------------- one-shot SFX */
  note(freq, dur = 0.12, type = 'square', vol = 0.25, slide = 0, when = 0) {
    if (!this.ensure() || !this.enabled) return;
    const t0 = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }

  sfx(name) {
    if (!this.ensure() || !this.enabled) return;
    switch (name) {
      case 'jump':     this.note(240, 0.16, 'square', 0.22, 380); break;
      case 'land':     this.note(120, 0.09, 'triangle', 0.30, -60); break;
      case 'step':     this.note(90 + Math.random() * 40, 0.045, 'triangle', 0.08, -30); break;
      case 'interact': [660, 880].forEach((f, i) => this.note(f, 0.09, 'square', 0.16, 0, i * 0.07)); break;
      case 'discover': [523, 659, 784, 1047].forEach((f, i) => this.note(f, 0.13, 'square', 0.14, 0, i * 0.08)); break;
      case 'portal':   this.note(180, 0.7, 'sawtooth', 0.16, 720); this.note(90, 0.8, 'sine', 0.2, 160); break;
      case 'ui':       this.note(520, 0.06, 'square', 0.12); break;
      case 'switch':   [392, 523, 622].forEach((f, i) => this.note(f, 0.1, 'triangle', 0.16, 0, i * 0.06)); break;
      case 'respawn':  this.note(200, 0.25, 'sine', 0.2, -140); break;
      case 'swing':    this.note(880, 0.11, 'sawtooth', 0.09, -560); this.note(1300, 0.06, 'square', 0.04, -400); break;
      case 'hit':      this.note(160, 0.1, 'square', 0.22, -70); this.note(520, 0.05, 'triangle', 0.1, -260); break;
      case 'enemydie': [320, 240, 160, 90].forEach((f, i) => this.note(f, 0.11, 'sawtooth', 0.14, -30, i * 0.06)); break;
      case 'hurt':     this.note(110, 0.16, 'square', 0.2, -60); break;
    }
  }

  /* -------------------------------------------------- ambient music loop
     Simple generative arpeggio + bass drone per world. */
  setWorld(worldId, silent = false) {
    this.currentWorld = worldId;
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
    const scales = {
      witcher: { base: 220, scale: [0, 3, 5, 7, 10, 12, 15], step: 260, wobble: 'sine' },   // minor, medieval
      elden:   { base: 196, scale: [0, 2, 3, 7, 8, 12, 14], step: 340, wobble: 'triangle' },// solemn
      cyber:   { base: 233, scale: [0, 3, 5, 7, 10, 12, 14], step: 190, wobble: 'sawtooth' }, // synthwave
    };
    const cfg = scales[worldId]; if (!cfg) return;
    if (!this.enabled || !this.ensure()) return;
    let i = 0;
    const drone = () => {
      if (!this.ctx || !this.enabled) return;
      const t0 = this.ctx.currentTime;
      const semis = cfg.scale[(i * 3 + (i % 7)) % cfg.scale.length];
      const f = cfg.base * Math.pow(2, semis / 12);
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = cfg.wobble; o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.05, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.5);
      o.connect(g); g.connect(this.musicGain);
      o.start(t0); o.stop(t0 + 0.55);
      // bass every 4 notes
      if (i % 4 === 0) {
        const b = this.ctx.createOscillator(), bg = this.ctx.createGain();
        b.type = 'sine'; b.frequency.setValueAtTime(cfg.base / 4, t0);
        bg.gain.setValueAtTime(0.12, t0);
        bg.gain.exponentialRampToValueAtTime(0.001, t0 + 1.1);
        b.connect(bg); bg.connect(this.musicGain);
        b.start(t0); b.stop(t0 + 1.2);
      }
      i++;
    };
    if (!silent) drone();
    this.musicTimer = setInterval(drone, cfg.step);
  }

  stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
    this.currentWorld = null;
  }
}

const AUDIO = new AudioSys();
