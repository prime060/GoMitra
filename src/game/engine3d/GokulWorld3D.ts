import * as THREE from 'three';
import {
  ActiveInteractionPrompt,
  Direction,
  FarmPlotState,
  GokulAnimal,
  GokulSaveStateV1,
  InteractionKind,
} from '../types/gokul';
import { CROPS } from '../data/items-and-recipes';
import { getPlotProgress } from '../systems/simulation';
import {
  GokulAssetManager,
  LayoutInstance,
  setRoofVisible,
} from './gokulAssets';
import {
  Hd2dCameraController,
  Hd2dCameraSnapshot,
} from './Hd2dCameraController';

interface BoxCollider2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

interface EllipseZone2D {
  cx: number;
  cz: number;
  rx: number;
  rz: number;
}

interface InteractionPoint {
  id: string;
  kind: InteractionKind;
  x: number;
  z: number;
  radius: number;
  label: string;
  sublabel?: string;
  plotId?: number;
  animalId?: string;
}

interface SwayItem {
  object: THREE.Object3D;
  baseRotZ: number;
  baseRotX: number;
  phase: number;
  amp: number;
}

interface PlotVisual {
  plotId: number;
  x: number;
  z: number;
  cropGroup: THREE.Group;
  indicatorRing: THREE.Mesh;
  moisturePatch: THREE.Mesh;
  renderedKey: string;
}

interface CattleEntity {
  animalId: string;
  x: number;
  z: number;
  baseDir: Direction;
  group: THREE.Group;
  spriteMesh: THREE.Mesh;
  setDirection: (d: Direction) => void;
}

interface OccludableItem {
  root: THREE.Object3D;
  meshes: THREE.Mesh[];
  targetOpacity: number;
  currentOpacity: number;
  materialsCloned: boolean;
  originals: {
    transparent: boolean;
    opacity: number;
    depthWrite: boolean;
    alphaTest: number;
  }[];
}

export interface GokulWorld3DCallbacks {
  getInitialSave: () => GokulSaveStateV1;
  onProgress?: (label: string, ratio: number) => void;
  onReady?: () => void;
  onError?: (message: string) => void;
  onCameraChange?: (snapshot: Hd2dCameraSnapshot) => void;
  onPromptChange: (prompt: ActiveInteractionPrompt | null) => void;
  onInteract: (prompt: ActiveInteractionPrompt) => void;
  onPlayerMoveSave: (x: number, z: number, direction: Direction) => void;
  onToggleInventory: () => void;
  onToggleMap: () => void;
  onTogglePause: () => void;
  onTimeTick: (minutes: number) => void;
}

// World bounds in glTF Y-up metres matching scene_layout.json terrain footprint
const WORLD_MIN_X = -11.9;
const WORLD_MAX_X = 11.9;
const WORLD_MIN_Z = -12.3;
const WORLD_MAX_Z = 12.1;

// Exact plot positions from public/gokul-level1/scene/scene_layout.json
const PLOT_COORDS: Record<number, { x: number; z: number }> = {
  1: { x: 5.0, z: 6.35 },
  2: { x: 9.2, z: 6.35 },
  3: { x: 7.1, z: 10.35 },
};

// Actor starter positions matching scene_layout.json
const DEFAULT_PLAYER_SPAWN = { x: 0.2, z: 2.1, direction: 'south' as Direction };
const COW_WORLD_POS = { x: -2.35, z: 3.3, baseDir: 'east' as Direction };
const BULLOCK_WORLD_POS = { x: 2.65, z: 3.5, baseDir: 'west' as Direction };

// Walkable bridge deck over the pond (exempts pond ellipse collision)
const BRIDGE_DECK: BoxCollider2D = {
  minX: -8.3,
  maxX: -6.3,
  minZ: 8.4,
  maxZ: 12.1,
};

const SKIP_STATIC_ACTORS = new Set([
  'player_south',
  'player_north',
  'player_east',
  'player_west',
  'gir_cow_east',
  'gir_cow_west',
  'gir_cow_north',
  'gir_cow_south',
  'sahiwal_cow_east',
  'sahiwal_cow_west',
  'sahiwal_cow_north',
  'sahiwal_cow_south',
  'kangayam_bullock_east',
  'kangayam_bullock_west',
  'kangayam_bullock_north',
  'kangayam_bullock_south',
  'hallikar_bullock_east',
  'hallikar_bullock_west',
  'hallikar_bullock_north',
  'hallikar_bullock_south',
]);

const SWAY_ASSETS = new Set([
  'neem_tree',
  'bamboo_grove',
  'coconut_palm',
  'jasmine_shrub',
  'grass_tuft',
]);

const OCCLUDABLE_ASSETS = new Set([
  'gokul_sabha',
  'goshala',
  'mandir_vimana',
  'tamil_house',
  'gram_haat',
  'shilpashala',
  'fodder_store',
  'storage_shed',
  'village_well',
  'neem_tree',
  'bamboo_grove',
  'coconut_palm',
]);

const STATIC_CROP_SUFFIX = /_(mature|young)$/;

