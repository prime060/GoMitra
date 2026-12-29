import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Direction, GokulMapId, GokulSaveStateV1 } from '../types/gokul';
import type { ManifestCollider } from './gokulAssets';

export const EXPANSION_BASE_URL = '/gomitra-expansion';

export const MAP_ROUTES: Record<GokulMapId, string> = {
  gokulam: '/gokul',
  forest: '/gokul/forest',
  marketplace: '/gokul/marketplace',
};

export const MAP_LABELS: Record<GokulMapId, string> = {
  gokulam: 'Gokulam',
  forest: 'Forest',
  marketplace: 'Marketplace',
};

export const MAP_SUBTITLES: Record<GokulMapId, string> = {
  gokulam: 'Expansive Cattle Sanctuary (120×120m)',
  forest: 'Sacred Indian Vanam (300×300m)',
  marketplace: 'Living Gram Haat (70×65m)',
};

export interface ExpansionAssetEntry {
  key: string;
  category: string;
  file: string;
  description?: string;
  size_m?: { width: number; height: number; depth: number };
  colliders?: ManifestCollider[];
  roofNodes?: string[];
  triangles?: number;
}

export interface ExpansionManifest {
  version: string;
  units: string;
  assets: ExpansionAssetEntry[];
  maps: Record<
    GokulMapId,
    {
      layout: string;
      demo: string;
      heightfield: string;
    }
  >;
}

export interface MapGateDefinition {
  destination: GokulMapId;
  position: [number, number, number];
  triggerRadius: number;
  arrival: [number, number, number];
  prompt: string;
  confirmRequired: boolean;
}

export interface MapLayoutInstance {
  asset: string;
  name: string;
  position: [number, number, number];
  yaw?: number;
  scale?: number;
  role?: string;
}

export interface MapLayoutData {
  id: GokulMapId;
  route: string;
  size_m: { width: number; depth: number } | [number, number] | number;
  playerSpawn: [number, number, number];
  camera: {
    viewHeight: number;
    minScale: number;
    maxScale: number;
    pitchDegrees: [number, number];
    boundaryPadding: number;
  };
  playableBounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  terrainHeightfield: string;
  gates: MapGateDefinition[];
  instances: MapLayoutInstance[];
  notes?: string[];
}

export interface HeightfieldData {
  width: number;
  depth: number;
  minX: number;
  minZ: number;
  stepX: number;
  stepZ: number;
  heights: number[][];
}

export interface MapBundle {
  manifest: ExpansionManifest;
  layout: MapLayoutData;
  heightfield: HeightfieldData;
}

/**
 * Exact triangle-diagonal terrain height interpolation matching the exporter's mesh grid.
 */
export function sampleTerrainHeight(field: HeightfieldData | null, x: number, z: number): number {
  if (!field || !field.heights?.length) return 0;
  const u = Math.max(0, Math.min(field.width - 1, (x - field.minX) / field.stepX));
  const v = Math.max(0, Math.min(field.depth - 1, (z - field.minZ) / field.stepZ));
  const i = Math.min(field.width - 2, Math.floor(u));
  const j = Math.min(field.depth - 2, Math.floor(v));
  const a = u - i;
  const b = v - j;
  const row0 = field.heights[j];
  const row1 = field.heights[j + 1];
  if (!row0 || !row1) return 0;
  const p = row0[i] ?? 0;
  const q = row0[i + 1] ?? 0;
  const r = row1[i] ?? 0;
  const t = row1[i + 1] ?? 0;
  return b >= a ? p + (t - r) * a + (r - p) * b : p + (q - p) * a + (t - q) * b;
}

function decorateMeshMaterials(obj: THREE.Object3D): void {
  obj.traverse(child => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      const std = m as THREE.MeshStandardMaterial;
      if (!std) continue;
      if (std.map) {
        std.map.colorSpace = THREE.SRGBColorSpace;
        if ((std.name || '').startsWith('HD2D_')) {
          std.map.magFilter = THREE.NearestFilter;
          std.map.minFilter = THREE.NearestFilter;
          std.map.generateMipmaps = false;
          std.map.needsUpdate = true;
        }
      }
      if ((std.name || '').startsWith('HD2D_')) {
        std.alphaTest = 0.5;
        std.transparent = false;
        std.side = THREE.DoubleSide;
        std.needsUpdate = true;
      }
    }
  });
}

export function setExpansionRoofVisible(obj: THREE.Object3D, visible: boolean): void {
  obj.traverse(node => {
    if (node.name && (node.name.includes('__roof') || node.name.includes('roof_'))) {
      node.visible = visible;
    }
  });
}

/**
 * Central WorldManager coordinating manifest caching, lazy map metadata preloading,
 * shared GLB caching, chunk streaming, terrain heights, and transition state across
 * Gokulam (/gokul), Forest (/gokul/forest), and Marketplace (/gokul/marketplace).
 */
class GokulWorldManager {
  private loader = new GLTFLoader();
  private manifestPromise: Promise<ExpansionManifest> | null = null;
  private assetLookup = new Map<string, ExpansionAssetEntry>();
  private glbCache = new Map<string, Promise<THREE.Group>>();
  private mapDataCache = new Map<GokulMapId, Promise<MapBundle>>();
  private currentMapId: GokulMapId = 'gokulam';
  private mapListeners = new Set<(mapId: GokulMapId) => void>();

