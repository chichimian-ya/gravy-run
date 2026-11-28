// audio.js — every sound is built here with oscillators and noise, so the game ships no audio
// files: a cluck, a whoosh, a thud, a corn pop, a fairground band that keeps time with the run.

export class GameAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.step = 0;
    this.nextNote = 0;
    this.tempo = 0.2;      // seconds per eighth note
  }

  /** Called on the first key press: browsers only allow sound after a gesture. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, duration, { type = 'sine', gain = 0.2, slideTo = null, delay = 0, attack = 0.005 } = {}) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const envelope = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(gain, now + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(envelope).connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noise(duration, { gain = 0.2, filter = 1200, delay = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const band = this.ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = filter;
    const envelope = this.ctx.createGain();
    envelope.gain.value = gain;
    source.connect(band).connect(envelope).connect(this.master);
    source.start(now);
  }

  jump() { this.tone(430, 0.16, { type: 'triangle', gain: 0.16, slideTo: 760 }); }
  flap() { this.noise(0.14, { gain: 0.12, filter: 900 }); this.tone(520, 0.12, { type: 'triangle', gain: 0.1, slideTo: 880 }); }
  land() { this.noise(0.1, { gain: 0.12, filter: 320 }); }
  dash() { this.noise(0.22, { gain: 0.2, filter: 2400 }); this.tone(260, 0.18, { type: 'sawtooth', gain: 0.08, slideTo: 620 }); }
  slide() { this.noise(0.26, { gain: 0.12, filter: 700 }); }
  corn() { this.tone(880, 0.1, { type: 'square', gain: 0.1 }); this.tone(1320, 0.14, { type: 'square', gain: 0.07, delay: 0.05 }); }
  hit() {
    this.tone(150, 0.3, { type: 'sawtooth', gain: 0.26, slideTo: 60 });
    this.noise(0.26, { gain: 0.22, filter: 480 });
    this.tone(300, 0.2, { type: 'square', gain: 0.1, slideTo: 120, delay: 0.04 });
  }
  throwKnife() { this.noise(0.16, { gain: 0.07, filter: 3000 }); }
  stage() {
    [523, 659, 784, 1046].forEach((freq, i) => this.tone(freq, 0.2, { type: 'triangle', gain: 0.12, delay: i * 0.09 }));
  }
  caught() {
    [392, 330, 262, 196].forEach((freq, i) => this.tone(freq, 0.4, { type: 'sawtooth', gain: 0.14, delay: i * 0.13 }));
  }
  escaped() {
    [523, 659, 784, 1046, 1318].forEach((freq, i) => this.tone(freq, 0.3, { type: 'triangle', gain: 0.14, delay: i * 0.1 }));
  }

  /** A four-bar fairground loop: a walking bass and a tune that never quite settles. */
  update(dt, playing) {
    if (!this.ctx || this.muted || !playing) return;
    const now = this.ctx.currentTime;
    if (this.nextNote === 0) this.nextNote = now + 0.1;
    const bass = [130.81, 130.81, 174.61, 196.0, 130.81, 130.81, 196.0, 174.61];
    const tune = [523, 0, 587, 659, 0, 587, 523, 0, 659, 0, 784, 659, 587, 0, 523, 0];
    while (this.nextNote < now + 0.3) {
      const slot = this.step % 16;
      const bassNote = bass[Math.floor(slot / 2) % bass.length];
      this.tone(bassNote, this.tempo * 0.9, { type: 'triangle', gain: 0.055, delay: Math.max(0, this.nextNote - now) });
      if (slot % 2 === 0) {
        const note = tune[Math.floor(slot / 2) % tune.length];
        if (note) this.tone(note, this.tempo * 0.8, { type: 'square', gain: 0.026, delay: Math.max(0, this.nextNote - now) });
      }
      this.step += 1;
      this.nextNote += this.tempo;
    }
  }

  resetMusic() {
    this.step = 0;
    this.nextNote = 0;
  }
}