export class GokulWorld3D {
  private container: HTMLElement;
  private cb: GokulWorld3DCallbacks;
  private assets = new GokulAssetManager();
  private save: GokulSaveStateV1;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private cameraCtrl: Hd2dCameraController;
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private fillLight: THREE.DirectionalLight;
  private horizonGroup = new THREE.Group();

  private worldRoot = new THREE.Group();
  private playerGroup: THREE.Group | null = null;
  private playerMesh: THREE.Mesh | null = null;
  private setPlayerFrame: ((d: Direction, col: number) => void) | null = null;
  private cattleEntities: CattleEntity[] = [];

  private roofBuildings: { obj: THREE.Object3D; zone: BoxCollider2D; key: string }[] = [];
  private occludables: OccludableItem[] = [];
  private occludableMeshMap = new Map<THREE.Object3D, OccludableItem>();
  private raycaster = new THREE.Raycaster();
  private rayDir = new THREE.Vector3();
  private rayTarget = new THREE.Vector3();
  private occludedThisFrame = new Set<OccludableItem>();
  private forceRoofsVisible = true;
  private waterMeshes: { mesh: THREE.Mesh; baseY: number }[] = [];
  private swayItems: SwayItem[] = [];
  private plotVisuals = new Map<number, PlotVisual>();
  private focusRing: THREE.Mesh;

  private boxColliders: BoxCollider2D[] = [];
  private waterZones: EllipseZone2D[] = [];
  private interactables: InteractionPoint[] = [];

  private playerX = DEFAULT_PLAYER_SPAWN.x;
  private playerZ = DEFAULT_PLAYER_SPAWN.z;
  private playerDir: Direction = DEFAULT_PLAYER_SPAWN.direction;
  private walkAnimTime = 0;
  private focusPoint = new THREE.Vector3(0.2, 0.75, 2.1);

  private keys = new Set<string>();
  private paused = false;
  private disposed = false;
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private lastClockPush = 0;
  private lastSavePush = 0;
  private lastCropSync = 0;
  private activePromptId: string | null = null;
  private activePrompt: ActiveInteractionPrompt | null = null;

