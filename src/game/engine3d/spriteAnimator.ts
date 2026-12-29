import * as THREE from 'three';
import type { Direction } from '../types/gokul';
import { createContactShadow } from './gokulAssets';
import { EXPANSION_BASE_URL } from './WorldManager';

export interface SpriteSheetEvent {
  frame: number;
  cue: string;
}

export interface AnimatedSheetMeta {
  key: string;
  action: string;
  path: string;
  cellWidth: number;
  cellHeight: number;
  columns: number;
  rows: number;
  directionRows: Record<Direction, number>;
  frames: number[];
  fps: number;
  loop: boolean;
  origin: { x: number; y: number };
  events?: SpriteSheetEvent[];
}

interface AnimationManifestFile {
  style?: string;
  sheets: AnimatedSheetMeta[];
}

let cachedManifestPromise: Promise<AnimatedSheetMeta[]> | null = null;
const sharedTextureCache = new Map<string, Promise<THREE.Texture>>();
const sharedTexLoader = new THREE.TextureLoader();

export function loadAnimatedManifest(baseUrl = EXPANSION_BASE_URL): Promise<AnimatedSheetMeta[]> {
  if (!cachedManifestPromise) {
    const root = baseUrl.replace(/\/$/, '');
    cachedManifestPromise = fetch(`${root}/sprites/animated/animation_manifest.json`)
      .then(res => {
        if (!res.ok) throw new Error(`Animation manifest HTTP ${res.status}`);
        return res.json() as Promise<AnimationManifestFile>;
      })
      .then(data => data.sheets || [])
      .catch(err => {
        cachedManifestPromise = null;
        throw err;
      });
  }
  return cachedManifestPromise;
}

function loadSheetTexture(path: string, columns: number, rows: number, baseUrl = EXPANSION_BASE_URL): Promise<THREE.Texture> {
  const root = baseUrl.replace(/\/$/, '');
  const fullUrl = `${root}/${path}`;
  let p = sharedTextureCache.get(fullUrl);
  if (!p) {
    p = sharedTexLoader
      .loadAsync(fullUrl)
      .then(tex => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.generateMipmaps = false;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.repeat.set(1 / columns, 1 / rows);
        tex.needsUpdate = true;
        return tex;
      })
      .catch(err => {
        sharedTextureCache.delete(fullUrl);
        throw err;
      });
    sharedTextureCache.set(fullUrl, p);
  }
  // Clone lightweight texture handle so multiple instances can hold independent UV offsets
  return p.then(base => {
    const clone = base.clone();
    clone.repeat.set(1 / columns, 1 / rows);
    clone.needsUpdate = true;
    return clone;
  });
}

export interface AnimatedSpriteInstance {
  group: THREE.Group;
  mesh: THREE.Mesh;
  play: (action: string, opts?: { restart?: boolean }) => Promise<void>;
  update: (dt: number) => void;
  setDirection: (dir: Direction) => void;
  faceCameraYaw: (yaw: number) => void;
  getAction: () => string;
  availableActions: string[];
  dispose: () => void;
}