  public getCurrentMap(): GokulMapId {
    return this.currentMapId;
  }

  public setCurrentMap(mapId: GokulMapId): void {
    if (this.currentMapId === mapId) return;
    this.currentMapId = mapId;
    this.mapListeners.forEach(fn => fn(mapId));
  }

  /** Hook for Milestones 8 & 9 AudioManager to crossfade map-specific beds cleanly */
  public onMapChange(listener: (mapId: GokulMapId) => void): () => void {
    this.mapListeners.add(listener);
    return () => this.mapListeners.delete(listener);
  }

  public async loadManifest(): Promise<ExpansionManifest> {
    if (!this.manifestPromise) {
      this.manifestPromise = fetch(`${EXPANSION_BASE_URL}/asset_manifest.json`)
        .then(res => {
          if (!res.ok) throw new Error(`Expansion manifest HTTP ${res.status}`);
          return res.json() as Promise<ExpansionManifest>;
        })
        .then(manifest => {
          this.assetLookup.clear();
          for (const a of manifest.assets) {
            this.assetLookup.set(a.key, a);
          }
          return manifest;
        })
        .catch(err => {
          this.manifestPromise = null;
          throw err;
        });
    }
    return this.manifestPromise;
  }

  public getAssetMeta(key: string): ExpansionAssetEntry | undefined {
    return this.assetLookup.get(key);
  }

  /** Lazy-loads and caches layout + heightfield metadata for a single map without building 3D geometry. */
  public async loadMapBundle(mapId: GokulMapId): Promise<MapBundle> {
    let job = this.mapDataCache.get(mapId);
    if (!job) {
      job = (async () => {
        const manifest = await this.loadManifest();
        const entry = manifest.maps[mapId];
        if (!entry) throw new Error(`Unknown map id: ${mapId}`);
        const [layoutRes, hfRes] = await Promise.all([
          fetch(`${EXPANSION_BASE_URL}/${entry.layout}`),
          fetch(`${EXPANSION_BASE_URL}/${entry.heightfield}`),
        ]);
        if (!layoutRes.ok) throw new Error(`Failed loading ${mapId} layout (${layoutRes.status})`);
        if (!hfRes.ok) throw new Error(`Failed loading ${mapId} heightfield (${hfRes.status})`);
        const layout = (await layoutRes.json()) as MapLayoutData;
        const heightfield = (await hfRes.json()) as HeightfieldData;
        return { manifest, layout, heightfield };
      })().catch(err => {
        this.mapDataCache.delete(mapId);
        throw err;
      });
      this.mapDataCache.set(mapId, job);
    }
    return job;
  }

  /** Lightweight destination preload while the player stands near a gateway */
  public preloadMapMetadata(mapId: GokulMapId): void {
    void this.loadMapBundle(mapId).catch(() => {
      // Non-fatal speculative preload
    });
  }

  public async instantiateAsset(key: string): Promise<THREE.Group> {
    await this.loadManifest();
    const meta = this.assetLookup.get(key);
    if (!meta) {
      throw new Error(`Unknown expansion asset: ${key}`);
    }
    let promise = this.glbCache.get(meta.file);
    if (!promise) {
      promise = this.loader
        .loadAsync(`${EXPANSION_BASE_URL}/${meta.file}`)
        .then(gltf => {
          decorateMeshMaterials(gltf.scene);
          return gltf.scene;
        })
        .catch(err => {
          this.glbCache.delete(meta.file);
          throw err;
        });
      this.glbCache.set(meta.file, promise);
    }
    const template = await promise;
    const clone = template.clone(true);
    clone.name = key;
    clone.userData.assetMeta = meta;
    return clone;
  }

  /** Compute safe spawn position for entering a map (honours pending gateway arrival first, then saved pos, then layout spawn). */
  public resolveSpawn(
    save: GokulSaveStateV1,
    mapId: GokulMapId,
    layout: MapLayoutData
  ): { x: number; z: number; direction: Direction; clearPending: boolean } {
    if (save.pendingArrival && save.pendingArrival.mapId === mapId) {
      return {
        x: save.pendingArrival.x,
        z: save.pendingArrival.z,
        direction: save.pendingArrival.direction,
        clearPending: true,
      };
    }

    const saved = save.player.posByMap?.[mapId];
    if (
      saved &&
      Number.isFinite(saved.x) &&
      Number.isFinite(saved.z) &&
      saved.x >= layout.playableBounds.minX &&
      saved.x <= layout.playableBounds.maxX &&
      saved.z >= layout.playableBounds.minZ &&
      saved.z <= layout.playableBounds.maxZ
    ) {
      return {
        x: saved.x,
        z: saved.z,
        direction: saved.direction || 'south',
        clearPending: false,
      };
    }

    return {
      x: layout.playerSpawn[0],
      z: layout.playerSpawn[2],
      direction: 'north',
      clearPending: false,
    };
  }
}

export const WorldManager = new GokulWorldManager();
