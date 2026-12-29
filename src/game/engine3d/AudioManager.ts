import type { GokulMapId } from '../types/gokul';
import { EXPANSION_BASE_URL } from './WorldManager';

export type AudioChannel =
  | 'master'
  | 'music'
  | 'ambience'
  | 'animal'
  | 'npc'
  | 'action'
  | 'ui';

export interface AudioPreferences {
  gains: Record<AudioChannel, number>;
  muted: boolean;
}

interface AudioAssetMeta {
  key: string;
  wav: string;
  mp3: string;
  duration: number;
  loop: boolean;
  spatial: boolean;
}

interface AudioMapMeta {
  music: string | null;
  ambience: string | null;
  spatialLoops: string[];
  occasionalSfx: string[];
}

interface AudioManifest {
  defaultGains: Record<AudioChannel, number>;
  maps: Record<GokulMapId, AudioMapMeta>;
  assets: AudioAssetMeta[];
}

interface ActiveVoice {
  source: AudioBufferSourceNode;
  vol: GainNode;
  panner?: PannerNode;
  channel: Exclude<AudioChannel, 'master'>;
  priority: number;
}

const PREFS_KEY = 'gomitra_audio_prefs_v1';

const DEFAULT_GAINS: Record<AudioChannel, number> = {
  master: 0.75,
  music: 0.25,
  ambience: 0.2,
  animal: 0.3,
  npc: 0.35,
  action: 0.6,
  ui: 0.5,
};

/**
 * Centralized Web Audio engine for GoMitra GOKUL across all three maps.
 * - Single shared AudioContext unlocked safely after first user gesture
 * - 7 gain-staged buses with limiter, ducking, cooldowns & 12-voice concurrency cap
 * - Gapless WAV loop crossfading between Gokulam (bansuri), Forest & Marketplace
 * - HRTF 3D spatial loops (river, breeze, insects) & surface-specific footstep variants
 */
class GoMitraAudioManager {
  private baseUrl = EXPANSION_BASE_URL;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private channels: Partial<Record<Exclude<AudioChannel, 'master'>, GainNode>> = {};
  private manifestPromise: Promise<AudioManifest> | null = null;
  private bufferCache = new Map<string, Promise<AudioBuffer>>();

  private bedLoops: ActiveVoice[] = [];
  private spatialLoops: ActiveVoice[] = [];
  private activeVoices = new Set<ActiveVoice>();
  private cooldowns = new Map<string, number>();

  private currentMap: GokulMapId | null = null;
  private desiredMap: GokulMapId | null = null;
  private mapTicket = 0;
  private duckTicket = 0;
  private unlocked = false;
  private muted = false;
  private gains: Record<AudioChannel, number> = { ...DEFAULT_GAINS };

  constructor() {
    this.loadPreferences();
  }

