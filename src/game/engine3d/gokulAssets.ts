import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {
  Direction,
  StarterBullockBreedId,
  StarterCowBreedId,
} from '../types/gokul';

export interface ManifestBoxCollider {
  type: 'box';
  center: [number, number, number];
  size: [number, number, number];
}

export interface ManifestEllipseCollider {
  type: 'zone';
  shape: 'ellipse';
  center: [number, number, number];
  radius: [number, number];
  tag?: string;
}

export type ManifestCollider = ManifestBoxCollider | ManifestEllipseCollider;

export interface ManifestAssetEntry {
  key: string;
  category: string;
  file: string;
  size_m?: { width: number; height: number; depth: number };
  colliders?: ManifestCollider[];
  roofNodes?: string[];
  triangles?: number;
}

export interface AssetManifest {
  version: string;
  units: string;
  assets: ManifestAssetEntry[];
}

export interface LayoutInstance {
  asset: string;
  name: string;
  position: [number, number, number];
  yaw?: number;
  scale?: number;
}

export interface SceneLayout {
  units: string;
  camera: {
    type: string;
    position: [number, number, number];
    target: [number, number, number];
    viewHeight: number;
  };
  instances: LayoutInstance[];
}

export const HD2D_BASE_URL = '/gokul-level1';

const PLAYER_DIR_ROW: Record<Direction, number> = {
  south: 0,
  west: 1,
  east: 2,
  north: 3,
};

const CATTLE_DIR_COL: Record<Direction, number> = {
  south: 0,
  west: 1,
  east: 2,
  north: 3,
};

function ensureCrispMaterial(mat: THREE.Material): void {
  const std = mat as THREE.MeshStandardMaterial;
  const isPixelMat = (std.name || '').startsWith('HD2D_');

  if (std.map) {
    std.map.colorSpace = THREE.SRGBColorSpace;
    if (isPixelMat) {
      std.map.magFilter = THREE.NearestFilter;
      std.map.minFilter = THREE.NearestFilter;
      std.map.generateMipmaps = false;
      std.map.needsUpdate = true;
    }
  }

  if (isPixelMat) {
    std.alphaTest = 0.5;
    std.transparent = false;
    std.side = THREE.DoubleSide;
    std.needsUpdate = true;
  }
}

export function setRoofVisible(obj: THREE.Object3D, visible: boolean): void {
  obj.traverse(child => {
    if (child.name && child.name.includes('__roof')) {
      child.visible = visible;
    }
  });
}

export class GokulAssetManager {
  private loader = new GLTFLoader();
  private texLoader = new THREE.TextureLoader();
  private baseUrl: string;
  private glbCache = new Map<string, Promise<THREE.Group>>();
  private texCache = new Map<string, Promise<THREE.Texture>>();

  manifest: AssetManifest | null = null;
  layout: SceneLayout | null = null;
  assetByKey = new Map<string, ManifestAssetEntry>();

  constructor(baseUrl = HD2D_BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  async loadMetadata(): Promise<{ manifest: AssetManifest; layout: SceneLayout }> {
    const [mRes, lRes] = await Promise.all([
      fetch(`${this.baseUrl}/asset_manifest.json`),
      fetch(`${this.baseUrl}/scene/scene_layout.json`),
    ]);

    if (!mRes.ok) throw new Error(`Failed to load asset_manifest.json (${mRes.status})`);
    if (!lRes.ok) throw new Error(`Failed to load scene_layout.json (${lRes.status})`);

    const manifest = (await mRes.json()) as AssetManifest;
    const layout = (await lRes.json()) as SceneLayout;

    this.manifest = manifest;
    this.layout = layout;
    this.assetByKey.clear();
    for (const entry of manifest.assets) {
      this.assetByKey.set(entry.key, entry);
    }

    return { manifest, layout };
  }

  private loadGLBTemplate(relativePath: string): Promise<THREE.Group> {
    const url = `${this.baseUrl}/${relativePath}`;
    let promise = this.glbCache.get(url);
    if (!promise) {
      promise = new Promise<THREE.Group>((resolve, reject) => {
        this.loader.load(
          url,
          gltf => {
            const root = gltf.scene;
            root.traverse(child => {
              const mesh = child as THREE.Mesh;
              if (mesh.isMesh) {
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                if (Array.isArray(mesh.material)) {
                  mesh.material.forEach(ensureCrispMaterial);
                } else if (mesh.material) {
                  ensureCrispMaterial(mesh.material);
                }
              }
            });
            resolve(root);
          },
          undefined,
          err => reject(err)
        );
      });
      this.glbCache.set(url, promise);
    }
    return promise;
  }

  async instantiate(key: string): Promise<THREE.Group> {
    const entry = this.assetByKey.get(key);
    if (!entry) {
      throw new Error(`Unknown asset key in manifest: ${key}`);
    }
    const template = await this.loadGLBTemplate(entry.file);
    const clone = template.clone(true);
    clone.name = key;
    return clone;
  }

  loadPixelTexture(relativePath: string): Promise<THREE.Texture> {
    const url = `${this.baseUrl}/${relativePath}`;
    let promise = this.texCache.get(url);
    if (!promise) {
      promise = new Promise<THREE.Texture>((resolve, reject) => {
        this.texLoader.load(
          url,
          tex => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.magFilter = THREE.NearestFilter;
            tex.minFilter = THREE.NearestFilter;
            tex.generateMipmaps = false;
            tex.needsUpdate = true;
            resolve(tex);
          },
          undefined,
          err => reject(err)
        );
      });
      this.texCache.set(url, promise);
    }
    return promise;
  }