  constructor(container: HTMLElement, callbacks: GokulWorld3DCallbacks) {
    this.container = container;
    this.cb = callbacks;
    this.save = callbacks.getInitialSave();

    const startPos = this.save.player.pos3d;
    if (
      startPos &&
      Number.isFinite(startPos.x) &&
      Number.isFinite(startPos.z) &&
      Math.abs(startPos.x) <= 20 &&
      Math.abs(startPos.z) <= 20
    ) {
      this.playerX = startPos.x;
      this.playerZ = startPos.z;
      this.playerDir = startPos.direction || 'south';
    }
    this.focusPoint.set(this.playerX, 0.75, this.playerZ);

    // Scene + soft morning haze
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#dfe8d0');
    this.scene.fog = new THREE.Fog('#dfe8d0', 42, 108);
    this.scene.add(this.worldRoot);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    // Player-centred interactive HD-2D orthographic camera (360° orbit, 24°–62° pitch, ±20% zoom)
    this.cameraCtrl = new Hd2dCameraController(this.renderer.domElement, this.focusPoint, {
      minPitchDeg: 24,
      maxPitchDeg: 62,
      minZoomFactor: 0.8,
      maxZoomFactor: 1.2,
      minCameraY: 2.4,
      onCameraChange: snap => this.cb.onCameraChange?.(snap),
    });

    // Warm Indian morning lighting rig
    this.hemiLight = new THREE.HemisphereLight('#fff7e2', '#6d8247', 1.12);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#ffefc8', 1.95);
    this.sunLight.position.set(16, 26, 15);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 75;
    const d = 19;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight('#b7d2e8', 0.35);
    this.fillLight.position.set(-14, 10, -12);
    this.scene.add(this.fillLight);

    // Extended seamless ground skirt + gentle distant rolling hills for 360° orbit comfort
    const skirtGeo = new THREE.PlaneGeometry(260, 260);
    skirtGeo.rotateX(-Math.PI / 2);
    const skirtMat = new THREE.MeshStandardMaterial({
      color: '#345021',
      roughness: 1,
      metalness: 0,
    });
    const skirt = new THREE.Mesh(skirtGeo, skirtMat);
    skirt.position.y = -0.06;
    skirt.receiveShadow = true;
    this.scene.add(skirt);
    this.buildHorizonHills();

    // Contextual ground ring highlighting the active interactable target
    const ringGeo = new THREE.RingGeometry(0.65, 0.84, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#ffbc4c',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.focusRing = new THREE.Mesh(ringGeo, ringMat);
    this.focusRing.position.y = 0.08;
    this.focusRing.visible = false;
    this.scene.add(this.focusRing);

    this.applyLightingForTime(this.save.gameTimeMinutes);
    this.bindEvents();
    void this.initWorld();
  }

  private async initWorld(): Promise<void> {
    try {
      this.cb.onProgress?.('Reading Gokul world layout…', 0.12);
      const { layout } = await this.assets.loadMetadata();
      if (this.disposed) return;

      // Filter out static baked actors and static baked mature crops so live state drives them
      const filtered = layout.instances.filter(inst => {
        if (SKIP_STATIC_ACTORS.has(inst.asset)) return false;
        if (STATIC_CROP_SUFFIX.test(inst.asset)) return false;
        return true;
      });

      this.cb.onProgress?.(`Loading 3D Bharatiya village (${filtered.length} objects)…`, 0.25);

      // Deduplicate unique GLB keys first so browser downloads each model once
      const uniqueKeys = Array.from(new Set(filtered.map(i => i.asset)));
      let loadedCount = 0;
      await Promise.all(
        uniqueKeys.map(async key => {
          try {
            await this.assets.instantiate(key);
          } catch (e) {
            console.warn('[GokulWorld3D] Skipping missing asset:', key, e);
          }
          loadedCount += 1;
          this.cb.onProgress?.(
            `Loading 3D assets (${loadedCount}/${uniqueKeys.length})…`,
            0.25 + (loadedCount / Math.max(1, uniqueKeys.length)) * 0.52
          );
        })
      );
      if (this.disposed) return;

      // Place modular instances & build colliders
      for (const inst of filtered) {
        if (!this.assets.assetByKey.has(inst.asset)) continue;
        const obj = await this.assets.instantiate(inst.asset);
        if (this.disposed) return;

        const [x, y, z] = inst.position;
        const yaw = inst.yaw || 0;
        const scale = inst.scale || 1;
        obj.position.set(x, y, z);
        obj.rotation.y = yaw;
        obj.scale.setScalar(scale);
        obj.name = inst.name || inst.asset;
        this.worldRoot.add(obj);

        this.registerColliders(inst);

        // Register buildings & tall trees for automatic camera occlusion fading
        if (OCCLUDABLE_ASSETS.has(inst.asset)) {
          this.registerOccludable(obj);
        }

        // Roof auto-hide zones for open-sided village shelters
        if (inst.asset === 'goshala') {
          this.roofBuildings.push({
            obj,
            key: inst.asset,
            zone: { minX: x - 3.9, maxX: x + 3.9, minZ: z - 2.3, maxZ: z + 2.4 },
          });
        } else if (inst.asset === 'shilpashala') {
          this.roofBuildings.push({
            obj,
            key: inst.asset,
            zone: { minX: x - 2.8, maxX: x + 2.8, minZ: z - 1.8, maxZ: z + 2.3 },
          });
        }

        // Animated pond water surface
        if (inst.asset === 'village_pond') {
          obj.traverse(child => {
            const mesh = child as THREE.Mesh;
            if (!mesh.isMesh) return;
            const n = (mesh.name || '').toLowerCase();
            const mat = mesh.material as THREE.MeshStandardMaterial;
            const mName = (mat?.name || '').toLowerCase();
            if (n.includes('water') || mName.includes('water') || n.includes('surface')) {
              this.waterMeshes.push({ mesh, baseY: mesh.position.y });
              if (mat && mat.isMeshStandardMaterial) {
                mat.roughness = 0.22;
                mat.metalness = 0.14;
                mat.transparent = true;
                mat.opacity = 0.9;
                mat.needsUpdate = true;
              }
            }
          });
        }

        // Gentle wind sway for trees & foliage
        if (SWAY_ASSETS.has(inst.asset)) {
          this.swayItems.push({
            object: obj,
            baseRotZ: obj.rotation.z,
            baseRotX: obj.rotation.x,
            phase: (x * 0.7 + z * 1.1) % (Math.PI * 2),
            amp: inst.asset === 'grass_tuft' ? 0.04 : inst.asset === 'jasmine_shrub' ? 0.024 : 0.015,
          });
        }
      }

      this.cb.onProgress?.('Preparing player & indigenous cattle sprites…', 0.82);

      // Build dynamic farm plots (live crops driven by save.farmPlots)
      this.setupFarmPlots();
      await this.syncFarmPlotVisuals();

      // Load crisp pixel-art player billboard
      const playerBuilt = await this.assets.makePlayerBillboard();
      if (this.disposed) return;
      this.playerGroup = playerBuilt.group;
      this.playerMesh = playerBuilt.spriteMesh;
      this.setPlayerFrame = playerBuilt.setFrame;
      this.playerGroup.position.set(this.playerX, 0, this.playerZ);
      this.setPlayerFrame(this.playerDir, 0);
      this.worldRoot.add(this.playerGroup);

      // Load crisp pixel-art starter cattle billboards (standing 4-dir sheets)
      await this.spawnCattle();
      if (this.disposed) return;

      this.rebuildInteractables();

      this.cb.onProgress?.('Ready!', 1);
      this.lastTime = performance.now();
      this.loop(this.lastTime);
      this.cb.onReady?.();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not load Gokul 3D assets.';
      console.error('[GokulWorld3D] init failed:', err);
      this.cb.onError?.(msg);
    }
  }

  private registerColliders(inst: LayoutInstance): void {
    const entry = this.assets.assetByKey.get(inst.asset);
    if (!entry?.colliders?.length) return;

    const [px, , pz] = inst.position;
    const yaw = inst.yaw || 0;
    const scale = inst.scale || 1;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);

    for (const c of entry.colliders) {
      if (c.type === 'box') {
        const cx = c.center[0] * scale;
        const cz = c.center[2] * scale;
        const sx = c.size[0] * scale;
        const sz = c.size[2] * scale;

        // Rotate center around Y axis (Three.js right-handed Y rotation)
        const wx = px + cx * cos + cz * sin;
        const wz = pz - cx * sin + cz * cos;

        // Conservative rotated AABB half-extents
        const hx = (Math.abs(cos) * sx + Math.abs(sin) * sz) / 2;
        const hz = (Math.abs(sin) * sx + Math.abs(cos) * sz) / 2;

        this.boxColliders.push({
          minX: wx - hx,
          maxX: wx + hx,
          minZ: wz - hz,
          maxZ: wz + hz,
        });
      } else if (c.type === 'zone' && c.shape === 'ellipse') {
        const cx = c.center[0] * scale;
        const cz = c.center[2] * scale;
        this.waterZones.push({
          cx: px + cx * cos + cz * sin,
          cz: pz - cx * sin + cz * cos,
          rx: c.radius[0] * scale,
          rz: c.radius[1] * scale,
        });
      }
    }
  }