export async function createAnimatedSprite(
  actorKey: string,
  options: {
    worldHeight?: number;
    shadowRadius?: [number, number] | null;
    initialAction?: string;
    initialDirection?: Direction;
    baseUrl?: string;
    onEvent?: (cue: string, action: string, frame: number) => void;
    onFinished?: (action: string) => void;
  } = {}
): Promise<AnimatedSpriteInstance> {
  const baseUrl = options.baseUrl ?? EXPANSION_BASE_URL;
  const worldHeight = options.worldHeight ?? 2.48;
  const sheets = (await loadAnimatedManifest(baseUrl)).filter(s => s.key === actorKey);
  if (!sheets.length) {
    throw new Error(`No animated sprite sheets for actor "${actorKey}"`);
  }

  const group = new THREE.Group();
  group.name = `AnimSprite_${actorKey}`;

  if (options.shadowRadius !== null) {
    const [rx, rz] = options.shadowRadius ?? [0.55, 0.32];
    group.add(createContactShadow(rx, rz));
  }

  const mat = new THREE.MeshStandardMaterial({
    alphaTest: 0.5,
    transparent: false,
    side: THREE.DoubleSide,
    roughness: 0.95,
    metalness: 0.0,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  group.add(mesh);

  let current: AnimatedSheetMeta | null = null;
  let action = '';
  let dir: Direction = options.initialDirection ?? 'south';
  let frame = 0;
  let elapsed = 0;
  let finished = false;
  let ticket = 0;
  let activeTex: THREE.Texture | null = null;

  const instanceTexCache = new Map<string, THREE.Texture>();

  const updateUV = () => {
    if (!current || !mat.map) return;
    const row = current.directionRows[dir] ?? 0;
    mat.map.offset.set(frame / current.columns, 1 - (row + 1) / current.rows);
  };

  const play = async (nextAction: string, opts?: { restart?: boolean }) => {
    if (nextAction === action && !opts?.restart) return;
    const meta = sheets.find(s => s.action === nextAction);
    if (!meta) return;

    const myTicket = ++ticket;
    let tex = instanceTexCache.get(meta.path);
    if (!tex) {
      tex = await loadSheetTexture(meta.path, meta.columns, meta.rows, baseUrl);
      instanceTexCache.set(meta.path, tex);
    }
    if (myTicket !== ticket) return;

    current = meta;
    action = nextAction;
    activeTex = tex;
    frame = 0;
    elapsed = 0;
    finished = false;

    mat.map = tex;
    mat.needsUpdate = true;
    mesh.scale.set((worldHeight * meta.cellWidth) / meta.cellHeight, worldHeight, 1);
    mesh.position.y = worldHeight * (meta.origin.y - 0.5);
    updateUV();
  };

  const update = (dt: number) => {
    if (!current || finished || !activeTex) return;
    elapsed += Math.min(0.25, Math.max(0, dt));
    const step = 1 / Math.max(1, current.fps);
    while (elapsed >= step) {
      elapsed -= step;
      if (frame === current.columns - 1 && !current.loop) {
        finished = true;
        options.onFinished?.(action);
        break;
      }
      frame = (frame + 1) % current.columns;
      if (current.events?.length) {
        for (const ev of current.events) {
          if (ev.frame === frame) options.onEvent?.(ev.cue, action, frame);
        }
      }
    }
    updateUV();
  };

  const setDirection = (nextDir: Direction) => {
    if (nextDir === dir) return;
    dir = nextDir;
    updateUV();
  };

  const faceCameraYaw = (yaw: number) => {
    mesh.rotation.y = yaw;
  };

  const initial =
    options.initialAction && sheets.some(s => s.action === options.initialAction)
      ? options.initialAction
      : sheets.some(s => s.action === 'idle')
        ? 'idle'
        : sheets[0].action;
  await play(initial, { restart: true });

  return {
    group,
    mesh,
    play,
    update,
    setDirection,
    faceCameraYaw,
    getAction: () => action,
    availableActions: sheets.map(s => s.action),
    dispose: () => {
      instanceTexCache.forEach(t => t.dispose());
      instanceTexCache.clear();
      mat.dispose();
      mesh.geometry.dispose();
    },
  };
}

/** Convert world-space horizontal velocity (dx, dz) into camera-relative 4-way facing. */
export function cameraRelativeFacing(dx: number, dz: number, cameraYaw: number): Direction {
  const c = Math.cos(cameraYaw);
  const s = Math.sin(cameraYaw);
  const x = c * dx - s * dz;
  const z = s * dx + c * dz;
  if (Math.abs(x) > Math.abs(z)) {
    return x > 0 ? 'east' : 'west';
  }
  return z > 0 ? 'south' : 'north';
}
