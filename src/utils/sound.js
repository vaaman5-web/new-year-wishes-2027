// Gentle synthesized Web Audio API sound effects & ambient chimes
// No external audio files required.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientInterval = null;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted && this.ambientInterval) {
      clearInterval(this.ambientInterval);
      this.ambientInterval = null;
    }
  }

  playTone(freq, duration = 0.6, type = 'sine', volume = 0.06, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playStepChime(stepIndex = 0) {
    // Pentatonic C major / A minor warm notes
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const freq = scale[stepIndex % scale.length];
    this.playTone(freq, 0.7, 'sine', 0.045, 0);
  }

  playRevealChord() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      this.playTone(f, 1.6, 'triangle', 0.04, idx * 0.08);
    });
  }

  playSealStamp() {
    this.playTone(196.0, 0.35, 'triangle', 0.09, 0);
    this.playTone(392.0, 0.55, 'sine', 0.05, 0.06);
  }

  playLanternLaunch() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((f, i) => {
      this.playTone(f, 1.1, 'sine', 0.04, i * 0.11);
    });
  }

  startAmbient() {
    if (this.muted || this.ambientInterval) return;
    const notes = [261.63, 329.63, 392.0, 493.88, 523.25, 659.25];
    this.ambientInterval = setInterval(() => {
      if (this.muted) return;
      const f = notes[Math.floor(Math.random() * notes.length)];
      this.playTone(f, 2.8, 'sine', 0.02, 0);
    }, 2600);
  }

  stopAmbient() {
    if (this.ambientInterval) {
      clearInterval(this.ambientInterval);
      this.ambientInterval = null;
    }
  }
}

export const soundEngine = new SoundEngine();
