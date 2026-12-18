class GameSoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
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

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay = 0,
    gainPeak = 0.12
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playClick(enabled: boolean) {
    if (!enabled) return;
    this.playTone(540, 0.07, 'triangle', 0, 0.07);
  }

  playCorrect(enabled: boolean) {
    if (!enabled) return;
    this.playTone(523.25, 0.14, 'triangle', 0, 0.12);
    this.playTone(659.25, 0.14, 'triangle', 0.09, 0.12);
    this.playTone(783.99, 0.24, 'triangle', 0.18, 0.14);
  }

  playWrong(enabled: boolean) {
    if (!enabled) return;
    this.playTone(300, 0.14, 'sine', 0, 0.09);
    this.playTone(240, 0.2, 'sine', 0.1, 0.08);
  }

  playClassroomComplete(enabled: boolean) {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', idx * 0.1, 0.13);
    });
  }
}

export const soundEngine = new GameSoundEngine();