  async makePlayerBillboard(): Promise<{
    group: THREE.Group;
    spriteMesh: THREE.Mesh;
    setFrame: (direction: Direction, frameCol: number) => void;
  }> {
    const baseTex = await this.loadPixelTexture('sprites/actors/player_48x64.png');
    const tex = baseTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(1 / 4, 1 / 4);
    tex.offset.set(0, 3 / 4);

    // 48x64 aspect => ~1.18m x 1.57m matches 3D village doors & roofs
    const w = 1.18;
    const h = 1.57;
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      alphaTest: 0.5,
      transparent: false,
      side: THREE.DoubleSide,
      roughness: 0.9,
      metalness: 0.0,
    });

    const spriteMesh = new THREE.Mesh(geo, mat);
    spriteMesh.position.y = h / 2;
    spriteMesh.castShadow = true;
    spriteMesh.receiveShadow = false;

    // Subtle soft ground-contact shadow disc for HD-2D grounding
    const shadowDisc = createContactShadow(0.46, 0.28);

    const group = new THREE.Group();
    group.name = 'Player_Billboard';
    group.add(shadowDisc);
    group.add(spriteMesh);

    const setFrame = (direction: Direction, frameCol: number) => {
      const col = ((Math.floor(frameCol) % 4) + 4) % 4;
      const row = PLAYER_DIR_ROW[direction];
      tex.offset.set(col / 4, (3 - row) / 4);
    };

    return { group, spriteMesh, setFrame };
  }

  async makeCattleBillboard(
    breedId: StarterCowBreedId | StarterBullockBreedId,
    initialDirection: Direction = 'south',
    scale = 1
  ): Promise<{
    group: THREE.Group;
    spriteMesh: THREE.Mesh;
    setDirection: (direction: Direction) => void;
  }> {
    const baseTex = await this.loadPixelTexture(`sprites/actors/${breedId}_112x96.png`);
    const tex = baseTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(1 / 4, 1);
    tex.offset.set(CATTLE_DIR_COL[initialDirection] / 4, 0);

    // 112x96 aspect => ~1.82m x 1.56m scaled gently by breed
    const w = 1.82 * scale;
    const h = 1.56 * scale;
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      alphaTest: 0.5,
      transparent: false,
      side: THREE.DoubleSide,
      roughness: 0.9,
      metalness: 0.0,
    });

    const spriteMesh = new THREE.Mesh(geo, mat);
    spriteMesh.position.y = h / 2;
    spriteMesh.castShadow = true;
    spriteMesh.receiveShadow = false;

    const shadowDisc = createContactShadow(0.76 * scale, 0.42 * scale);

    const group = new THREE.Group();
    group.name = `Cattle_Billboard_${breedId}`;
    group.add(shadowDisc);
    group.add(spriteMesh);

    const setDirection = (direction: Direction) => {
      tex.offset.set(CATTLE_DIR_COL[direction] / 4, 0);
    };

    return { group, spriteMesh, setDirection };
  }

  dispose(): void {
    this.glbCache.clear();
    this.texCache.clear();
    this.assetByKey.clear();
  }
}

let cachedShadowTex: THREE.CanvasTexture | null = null;

export function createContactShadow(radiusX: number, radiusZ: number): THREE.Mesh {
  if (!cachedShadowTex && typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      grad.addColorStop(0, 'rgba(30, 22, 14, 0.42)');
      grad.addColorStop(0.6, 'rgba(30, 22, 14, 0.18)');
      grad.addColorStop(1, 'rgba(30, 22, 14, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    cachedShadowTex = new THREE.CanvasTexture(canvas);
    cachedShadowTex.needsUpdate = true;
  }

  const geo = new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: cachedShadowTex,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.02;
  return mesh;
}
