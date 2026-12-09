class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  step() {
    this.playTone(440, 0.08, 'triangle', 0.06);
  }

  turn() {
    this.playTone(540, 0.07, 'sine', 0.05);
  }

  pickup() {
    this.playTone(660, 0.09, 'sine', 0.08, 0);
    this.playTone(880, 0.14, 'sine', 0.08, 0.07);
  }

  click() {
    this.playTone(500, 0.05, 'sine', 0.04);
  }

  error() {
    this.playTone(220, 0.15, 'sawtooth', 0.05, 0);
    this.playTone(170, 0.2, 'sawtooth', 0.05, 0.12);
  }

  victory() {
    this.playTone(523.25, 0.12, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.08, 0.1);
    this.playTone(783.99, 0.14, 'triangle', 0.08, 0.2);
    this.playTone(1046.5, 0.28, 'triangle', 0.09, 0.31);
  }
}

export const soundFX = new SoundEngine();
