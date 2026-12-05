import { SoundEffectType } from '../types/investigation';

class ProceduralSoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      const saved = window.localStorage.getItem('nbda_sound_muted');
      if (saved === 'true') this.muted = true;
    } catch {
      // Ignore storage access restrictions
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(value: boolean): void {
    this.muted = value;
    try {
      window.localStorage.setItem('nbda_sound_muted', String(value));
    } catch {
      // Ignore storage access restrictions
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.play('click');
    }
    return this.muted;
  }

  private tone(
    ctx: AudioContext,
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainVal = 0.12,
    endFreq?: number
  ) {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public play(effect: SoundEffectType): void {
    const ctx = this.getContext();
    if (!ctx) return;

    switch (effect) {
      case 'click':
        this.tone(ctx, 560, 0, 0.07, 'triangle', 0.1, 740);
        break;

      case 'detective':
        // Sneaky jazzy noir bass motif
        this.tone(ctx, 220, 0, 0.16, 'triangle', 0.14);
        this.tone(ctx, 261.6, 0.15, 0.16, 'triangle', 0.14);
        this.tone(ctx, 311.1, 0.3, 0.22, 'triangle', 0.16);
        this.tone(ctx, 293.7, 0.52, 0.32, 'sine', 0.14);
        break;

      case 'laugh':
        // Playful cartoon chuckle hops
        [0, 0.09, 0.18, 0.27].forEach((offset, idx) => {
          this.tone(
            ctx,
            420 + idx * 45,
            offset,
            0.08,
            'sine',
            0.12,
            580 + idx * 35
          );
        });
        break;

      case 'gasp':
        this.tone(ctx, 320, 0, 0.14, 'sine', 0.14, 780);
        this.tone(ctx, 640, 0.14, 0.18, 'triangle', 0.1, 520);
        break;

      case 'sad':
        // Classic cartoon wah-wah-waaah
        this.tone(ctx, 370, 0, 0.18, 'sawtooth', 0.07, 355);
        this.tone(ctx, 349, 0.2, 0.18, 'sawtooth', 0.07, 335);
        this.tone(ctx, 329, 0.4, 0.38, 'sawtooth', 0.07, 290);
        break;

      case 'boing':
        this.tone(ctx, 190, 0, 0.26, 'sine', 0.15, 520);
        this.tone(ctx, 480, 0.12, 0.18, 'triangle', 0.08, 310);
        break;

      case 'scan':
        // Sci-fi cartoon brain scanner sweep
        this.tone(ctx, 300, 0, 0.12, 'sine', 0.1, 900);
        this.tone(ctx, 900, 0.13, 0.12, 'sine', 0.1, 450);
        this.tone(ctx, 450, 0.26, 0.16, 'triangle', 0.11, 1100);
        break;

      case 'gavel':
        // Wooden courtroom slam twice
        this.tone(ctx, 160, 0, 0.11, 'square', 0.14, 65);
        this.tone(ctx, 150, 0.18, 0.14, 'square', 0.15, 58);
        break;

      case 'stamp':
        this.tone(ctx, 210, 0, 0.09, 'square', 0.12, 95);
        this.tone(ctx, 520, 0.05, 0.08, 'triangle', 0.08, 620);
        break;

      case 'award':
        // Cheerful fanfare triad
        this.tone(ctx, 523.25, 0, 0.14, 'triangle', 0.13);
        this.tone(ctx, 659.25, 0.12, 0.14, 'triangle', 0.13);
        this.tone(ctx, 783.99, 0.24, 0.18, 'triangle', 0.14);
        this.tone(ctx, 1046.5, 0.4, 0.38, 'triangle', 0.15);
        break;

      case 'birthday': {
        // Happy Birthday opening phrase
        const notes: [number, number, number][] = [
          [392.0, 0.0, 0.16],
          [392.0, 0.18, 0.14],
          [440.0, 0.34, 0.28],
          [392.0, 0.64, 0.28],
          [523.25, 0.94, 0.28],
          [493.88, 1.24, 0.48],
        ];
        notes.forEach(([freq, offset, dur]) => {
          this.tone(ctx, freq, offset, dur, 'triangle', 0.14);
        });
        break;
      }

      case 'error':
        this.tone(ctx, 260, 0, 0.14, 'sawtooth', 0.09, 240);
        this.tone(ctx, 195, 0.16, 0.24, 'sawtooth', 0.09, 175);
        break;
    }
  }
}

export const soundEngine = new ProceduralSoundEngine();
