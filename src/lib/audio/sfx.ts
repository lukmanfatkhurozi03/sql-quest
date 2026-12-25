const MUTE_KEY = 'sql_quest_sfx_muted';

class SoundEffectsManager {
  private ctx: AudioContext | null = null;
  private muted: boolean;

  constructor() {
    if (typeof window !== 'undefined') {
      this.muted = window.localStorage.getItem(MUTE_KEY) === 'true';
    } else {
      this.muted = false;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(next: boolean): void {
    this.muted = next;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(MUTE_KEY, String(next));
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    startOffset = 0,
    gainPeak = 0.14,
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone(520, 0.06, 'sine', 0, 0.08);
  }

  playStepForward() {
    this.tone(420, 0.09, 'triangle', 0, 0.1);
    this.tone(580, 0.11, 'triangle', 0.07, 0.1);
  }

  playVictory() {
    // Cheerful ascending C-major arpeggio fanfare
    this.tone(523.25, 0.14, 'triangle', 0, 0.15);
    this.tone(659.25, 0.14, 'triangle', 0.11, 0.15);
    this.tone(783.99, 0.16, 'triangle', 0.22, 0.15);
    this.tone(1046.5, 0.34, 'triangle', 0.34, 0.18);
  }

  playError() {
    // Playful cartoon boing/bonk descending
    this.tone(310, 0.12, 'sawtooth', 0, 0.08);
    this.tone(215, 0.22, 'sawtooth', 0.11, 0.08);
  }
}

export const sfx = new SoundEffectsManager();