  private loadPreferences(): void {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<AudioPreferences>;
      if (parsed.gains) {
        for (const k of Object.keys(DEFAULT_GAINS) as AudioChannel[]) {
          const v = parsed.gains[k];
          if (typeof v === 'number' && Number.isFinite(v)) {
            this.gains[k] = Math.max(0, Math.min(1, v));
          }
        }
      }
      if (typeof parsed.muted === 'boolean') {
        this.muted = parsed.muted;
      }
    } catch {
      // Ignore storage errors
    }
  }

  private savePreferences(): void {
    if (typeof window === 'undefined') return;
    try {
      const payload: AudioPreferences = { gains: this.gains, muted: this.muted };
      localStorage.setItem(PREFS_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }

  public getPreferences(): AudioPreferences {
    return { gains: { ...this.gains }, muted: this.muted };
  }

  private loadManifest(): Promise<AudioManifest> {
    if (!this.manifestPromise) {
      this.manifestPromise = fetch(`${this.baseUrl}/audio/audio_manifest.json`)
        .then(res => {
          if (!res.ok) throw new Error(`Audio manifest HTTP ${res.status}`);
          return res.json() as Promise<AudioManifest>;
        })
        .catch(err => {
          this.manifestPromise = null;
          throw err;
        });
    }
    return this.manifestPromise;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.gains.master;

      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.knee.value = 8;
      limiter.ratio.value = 6;
      this.masterGain.connect(limiter).connect(this.ctx.destination);

      const keys: Exclude<AudioChannel, 'master'>[] = [
        'music',
        'ambience',
        'animal',
        'npc',
        'action',
        'ui',
      ];
      for (const k of keys) {
        const g = this.ctx.createGain();
        g.gain.value = this.gains[k];
        g.connect(this.masterGain);
        this.channels[k] = g;
      }
    }
    return this.ctx;
  }

  /** Must be called from a user gesture (click / keydown / pointerdown). */
  public async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state !== 'running') {
        await ctx.resume();
      }
      this.unlocked = ctx.state === 'running';
      if (this.unlocked && this.desiredMap && this.currentMap !== this.desiredMap) {
        void this.enterMap(this.desiredMap);
      }
      return this.unlocked;
    } catch {
      return false;
    }
  }

  public isUnlocked(): boolean {
    return this.unlocked && this.ctx?.state === 'running';
  }

  public setVolume(channel: AudioChannel, value: number): void {
    const clamped = Math.max(0, Math.min(1, Number(value) || 0));
    this.gains[channel] = clamped;
    this.savePreferences();

    if (!this.ctx) return;
    if (channel === 'master') {
      this.masterGain?.gain.setTargetAtTime(
        this.muted ? 0 : clamped,
        this.ctx.currentTime,
        0.04
      );
    } else {
      this.channels[channel]?.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.04);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.savePreferences();
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(muted ? 0 : this.gains.master, this.ctx.currentTime, 0.03);
  }

  private async loadBuffer(key: string): Promise<AudioBuffer> {
    const ctx = this.ensureContext();
    if (!ctx) throw new Error('AudioContext unavailable');
    let p = this.bufferCache.get(key);
    if (!p) {
      p = (async () => {
        const manifest = await this.loadManifest();
        const meta = manifest.assets.find(a => a.key === key);
        if (!meta) throw new Error(`Unknown audio clip: ${key}`);
        const res = await fetch(`${this.baseUrl}/${meta.wav}`);
        if (!res.ok) throw new Error(`Audio fetch failed (${res.status}): ${key}`);
        const arr = await res.arrayBuffer();
        return ctx.decodeAudioData(arr);
      })().catch(err => {
        this.bufferCache.delete(key);
        throw err;
      });
      this.bufferCache.set(key, p);
    }
    return p;
  }

  private createVoice(
    buffer: AudioBuffer,
    channel: Exclude<AudioChannel, 'master'>,
    opts: { position?: [number, number, number] | null; loop?: boolean; gain?: number; rate?: number; priority?: number } = {}
  ): ActiveVoice | null {
    const ctx = this.ctx;
    const bus = this.channels[channel];
    if (!ctx || !bus) return null;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = Boolean(opts.loop);
    source.playbackRate.value = opts.rate ?? 1;

    const vol = ctx.createGain();
    vol.gain.value = opts.gain ?? 1;
    source.connect(vol);

    let panner: PannerNode | undefined;
    if (opts.position) {
      panner = ctx.createPanner();
      panner.panningModel = 'HRTF';
      panner.distanceModel = 'inverse';
      panner.refDistance = 3;
      panner.maxDistance = 55;
      panner.rolloffFactor = 1.1;
      panner.positionX.value = opts.position[0];
      panner.positionY.value = opts.position[1];
      panner.positionZ.value = opts.position[2];
      vol.connect(panner).connect(bus);
    } else {
      vol.connect(bus);
    }

    const voice: ActiveVoice = { source, vol, panner, channel, priority: opts.priority ?? 1 };
    source.onended = () => {
      this.activeVoices.delete(voice);
      try {
        source.disconnect();
        vol.disconnect();
        panner?.disconnect();
      } catch {
        // Ignore already disconnected
      }
    };
    return voice;
  }

  public stopSpatialLoops(): void {
    const now = this.ctx?.currentTime ?? 0;
    for (const v of this.spatialLoops) {
      try {
        v.vol.gain.cancelScheduledValues(now);
        v.vol.gain.setTargetAtTime(0, now, 0.15);
        v.source.stop(now + 0.5);
      } catch {
        // Ignore
      }
    }
    this.spatialLoops = [];
  }

  /** Crossfade seamlessly into a map's music and ambient beds. */
  public async enterMap(mapId: GokulMapId, fadeSec = 1.4): Promise<void> {
    this.desiredMap = mapId;
    // Prefetch manifest even before user interaction
    const manifestJob = this.loadManifest();
    if (!this.isUnlocked()) return;
    if (this.currentMap === mapId) return;

    const myTicket = ++this.mapTicket;
    try {
      const manifest = await manifestJob;
      const m = manifest.maps[mapId];
      if (!m || myTicket !== this.mapTicket || !this.ctx) return;

      const beds: [Exclude<AudioChannel, 'master'>, string][] = [];
      if (m.music) beds.push(['music', m.music]);
      if (m.ambience) beds.push(['ambience', m.ambience]);

      const loaded = await Promise.all(
        beds.map(async ([ch, key]) => [ch, await this.loadBuffer(key)] as const)
      );
      if (myTicket !== this.mapTicket || !this.ctx) return;

      const now = this.ctx.currentTime;
      for (const old of this.bedLoops) {
        try {
          old.vol.gain.cancelScheduledValues(now);
          old.vol.gain.setTargetAtTime(0, now, fadeSec / 4);
          old.source.stop(now + fadeSec + 0.15);
        } catch {
          // Ignore
        }
      }

      this.bedLoops = [];
      for (const [ch, buf] of loaded) {
        const v = this.createVoice(buf, ch, { loop: true, gain: 0, priority: 10 });
        if (!v) continue;
        v.vol.gain.setValueAtTime(0, now);
        v.vol.gain.linearRampToValueAtTime(1, now + fadeSec);
        v.source.start();
        this.bedLoops.push(v);
      }
      this.currentMap = mapId;
    } catch {
      // Non-fatal audio load issue
    }
  }

  public async attachSpatialLoop(
    key: string,
    position: [number, number, number],
    gain = 0.55
  ): Promise<void> {
    if (!this.isUnlocked()) return;
    try {
      const buf = await this.loadBuffer(key);
      const v = this.createVoice(buf, 'ambience', { position, loop: true, gain, priority: 8 });
      if (!v) return;
      v.source.start();
      this.spatialLoops.push(v);
    } catch {
      // Ignore
    }
  }

  public async play(
    key: string,
    opts: {
      channel?: Exclude<AudioChannel, 'master'>;
      position?: [number, number, number] | null;
      gain?: number;
      cooldownMs?: number;
      priority?: number;
      rate?: number;
    } = {}
  ): Promise<void> {
    if (!this.isUnlocked() || !this.ctx) return;
    const channel = opts.channel ?? 'action';
    const cooldownMs = opts.cooldownMs ?? 300;
    const nowPerf = performance.now();
    if (nowPerf - (this.cooldowns.get(key) ?? -Infinity) < cooldownMs) return;

    const priority = opts.priority ?? 1;
    if (this.activeVoices.size >= 12) {
      let victim: ActiveVoice | undefined;
      this.activeVoices.forEach(v => {
        if (!victim && v.priority < priority) victim = v;
      });
      if (!victim) return;
      try {
        (victim as ActiveVoice).source.stop();
      } catch {
        // Ignore
      }
    }

    this.cooldowns.set(key, nowPerf);
    try {
      const buf = await this.loadBuffer(key);
      const v = this.createVoice(buf, channel, {
        position: opts.position,
        gain: opts.gain ?? 1,
        rate: opts.rate ?? 1,
        priority,
      });
      if (!v) return;
      this.activeVoices.add(v);
      v.source.start();
    } catch {
      // Ignore non-fatal audio issue
    }
  }

  public async footstep(
    surface: 'grass' | 'dirt' | 'stone' = 'dirt',
    position?: [number, number, number]
  ): Promise<void> {
    if (!this.isUnlocked()) return;
    const maxVariant = surface === 'grass' ? 2 : 3;
    const idx = 1 + Math.floor(Math.random() * maxVariant);
    await this.play(`step_${surface}_${idx}`, {
      channel: 'action',
      position: position ?? null,
      gain: 0.55,
      cooldownMs: 140,
      priority: 1,
      rate: 0.94 + Math.random() * 0.12,
    });
  }

  public duck(durationMs = 1100): void {
    if (!this.ctx) return;
    const ticket = ++this.duckTicket;
    const now = this.ctx.currentTime;
    for (const ch of ['music', 'ambience'] as const) {
      this.channels[ch]?.gain.setTargetAtTime(this.gains[ch] * 0.5, now, 0.1);
    }
    window.setTimeout(() => {
      if (ticket !== this.duckTicket || !this.ctx) return;
      for (const ch of ['music', 'ambience'] as const) {
        this.channels[ch]?.gain.setTargetAtTime(this.gains[ch], this.ctx.currentTime, 0.18);
      }
    }, durationMs);
  }

  public setListener(pos: [number, number, number], forward: [number, number, number] = [0, 0, -1]): void {
    if (!this.ctx) return;
    const l = this.ctx.listener;
    if (l.positionX) {
      const now = this.ctx.currentTime;
      l.positionX.setValueAtTime(pos[0], now);
      l.positionY.setValueAtTime(pos[1], now);
      l.positionZ.setValueAtTime(pos[2], now);
      l.forwardX.setValueAtTime(forward[0], now);
      l.forwardY.setValueAtTime(forward[1], now);
      l.forwardZ.setValueAtTime(forward[2], now);
      l.upX.setValueAtTime(0, now);
      l.upY.setValueAtTime(1, now);
      l.upZ.setValueAtTime(0, now);
    }
  }
}

export const AudioManager = new GoMitraAudioManager();
