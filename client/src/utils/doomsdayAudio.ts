type AudioContextConstructor = typeof AudioContext;

function getAudioContextCtor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

const CUE_COOLDOWN_MS = 25;

export class DoomsdayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastCueTime: Record<string, number> = {};
  private visibilityListenerAttached = false;

  private handleVisibilityChange = () => {
    if (!this.ctx || this.ctx.state === 'closed') return;
    if (typeof document !== 'undefined' && document.hidden && this.ctx.state === 'running') {
      void this.ctx.suspend();
    }
  };

  private ensureContext(): AudioContext | null {
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new Ctor();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(6, this.ctx.currentTime);

      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.65, this.ctx.currentTime);

      master.connect(compressor);
      compressor.connect(this.ctx.destination);
      this.masterGain = master;
      this.noiseBuffer = this.buildNoiseBuffer(this.ctx);

      if (typeof document !== 'undefined' && !this.visibilityListenerAttached) {
        document.addEventListener('visibilitychange', this.handleVisibilityChange);
        this.visibilityListenerAttached = true;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private canTrigger(cue: string): boolean {
    const now = performance.now();
    const last = this.lastCueTime[cue] ?? -Infinity;
    if (now - last < CUE_COOLDOWN_MS) return false;
    this.lastCueTime[cue] = now;
    return true;
  }

  /* ------------------------------------------------------------------------
     Normal Theme Cues (clean paper/notebook tactile sounds)
     ------------------------------------------------------------------------ */

  playRelayClick(): void {
    if (!this.canTrigger('relay')) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, t);
      filter.Q.setValueAtTime(2.0, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(t);
      noise.stop(t + 0.032);
    }

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(65, t + 0.035);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.24, t);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);

    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.042);
  }

  playTaskStamp(): void {
    if (!this.canTrigger('stamp')) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, t);
    osc.frequency.exponentialRampToValueAtTime(440, t + 0.075);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.085);

    if (this.noiseBuffer) {
      const tick = ctx.createBufferSource();
      tick.buffer = this.noiseBuffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2400, t + 0.02);

      const tickGain = ctx.createGain();
      tickGain.gain.setValueAtTime(0.0001, t);
      tickGain.gain.setValueAtTime(0.18, t + 0.022);
      tickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

      tick.connect(hp);
      hp.connect(tickGain);
      tickGain.connect(this.masterGain);
      tick.start(t + 0.02);
      tick.stop(t + 0.045);
    }
  }

  playRadioLock(): void {
    if (!this.canTrigger('radio')) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(400, t);
      filter.frequency.exponentialRampToValueAtTime(1500, t + 0.2);
      filter.Q.setValueAtTime(2.6, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(t);
      noise.stop(t + 0.23);
    }

    const hum = ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.setValueAtTime(130, t);

    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.14, t);
    humGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

    hum.connect(humGain);
    humGain.connect(this.masterGain);
    hum.start(t);
    hum.stop(t + 0.19);
  }

  /* ------------------------------------------------------------------------
     Doctor Doom Cues (Iron Gauntlet, Mystic Emerald Seal, Latverian Brass)
     ------------------------------------------------------------------------ */

  /** Heavy iron gauntlet clank + subtle metallic ring */
  playDoomClick(): void {
    if (!this.canTrigger('doom-click')) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;

    // 1. Heavy armor thud
    const sub = ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(115, t);
    sub.frequency.exponentialRampToValueAtTime(42, t + 0.065);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.32, t);
    subGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);

    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(t);
    sub.stop(t + 0.08);

    // 2. Metallic steel resonance (inharmonic pair)
    const metalFilter = ctx.createBiquadFilter();
    metalFilter.type = 'bandpass';
    metalFilter.frequency.setValueAtTime(920, t);
    metalFilter.Q.setValueAtTime(3.2, t);

    const metalGain = ctx.createGain();
    metalGain.gain.setValueAtTime(0.14, t);
    metalGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);

    metalFilter.connect(metalGain);
    metalGain.connect(this.masterGain);

    for (const freq of [310, 487]) {
      const ring = ctx.createOscillator();
      ring.type = 'sawtooth';
      ring.frequency.setValueAtTime(freq, t);
      ring.connect(metalFilter);
      ring.start(t);
      ring.stop(t + 0.095);
    }
  }

  /** Arcane emerald seal + iron latch when completing a goal or task */
  playDoomStamp(): void {
    if (!this.canTrigger('doom-stamp')) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;

    // Dark minor-fifth mystic chord swell (D2 + A2 + F3)
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, t);
    filter.frequency.exponentialRampToValueAtTime(1250, t + 0.07);
    filter.frequency.exponentialRampToValueAtTime(360, t + 0.24);
    filter.Q.setValueAtTime(2.4, t);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, t);
    chordGain.gain.linearRampToValueAtTime(0.22, t + 0.025);
    chordGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);

    filter.connect(chordGain);
    chordGain.connect(this.masterGain);

    for (const freq of [73.42, 110, 174.61]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + 0.26);
    }

    // Crisp mystic energy shimmer
    if (this.noiseBuffer) {
      const shimmer = ctx.createBufferSource();
      shimmer.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600, t);
      bp.frequency.exponentialRampToValueAtTime(2800, t + 0.12);
      bp.Q.setValueAtTime(3.0, t);

      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.12, t);
      sGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

      shimmer.connect(bp);
      bp.connect(sGain);
      sGain.connect(this.masterGain);
      shimmer.start(t);
      shimmer.stop(t + 0.15);
    }
  }

  /** Ominous Latverian brass/sub-bass swell when activating sound in Doom mode */
  playDoomAwaken(): void {
    if (!this.canTrigger('doom-awaken')) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, t);
    filter.frequency.exponentialRampToValueAtTime(980, t + 0.22);
    filter.frequency.exponentialRampToValueAtTime(240, t + 0.55);
    filter.Q.setValueAtTime(2.0, t);

    const swellGain = ctx.createGain();
    swellGain.gain.setValueAtTime(0.0001, t);
    swellGain.gain.linearRampToValueAtTime(0.24, t + 0.14);
    swellGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.58);

    filter.connect(swellGain);
    swellGain.connect(this.masterGain);

    // Deep A1 + A2 + E3 ominous fifth
    for (const freq of [55, 110, 164.81]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + 0.6);
    }
  }

  dispose(): void {
    if (typeof document !== 'undefined' && this.visibilityListenerAttached) {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
      this.visibilityListenerAttached = false;
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close();
    }
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.lastCueTime = {};
  }
}

export const doomsdayAudio = new DoomsdayAudioEngine();
