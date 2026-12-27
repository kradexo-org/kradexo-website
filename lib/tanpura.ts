// Tanpura by synthesis only (no recorded samples): four plucked strings, each a sum of harmonics with a bright "jawari" bump.
export const KEYS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export type First = 'Pa' | 'Ma' | 'Ni';
// First string, in the octave below Sa: Pa (3/2 of Sa, one octave down), Ma (4/3, one octave down), Ni (15/8, one octave down).
export const FIRST_RATIO: Record<First, number> = { Pa: 3 / 4, Ma: 2 / 3, Ni: 15 / 16 };

/** Sa in Hz for a key (0 = C), concert pitch A = 440 Hz, in the third octave (C3 = 130.81 Hz). */
export const saFreq = (key: number, a4 = 440) => a4 * Math.pow(2, (48 + key - 69) / 12);

export type TanpuraOpts = { key: number; first: First; spm: number; cents: number; volume: number };
/** Four strings in plucking order: first string, Sa, Sa, low Sa. */
export const strings = (o: Pick<TanpuraOpts, 'key' | 'first'>) => { const sa = saFreq(o.key); return [sa * FIRST_RATIO[o.first], sa, sa, sa / 2]; };

let wave: PeriodicWave | null = null;
function jawari(ctx: BaseAudioContext) {
  const N = 48, re = new Float32Array(N), im = new Float32Array(N);
  for (let n = 1; n < N; n++) im[n] = (1 / Math.pow(n, 0.9)) * (1 + 2.2 * Math.exp(-Math.pow((n - 7) / 3.2, 2)));
  return ctx.createPeriodicWave(re, im, { disableNormalization: false });
}

export class Tanpura {
  ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private next = 0; private idx = 0;
  private live = new Set<{ o: OscillatorNode; end: number }>();
  opts: TanpuraOpts;
  constructor(o: TanpuraOpts) { this.opts = o; }

  /** Must be called from a click or key press, so that the browser lets sound start. */
  async start() {
    if (this.ctx) return;
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx(); this.ctx = ctx; wave = null;
    await ctx.resume();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
    this.master = ctx.createGain(); this.master.gain.value = this.opts.volume;
    this.master.connect(comp); comp.connect(ctx.destination);
    this.next = ctx.currentTime + 0.1; this.idx = 0;
    this.tick(); this.timer = setInterval(() => this.tick(), 250);
  }

  private tick() {
    const ctx = this.ctx; if (!ctx) return;
    const stroke = 60 / this.opts.spm;
    while (this.next < ctx.currentTime + 1.6) { // schedule ahead, so a busy or background tab does not cut the sound
      this.pluck(this.idx % 4, this.next);
      // the last string of the cycle is followed by a slightly longer pause, as a player's hand returns
      this.next += this.idx % 4 === 3 ? stroke * 1.25 : stroke; this.idx++;
    }
    for (const l of this.live) if (l.end < ctx.currentTime) this.live.delete(l);
  }

  private pluck(i: number, when: number) {
    const ctx = this.ctx!, f = strings(this.opts)[i];
    wave ??= jawari(ctx);
    const o = ctx.createOscillator(); o.setPeriodicWave(wave);
    o.frequency.value = f; o.detune.value = this.opts.cents + (i === 2 ? 2 : i === 1 ? -2 : 0); // two Sa strings a few cents apart give the slow shimmer
    const g = ctx.createGain(), len = 7;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.5, when + 0.03);
    g.gain.exponentialRampToValueAtTime(0.18, when + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, when + len);
    o.connect(g); g.connect(this.master!); o.start(when); o.stop(when + len + 0.1);
    this.live.add({ o, end: when + len });
  }

  set(o: Partial<TanpuraOpts>) {
    this.opts = { ...this.opts, ...o };
    const ctx = this.ctx; if (!ctx || !this.master) return;
    if (o.volume !== undefined) this.master.gain.setTargetAtTime(o.volume, ctx.currentTime, 0.05);
    if (o.cents !== undefined) for (const l of this.live) l.o.detune.setTargetAtTime(o.cents, ctx.currentTime, 0.05);
    // a new key or first string is heard from the next pluck; the old strings fade away in a few seconds
  }

  async stop() {
    if (this.timer) clearInterval(this.timer); this.timer = null;
    const ctx = this.ctx, m = this.master; this.ctx = null; this.master = null; this.live.clear();
    if (!ctx || !m) return;
    m.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
    setTimeout(() => { ctx.close().catch(() => { /* already closed */ }); }, 700);
  }
  get playing() { return !!this.ctx; }
}
