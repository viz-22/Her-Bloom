import type { MusicTrack } from '../types/wellness';

/**
 * Pure Web Audio API ambient sound synthesizer for HerBloom Relaxation Studio.
 * Requires explicit user interaction to start; zero external audio URLs that can fail.
 */
class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeCleanup: (() => void) | null = null;
  private volume = 0.55;
  private currentPreset: MusicTrack['preset'] | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(val: number): void {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  public stop(): void {
    if (this.activeCleanup) {
      this.activeCleanup();
      this.activeCleanup = null;
    }
    this.currentPreset = null;
  }

  public start(preset: MusicTrack['preset']): boolean {
    try {
      const ctx = this.ensureContext();
      if (!this.masterGain) return false;
      this.stop();
      this.currentPreset = preset;

      if (preset === 'rain' || preset === 'ocean' || preset === 'nature' || preset === 'sleep') {
        this.activeCleanup = this.startFilteredNoise(ctx, this.masterGain, preset);
      } else {
        this.activeCleanup = this.startTonalAmbience(ctx, this.masterGain, preset);
      }
      return true;
    } catch {
      return false;
    }
  }

  public getCurrentPreset(): MusicTrack['preset'] | null {
    return this.currentPreset;
  }

  private startFilteredNoise(
    ctx: AudioContext,
    destination: AudioNode,
    preset: 'rain' | 'ocean' | 'nature' | 'sleep'
  ): () => void {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Pink-ish noise generation for gentle warmth
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    const localGain = ctx.createGain();
    localGain.gain.value = 0.001;

    let lfo: OscillatorNode | null = null;
    let lfoGain: GainNode | null = null;

    if (preset === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.5;
      localGain.gain.setTargetAtTime(0.65, ctx.currentTime, 0.4);
    } else if (preset === 'ocean') {
      filter.type = 'lowpass';
      filter.frequency.value = 480;
      localGain.gain.setTargetAtTime(0.45, ctx.currentTime, 0.4);
      // Gentle wave swell LFO
      lfo = ctx.createOscillator();
      lfoGain = ctx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
    } else if (preset === 'nature') {
      filter.type = 'bandpass';
      filter.frequency.value = 650;
      filter.Q.value = 0.7;
      localGain.gain.setTargetAtTime(0.4, ctx.currentTime, 0.4);
      lfo = ctx.createOscillator();
      lfoGain = ctx.createGain();
      lfo.frequency.value = 0.18;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
    } else {
      // sleep
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      localGain.gain.setTargetAtTime(0.55, ctx.currentTime, 0.4);
    }

    source.connect(filter);
    filter.connect(localGain);
    localGain.connect(destination);
    source.start();

    return () => {
      try {
        localGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
        setTimeout(() => {
          try {
            source.stop();
            source.disconnect();
            lfo?.stop();
            lfo?.disconnect();
            filter.disconnect();
            localGain.disconnect();
          } catch {
            // ignore already stopped
          }
        }, 150);
      } catch {
        // ignore
      }
    };
  }

  private startTonalAmbience(
    ctx: AudioContext,
    destination: AudioNode,
    preset: 'piano' | 'instrumental' | 'meditation'
  ): () => void {
    const localGain = ctx.createGain();
    localGain.gain.value = 0.25;
    localGain.connect(destination);

    let stopped = false;
    const oscillators: OscillatorNode[] = [];
    let intervalId: number | null = null;

    if (preset === 'instrumental') {
      // Warm sustained Fmaj7 pad
      const freqs = [174.61, 220.0, 261.63, 329.63];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        g.gain.value = 0.08;
        osc.connect(g);
        g.connect(localGain);
        osc.start();
        oscillators.push(osc);
      });
    } else {
      // Gentle felt piano / singing bowl notes
      const notes =
        preset === 'piano'
          ? [261.63, 329.63, 392.0, 493.88, 349.23, 293.66]
          : [220.0, 293.66, 329.63, 440.0];

      let step = 0;
      const playNote = () => {
        if (stopped) return;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = notes[step % notes.length];
        step++;

        const now = ctx.currentTime;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.18, now + 0.15);
        env.gain.exponentialRampToValueAtTime(0.0001, now + (preset === 'meditation' ? 4.2 : 2.8));

        osc.connect(env);
        env.connect(localGain);
        osc.start(now);
        osc.stop(now + 4.5);
      };

      playNote();
      intervalId = window.setInterval(playNote, preset === 'meditation' ? 4500 : 2600);
    }

    return () => {
      stopped = true;
      if (intervalId !== null) window.clearInterval(intervalId);
      oscillators.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore
        }
      });
      try {
        localGain.disconnect();
      } catch {
        // ignore
      }
    };
  }
}

export const soundEngine = new AmbientSoundEngine();