  private setupFarmPlots(): void {
    for (const plotId of [1, 2, 3]) {
      const pos = PLOT_COORDS[plotId];
      const cropGroup = new THREE.Group();
      cropGroup.position.set(pos.x, 0.295, pos.z);
      this.worldRoot.add(cropGroup);

      // Subtle dark soil patch indicating watered state
      const moistGeo = new THREE.PlaneGeometry(3.4, 2.75);
      moistGeo.rotateX(-Math.PI / 2);
      const moistMat = new THREE.MeshStandardMaterial({
        color: '#4a311f',
        transparent: true,
        opacity: 0.0,
        roughness: 0.85,
      });
      const moisturePatch = new THREE.Mesh(moistGeo, moistMat);
      moisturePatch.position.set(pos.x, 0.298, pos.z);
      this.worldRoot.add(moisturePatch);

      // Golden harvest-ready ring
      const indGeo = new THREE.RingGeometry(1.9, 2.08, 36);
      indGeo.rotateX(-Math.PI / 2);
      const indMat = new THREE.MeshBasicMaterial({
        color: '#ffbc4c',
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const indicatorRing = new THREE.Mesh(indGeo, indMat);
      indicatorRing.position.set(pos.x, 0.31, pos.z);
      indicatorRing.visible = false;
      this.worldRoot.add(indicatorRing);

      this.plotVisuals.set(plotId, {
        plotId,
        x: pos.x,
        z: pos.z,
        cropGroup,
        indicatorRing,
        moisturePatch,
        renderedKey: '',
      });
    }
  }

  private async syncFarmPlotVisuals(): Promise<void> {
    const now = Date.now();
    for (const plot of this.save.farmPlots) {
      const visual = this.plotVisuals.get(plot.plotId);
      if (!visual) continue;

      const moistMat = visual.moisturePatch.material as THREE.MeshStandardMaterial;
      moistMat.opacity = plot.watered ? 0.32 : 0.0;

      const prog = getPlotProgress(plot, now);
      const stage = !plot.cropId ? 'empty' : prog.ready ? 'mature' : 'young';
      const nextKey = `${plot.cropId || 'none'}:${stage}`;

      visual.indicatorRing.visible = Boolean(plot.cropId && prog.ready);

      if (visual.renderedKey === nextKey) continue;
      visual.renderedKey = nextKey;

      // Clear previous crop meshes cleanly
      while (visual.cropGroup.children.length > 0) {
        visual.cropGroup.remove(visual.cropGroup.children[0]);
      }

      if (!plot.cropId) continue;

      const modelKey = `${plot.cropId}_${stage}`;
      if (!this.assets.assetByKey.has(modelKey)) continue;

      const rows = [-0.88, -0.29, 0.29, 0.88];
      const cols = [-1.25, -0.62, 0, 0.62, 1.25];
      for (const rz of rows) {
        for (const cx of cols) {
          const plant = await this.assets.instantiate(modelKey);
          if (this.disposed) return;
          plant.position.set(cx, 0, rz);
          const jitter = Math.abs(Math.sin(cx * 3.1 + rz * 7.7));
          plant.rotation.y = jitter * Math.PI * 2;
          const sc = (stage === 'mature' ? 0.84 : 0.72) + jitter * 0.14;
          plant.scale.setScalar(sc);
          visual.cropGroup.add(plant);
        }
      }
    }
  }

  private async spawnCattle(): Promise<void> {
    for (const c of this.cattleEntities) {
      this.worldRoot.remove(c.group);
    }
    this.cattleEntities = [];

    const animals = this.save.animals;
    for (let i = 0; i < animals.length; i++) {
      const animal: GokulAnimal = animals[i];
      const isCow = animal.sex === 'female';
      const anchor = isCow ? COW_WORLD_POS : BULLOCK_WORLD_POS;
      const scale = isCow ? 1.04 : 1.08;

      const built = await this.assets.makeCattleBillboard(animal.breedId, anchor.baseDir, scale);
      if (this.disposed) return;

      built.group.position.set(anchor.x, 0, anchor.z);
      this.worldRoot.add(built.group);

      this.cattleEntities.push({
        animalId: animal.id,
        x: anchor.x,
        z: anchor.z,
        baseDir: anchor.baseDir,
        group: built.group,
        spriteMesh: built.spriteMesh,
        setDirection: built.setDirection,
      });

      // Small soft ground collider around each animal so player stands cleanly beside them
      this.boxColliders.push({
        minX: anchor.x - 0.55,
        maxX: anchor.x + 0.55,
        minZ: anchor.z - 0.4,
        maxZ: anchor.z + 0.4,
      });
    }
  }

  private rebuildInteractables(): void {
    const list: InteractionPoint[] = [
      {
        id: 'gokul_sabha',
        kind: 'gokul_sabha',
        x: 0,
        z: -4.2,
        radius: 2.3,
        label: 'Gokul Sabha',
        sublabel: 'Level upgrades & milestones',
      },
      {
        id: 'goshala',
        kind: 'goshala',
        x: 7.0,
        z: -4.0,
        radius: 2.3,
        label: 'Goshala',
        sublabel: 'Manage herd & shelter',
      },
      {
        id: 'feeding_trough',
        kind: 'feeding_trough',
        x: 5.5,
        z: -3.2,
        radius: 1.5,
        label: 'Feeding Trough',
        sublabel: 'Feed fresh fodder',
      },
      {
        id: 'water_trough',
        kind: 'water_trough',
        x: 8.7,
        z: -3.0,
        radius: 1.5,
        label: 'Water Trough',
        sublabel: 'Provide clean water',
      },
      {
        id: 'village_well',
        kind: 'village_well',
        x: -3.5,
        z: -2.0,
        radius: 1.9,
        label: 'Village Well',
        sublabel: 'Draw fresh water',
      },
      {
        id: 'gram_haat',
        kind: 'gram_haat',
        x: -6.4,
        z: 1.2,
        radius: 2.3,
        label: 'Gram Haat',
        sublabel: 'Buy seeds & sell produce',
      },
      {
        id: 'shilpashala',
        kind: 'shilpashala',
        x: 7.8,
        z: 2.1,
        radius: 2.4,
        label: 'Shilpashala',
        sublabel: 'Craft Dung Cakes & Jeevamrita',
      },
      {
        id: 'mandir',
        kind: 'mandir',
        x: -7.7,
        z: -3.1,
        radius: 2.3,
        label: 'Mandir',
        sublabel: 'Offer daily Puja & Go Seva',
      },
      {
        id: 'vanam',
        kind: 'vanam',
        x: 11.4,
        z: -11.3,
        radius: 2.5,
        label: 'Vanam Trail',
        sublabel: 'Gather fallen wood, bamboo & soil',
      },
      {
        id: 'vanam-north',
        kind: 'vanam',
        x: -4.2,
        z: -11.1,
        radius: 2.3,
        label: 'Vanam Trail',
        sublabel: 'Gather fallen wood, bamboo & soil',
      },
    ];

    for (const animal of this.save.animals) {
      const isCow = animal.sex === 'female';
      const anchor = isCow ? COW_WORLD_POS : BULLOCK_WORLD_POS;
      list.push({
        id: `animal-${animal.id}`,
        kind: isCow ? 'cow' : 'bullock',
        animalId: animal.id,
        x: anchor.x,
        z: anchor.z,
        radius: 1.9,
        label: `Attend to ${animal.name}`,
        sublabel: animal.breedName,
      });
    }

    for (const plot of this.save.farmPlots) {
      const pos = PLOT_COORDS[plot.plotId];
      if (!pos) continue;
      const prog = getPlotProgress(plot, Date.now());
      const sublabel = !plot.cropId
        ? 'Empty plot — sow seeds'
        : prog.ready
          ? `${CROPS[plot.cropId].name} ready to harvest!`
          : `${CROPS[plot.cropId].name} (${Math.round(prog.pct)}%)`;
      list.push({
        id: `farm_plot_${plot.plotId}`,
        kind: 'farm_plot',
        plotId: plot.plotId,
        x: pos.x,
        z: pos.z,
        radius: 2.55,
        label: `Farm Plot #${plot.plotId}`,
        sublabel,
      });
    }

    this.interactables = list;
  }

  private applyLightingForTime(minutes: number): void {
    const h = (minutes % 1440) / 60;
    // Soft warm day-night curve (never too dark to explore comfortably)
    if (h >= 5 && h < 9) {
      // Golden morning
      this.sunLight.color.set('#ffe7b3');
      this.sunLight.intensity = 1.95;
      this.sunLight.position.set(18, 22, 16);
      this.hemiLight.color.set('#fff5da');
      this.hemiLight.groundColor.set('#6d8247');
      this.hemiLight.intensity = 1.08;
      this.scene.background = new THREE.Color('#e3ebd2');
      (this.scene.fog as THREE.Fog).color.set('#e3ebd2');
    } else if (h >= 9 && h < 16.5) {
      // Bright clear day
      this.sunLight.color.set('#fff8e6');
      this.sunLight.intensity = 2.15;
      this.sunLight.position.set(12, 30, 14);
      this.hemiLight.color.set('#f5faff');
      this.hemiLight.groundColor.set('#73884c');
      this.hemiLight.intensity = 1.15;
      this.scene.background = new THREE.Color('#dcece1');
      (this.scene.fog as THREE.Fog).color.set('#dcece1');
    } else if (h >= 16.5 && h < 19.5) {
      // Warm amber sunset
      this.sunLight.color.set('#ffb870');
      this.sunLight.intensity = 1.65;
      this.sunLight.position.set(-18, 16, 15);
      this.hemiLight.color.set('#ffdcb8');
      this.hemiLight.groundColor.set('#554c3b');
      this.hemiLight.intensity = 0.82;
      this.scene.background = new THREE.Color('#e6d1bc');
      (this.scene.fog as THREE.Fog).color.set('#e6d1bc');
    } else {
      // Gentle twilight
      this.sunLight.color.set('#a8c4e8');
      this.sunLight.intensity = 0.95;
      this.sunLight.position.set(-14, 24, 14);
      this.hemiLight.color.set('#8ca6cc');
      this.hemiLight.groundColor.set('#2c3a2d');
      this.hemiLight.intensity = 0.68;
      this.scene.background = new THREE.Color('#4d5f78');
      (this.scene.fog as THREE.Fog).color.set('#4d5f78');
    }
  }

  private canWalkTo(nx: number, nz: number): boolean {
    if (nx < WORLD_MIN_X || nx > WORLD_MAX_X || nz < WORLD_MIN_Z || nz > WORLD_MAX_Z) {
      return false;
    }

    const r = 0.28; // player ground capsule radius

    for (const box of this.boxColliders) {
      if (nx + r > box.minX && nx - r < box.maxX && nz + r > box.minZ && nz - r < box.maxZ) {
        return false;
      }
    }

    const onBridge =
      nx >= BRIDGE_DECK.minX &&
      nx <= BRIDGE_DECK.maxX &&
      nz >= BRIDGE_DECK.minZ &&
      nz <= BRIDGE_DECK.maxZ;

    if (!onBridge) {
      for (const z of this.waterZones) {
        const dx = (nx - z.cx) / z.rx;
        const dz = (nz - z.cz) / z.rz;
        if (dx * dx + dz * dz < 1.0) {
          return false;
        }
      }
    }

    return true;
  }

  private updateMovement(dt: number): void {
    if (this.paused || !this.playerGroup) return;

    let ix = 0;
    let iz = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;

    const moving = ix !== 0 || iz !== 0;
    const running = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    if (moving) {
      // Camera-relative ground movement so W always moves visually up the viewport after any orbit
      const { forward, right } = this.cameraCtrl.getGroundBasis();

      const moveDir = new THREE.Vector3()
        .addScaledVector(right, ix)
        .addScaledVector(forward, -iz)
        .normalize();

      const speed = running ? 5.1 : 3.2;
      const dx = moveDir.x * speed * dt;
      const dz = moveDir.z * speed * dt;

      if (this.canWalkTo(this.playerX + dx, this.playerZ)) {
        this.playerX += dx;
      }
      if (this.canWalkTo(this.playerX, this.playerZ + dz)) {
        this.playerZ += dz;
      }

      // Visual facing based on camera-relative screen direction
      if (Math.abs(ix) >= Math.abs(iz)) {
        this.playerDir = ix > 0 ? 'east' : 'west';
      } else {
        this.playerDir = iz > 0 ? 'south' : 'north';
      }

      const fps = running ? 10 : 7;
      this.walkAnimTime += dt * fps;
      this.setPlayerFrame?.(this.playerDir, Math.floor(this.walkAnimTime) % 4);
    } else {
      this.walkAnimTime = 0;
      this.setPlayerFrame?.(this.playerDir, 0);
    }

    this.playerGroup.position.set(this.playerX, 0, this.playerZ);

    // Smooth camera orbit, zoom & follow targeting player torso
    this.focusPoint.set(this.playerX, 0.75, this.playerZ);
    this.cameraCtrl.update(this.focusPoint, dt, this.elapsed);

    // Billboard rotation toward camera (Y-axis only so sprites stand upright)
    const camYaw = this.cameraCtrl.getBillboardYaw();
    if (this.playerMesh) this.playerMesh.rotation.y = camYaw;
    for (const c of this.cattleEntities) {
      c.spriteMesh.rotation.y = camYaw;
      // Gently turn cattle toward nearby player
      const dist = Math.hypot(this.playerX - c.x, this.playerZ - c.z);
      if (dist < 3.6) {
        const dx = this.playerX - c.x;
        const dz = this.playerZ - c.z;
        const face: Direction =
          Math.abs(dx) > Math.abs(dz)
            ? dx > 0
              ? 'east'
              : 'west'
            : dz > 0
              ? 'south'
              : 'north';
        c.setDirection(face);
      } else {
        c.setDirection(c.baseDir);
      }
    }

    // Fade buildings/roofs/trees obstructing the camera's sightline to the player
    this.updatePlayerOcclusion(dt);

    // Auto-hide roofs when player steps near/inside shelter
    for (const b of this.roofBuildings) {
      const inside =
        this.playerX >= b.zone.minX &&
        this.playerX <= b.zone.maxX &&
        this.playerZ >= b.zone.minZ &&
        this.playerZ <= b.zone.maxZ;
      setRoofVisible(b.obj, this.forceRoofsVisible && !inside);
    }

    // Nearest interactable prompt
    let best: InteractionPoint | null = null;
    let bestDist = Infinity;
    for (const pt of this.interactables) {
      const d = Math.hypot(this.playerX - pt.x, this.playerZ - pt.z);
      if (d <= pt.radius && d < bestDist) {
        best = pt;
        bestDist = d;
      }
    }

    if (best) {
      this.focusRing.visible = true;
      this.focusRing.position.set(best.x, best.kind === 'farm_plot' ? 0.34 : 0.08, best.z);
      const s = 1 + Math.sin(this.elapsed * 4.2) * 0.07;
      this.focusRing.scale.set(s, s, 1);

      if (best.id !== this.activePromptId) {
        this.activePromptId = best.id;
        this.activePrompt = {
          id: best.id,
          kind: best.kind,
          label: best.label,
          sublabel: best.sublabel,
          plotId: best.plotId,
          animalId: best.animalId,
        };
        this.cb.onPromptChange(this.activePrompt);
      }
    } else {
      this.focusRing.visible = false;
      if (this.activePromptId !== null) {
        this.activePromptId = null;
        this.activePrompt = null;
        this.cb.onPromptChange(null);
      }
    }
  }

  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    this.updateMovement(dt);

    // Subtle animated pond water shimmer
    for (const w of this.waterMeshes) {
      w.mesh.position.y = w.baseY + Math.sin(this.elapsed * 1.9) * 0.012;
    }

    // Subtle vegetation wind sway
    for (const item of this.swayItems) {
      item.object.rotation.z = item.baseRotZ + Math.sin(this.elapsed * 1.3 + item.phase) * item.amp;
    }

    // Harvest-ready indicator pulse
    this.plotVisuals.forEach(pv => {
      if (pv.indicatorRing.visible) {
        const pulse = 1 + Math.sin(this.elapsed * 3.5 + pv.plotId) * 0.035;
        pv.indicatorRing.scale.set(pulse, pulse, 1);
      }
    });

    // Advance compressed game clock gently
    if (!this.paused) {
      const nextMins = (this.save.gameTimeMinutes + dt * 1.8) % 1440;
      this.save = { ...this.save, gameTimeMinutes: nextMins };
      if (this.elapsed - this.lastClockPush >= 1.2) {
        this.lastClockPush = this.elapsed;
        this.applyLightingForTime(nextMins);
        this.cb.onTimeTick(nextMins);
      }
    }

    // Periodic crop growth sync (switches young GLB → mature GLB when ready)
    if (this.elapsed - this.lastCropSync >= 2.0) {
      this.lastCropSync = this.elapsed;
      void this.syncFarmPlotVisuals();
      this.rebuildInteractables();
    }

    // Periodic position autosave
    if (this.elapsed - this.lastSavePush >= 3.0 && !this.paused) {
      this.lastSavePush = this.elapsed;
      this.cb.onPlayerMoveSave(this.playerX, this.playerZ, this.playerDir);
    }

    this.renderer.render(this.scene, this.cameraCtrl.camera);
  };

  private buildHorizonHills(): void {
    const hillMatFar = new THREE.MeshStandardMaterial({
      color: '#466134',
      roughness: 1,
      metalness: 0,
      flatShading: true,
    });
    const hillMatMid = new THREE.MeshStandardMaterial({
      color: '#3c5729',
      roughness: 1,
      metalness: 0,
      flatShading: true,
    });
    const count = 18;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const dist = 42 + (i % 3) * 8;
      const radius = 11 + (i % 4) * 3.5;
      const height = 3.2 + (i % 3) * 1.8;
      const geo = new THREE.ConeGeometry(radius, height, 7);
      const mesh = new THREE.Mesh(geo, i % 2 === 0 ? hillMatMid : hillMatFar);
      mesh.position.set(Math.cos(ang) * dist, height * 0.35 - 0.8, Math.sin(ang) * dist);
      mesh.rotation.y = i * 1.1;
      mesh.receiveShadow = false;
      this.horizonGroup.add(mesh);
    }
    this.scene.add(this.horizonGroup);
  }

  private registerOccludable(root: THREE.Object3D): void {
    const meshes: THREE.Mesh[] = [];
    const originals: OccludableItem['originals'] = [];
    root.traverse(child => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      if (!mat) return;
      meshes.push(mesh);
      originals.push({
        transparent: Boolean(mat.transparent),
        opacity: typeof mat.opacity === 'number' ? mat.opacity : 1,
        depthWrite: mat.depthWrite !== false,
        alphaTest: mat.alphaTest || 0,
      });
    });
    if (meshes.length === 0) return;

    const item: OccludableItem = {
      root,
      meshes,
      targetOpacity: 1,
      currentOpacity: 1,
      materialsCloned: false,
      originals,
    };
    this.occludables.push(item);
    for (const m of meshes) {
      this.occludableMeshMap.set(m, item);
    }
  }

  private updatePlayerOcclusion(dt: number): void {
    this.occludedThisFrame.clear();
    const camPos = this.cameraCtrl.camera.position;
    const allTargets: THREE.Object3D[] = [];
    for (const item of this.occludables) {
      allTargets.push(...item.meshes);
    }

    // Cast 3 rays (ankles, torso, head) toward player so thin roofs/branches are caught reliably
    const sampleHeights = [0.35, 0.9, 1.4];
    for (const hy of sampleHeights) {
      this.rayTarget.set(this.playerX, hy, this.playerZ);
      this.rayDir.subVectors(this.rayTarget, camPos);
      const maxDist = this.rayDir.length();
      if (maxDist < 0.5) continue;
      this.rayDir.divideScalar(maxDist);
      this.raycaster.set(camPos, this.rayDir);
      this.raycaster.near = 0.2;
      this.raycaster.far = maxDist - 0.35;

      const hits = this.raycaster.intersectObjects(allTargets, false);
      for (const hit of hits) {
        if (!hit.object.visible) continue;
        const entry = this.occludableMeshMap.get(hit.object);
        if (entry) this.occludedThisFrame.add(entry);
      }
    }

    const fadeAlpha = 1 - Math.exp(-9.0 * dt);
    for (const item of this.occludables) {
      item.targetOpacity = this.occludedThisFrame.has(item) ? 0.28 : 1.0;
      const diff = item.targetOpacity - item.currentOpacity;
      if (Math.abs(diff) < 0.005) {
        item.currentOpacity = item.targetOpacity;
      } else {
        item.currentOpacity += diff * fadeAlpha;
      }

      const fading = item.currentOpacity < 0.99;
      if (fading && !item.materialsCloned) {
        // Clone materials lazily so unoccluded GLB instances remain opaque & sharp
        for (const m of item.meshes) {
          if (Array.isArray(m.material)) {
            m.material = m.material.map(sub => sub.clone());
          } else if (m.material) {
            m.material = m.material.clone();
          }
        }
        item.materialsCloned = true;
      }

      if (!item.materialsCloned) continue;

      for (let i = 0; i < item.meshes.length; i++) {
        const m = item.meshes[i];
        const orig = item.originals[i];
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (fading) {
            mat.transparent = true;
            mat.depthWrite = false;
            mat.opacity = orig.opacity * item.currentOpacity;
            if (orig.alphaTest > 0) mat.alphaTest = 0.05;
          } else {
            mat.transparent = orig.transparent;
            mat.depthWrite = orig.depthWrite;
            mat.opacity = orig.opacity;
            mat.alphaTest = orig.alphaTest;
          }
        }
      }
    }
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    this.keys.add(e.code);

    if (e.code === 'KeyE' && this.activePrompt && !this.paused) {
      e.preventDefault();
      this.cb.onInteract(this.activePrompt);
    } else if (e.code === 'KeyR' && !this.paused) {
      e.preventDefault();
      this.cameraCtrl.reset();
    } else if (e.code === 'KeyI') {
      e.preventDefault();
      this.cb.onToggleInventory();
    } else if (e.code === 'KeyM') {
      e.preventDefault();
      this.cb.onToggleMap();
    } else if (e.code === 'Escape') {
      e.preventDefault();
      this.cb.onTogglePause();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handleBlur = (): void => {
    this.keys.clear();
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.cameraCtrl.resize(w, h);
    this.renderer.setSize(w, h);
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('resize', this.handleResize);
  }

  public updateSaveSnapshot(nextSave: GokulSaveStateV1): void {
    this.save = {
      ...nextSave,
      gameTimeMinutes: this.save.gameTimeMinutes,
    };
    void this.syncFarmPlotVisuals();
    this.rebuildInteractables();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    this.cameraCtrl.setPaused(paused);
    if (paused) this.keys.clear();
  }

  public resetCamera(): void {
    this.cameraCtrl.reset();
  }

  public getCameraSnapshot(): Hd2dCameraSnapshot {
    return this.cameraCtrl.getSnapshot();
  }

  public setRoofsVisible(visible: boolean): void {
    this.forceRoofsVisible = visible;
    for (const b of this.roofBuildings) {
      setRoofVisible(b.obj, visible);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.cameraCtrl.dispose();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('resize', this.handleResize);
    this.assets.dispose();
    this.renderer.dispose();
  }
}
