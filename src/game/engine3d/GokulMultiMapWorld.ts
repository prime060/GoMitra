import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  ActiveInteractionPrompt,
  Direction,
  GokulAnimal,
  GokulMapId,
  GokulSaveStateV1,
  InteractionKind,
} from '../types/gokul';
import { CROPS } from '../data/items-and-recipes';
import { getPlotProgress } from '../systems/simulation';
import { GokulAssetManager, setRoofVisible } from './gokulAssets';
import { Hd2dCameraController, Hd2dCameraSnapshot } from './Hd2dCameraController';
import {
  HeightfieldData,
  MAP_LABELS,
  MapGateDefinition,
  MapLayoutData,
  MapLayoutInstance,
  sampleTerrainHeight,
  setExpansionRoofVisible,
  WorldManager,
} from './WorldManager';
import { CattleBehaviorAgent } from './CattleBehaviorController';
import { ForestDeerAgent } from './ForestWildlifeController';
import {
  ActiveSpeechBubble,
  MarketNpcController,
} from './MarketNpcController';
import {
  PlayerActionState,
  PlayerAnimationController,
} from './PlayerAnimationController';
import { WorldEnvironmentFX } from './WorldEnvironmentFX';
import { AudioManager } from './AudioManager';
import {
  GRAPHICS_PRESETS,
  GraphicsPresetId,
  loadGraphicsPreset,
} from './GraphicsConfig';
import { AnimatedSpriteInstance, createAnimatedSprite } from './spriteAnimator';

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
  phase: number;
  amp: number;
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

interface PlotVisual {
  plotId: number;
  x: number;
  y: number;
  z: number;
  cropGroup: THREE.Group;
  indicatorRing: THREE.Mesh;
  moisturePatch: THREE.Mesh;
  renderedKey: string;
}

interface AmbientCritter {
  sprite: AnimatedSpriteInstance;
  centerX: number;
  centerZ: number;
  baseHeight: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
  prevX: number;
  prevZ: number;
}

interface GateRuntime {
  def: MapGateDefinition;
  ring: THREE.Mesh;
  beacon: THREE.Mesh;
  disarmed: boolean;
}

export interface GokulMultiMapCallbacks {
  mapId: GokulMapId;
  getInitialSave: () => GokulSaveStateV1;
  onProgress?: (label: string, ratio: number) => void;
  onReady?: () => void;
  onError?: (message: string) => void;
  onCameraChange?: (snapshot: Hd2dCameraSnapshot) => void;
  onPromptChange: (prompt: ActiveInteractionPrompt | null) => void;
  onInteract: (prompt: ActiveInteractionPrompt) => void;
  onGatePrompt: (gate: MapGateDefinition) => void;
  onSpeechBubble?: (bubble: ActiveSpeechBubble | null) => void;
  onPlayerActionChange?: (action: PlayerActionState) => void;
  onPlayerMoveSave: (mapId: GokulMapId, x: number, z: number, direction: Direction, clearPending?: boolean) => void;
  onToggleInventory: () => void;
  onToggleMap: () => void;
  onTogglePause: () => void;
  onTimeTick: (minutes: number) => void;
}

const EXCLUDE_STATIC_ROLES = new Set([
  'preview_player',
  'starter_cow',
  'starter_bullock',
]);

const SWAY_ASSETS = new Set([
  'neem_tree',
  'bamboo_grove',
  'coconut_palm',
  'banyan_tree',
  'peepal_tree',
  'tamarind_tree',
  'mango_tree',
  'jasmine_shrub',
  'grass_tuft',
  'wildflower_cluster',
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
  'neem_tree',
  'bamboo_grove',
  'coconut_palm',
  'banyan_tree',
  'peepal_tree',
  'tamarind_tree',
  'mango_tree',
]);

const ROOF_HIDE_ASSETS = new Set(['goshala', 'shilpashala', 'tamil_house']);

export class GokulMultiMapWorld {
  private container: HTMLElement;
  private mapId: GokulMapId;
  private cb: GokulMultiMapCallbacks;
  private spriteAssets = new GokulAssetManager('/gokul-level1');
  private save: GokulSaveStateV1;

  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private graphicsPreset: GraphicsPresetId = loadGraphicsPreset();
  private scene: THREE.Scene;
  private cameraCtrl: Hd2dCameraController;
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private fillLight: THREE.DirectionalLight;

  private worldRoot = new THREE.Group();
  private chunkGroup = new THREE.Group();
  private chunkBuckets = new Map<string, MapLayoutInstance[]>();
  private liveChunks = new Map<string, THREE.Group>();
  private pendingChunks = new Set<string>();
  private wantedChunks = new Set<string>();
  private lastChunkKey = '';
  private chunkSize = 24;
  private chunkRadius = 2;

  private layout: MapLayoutData | null = null;
  private heightfield: HeightfieldData | null = null;
  private bounds: BoxCollider2D = { minX: -58, maxX: 58, minZ: -58, maxZ: 58 };

  private playerAnim: PlayerAnimationController | null = null;
  private cattleAgents: CattleBehaviorAgent[] = [];
  private forestDeer: ForestDeerAgent[] = [];
  private staticWildlife: { obj: THREE.Object3D; baseY: number; phase: number }[] = [];
  private marketNpcs: MarketNpcController | null = null;
  private envFx: WorldEnvironmentFX;
  private critters: AmbientCritter[] = [];
  private lastBubbleKey = '';

  private roofBuildings: { obj: THREE.Object3D; zone: BoxCollider2D }[] = [];
  private forceRoofsVisible = true;
  private occludables: OccludableItem[] = [];
  private occludableMeshMap = new Map<THREE.Object3D, OccludableItem>();
  private raycaster = new THREE.Raycaster();
  private rayDir = new THREE.Vector3();
  private rayTarget = new THREE.Vector3();
  private occludedThisFrame = new Set<OccludableItem>();

  private waterMeshes: { mesh: THREE.Mesh; baseY: number }[] = [];
  private swayItems: SwayItem[] = [];
  private plotCoords: { plotId: number; x: number; y: number; z: number }[] = [];
  private plotVisuals = new Map<number, PlotVisual>();
  private gates: GateRuntime[] = [];
  private gateModalOpen = false;
  private focusRing: THREE.Mesh;

  private boxColliders: BoxCollider2D[] = [];
  private waterZones: EllipseZone2D[] = [];
  private bridgeDecks: BoxCollider2D[] = [];
  private interactables: InteractionPoint[] = [];

  private playerX = 0;
  private playerY = 0;
  private playerZ = 0;
  private playerDir: Direction = 'north';
  private walkAnimTime = 0;
  private focusPoint = new THREE.Vector3();
  private pendingClearFlag = false;

  private keys = new Set<string>();
  private paused = false;
  private disposed = false;
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private lastClockPush = 0;
  private lastSavePush = 0;
  private lastCropSync = 0;
  private nextAmbientSfxAt = 12;
  private nextCowMooAt = 18;
  private audioLoopsStarted = false;
  private activePromptId: string | null = null;
  private activePrompt: ActiveInteractionPrompt | null = null;

  constructor(container: HTMLElement, callbacks: GokulMultiMapCallbacks) {
    this.container = container;
    this.mapId = callbacks.mapId;
    this.cb = callbacks;
    this.save = callbacks.getInitialSave();
    WorldManager.setCurrentMap(this.mapId);

    this.chunkSize = this.mapId === 'forest' ? 32 : 24;
    this.chunkRadius = this.mapId === 'forest' ? 2 : 3;

    // Scene atmosphere per realm
    this.scene = new THREE.Scene();
    const bgHex =
      this.mapId === 'forest'
        ? '#cfe0cd'
        : this.mapId === 'marketplace'
          ? '#efe3cc'
          : '#e3ebd2';
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.Fog(bgHex, this.mapId === 'forest' ? 46 : 62, this.mapId === 'forest' ? 140 : 195);
    this.scene.add(this.worldRoot);
    this.worldRoot.add(this.chunkGroup);
    this.envFx = new WorldEnvironmentFX(this.mapId);
    this.scene.add(this.envFx.group);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    const defaultVh = this.mapId === 'forest' ? 19 : this.mapId === 'marketplace' ? 16 : 17;
    this.cameraCtrl = new Hd2dCameraController(this.renderer.domElement, this.focusPoint, {
      defaultViewHeight: defaultVh,
      minPitchDeg: 24,
      maxPitchDeg: 62,
      minZoomFactor: 0.8,
      maxZoomFactor: 1.2,
      minCameraY: 2.8,
      onCameraChange: snap => this.cb.onCameraChange?.(snap),
    });

    // Warm lighting rig
    this.hemiLight = new THREE.HemisphereLight('#fff7e2', '#647942', 1.1);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#ffefc8', 1.88);
    this.sunLight.position.set(22, 32, 20);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 120;
    const d = 32;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.fillLight = new THREE.DirectionalLight('#bcd6ec', 0.36);
    this.fillLight.position.set(-18, 12, -16);
    this.scene.add(this.fillLight);

    // Wide seamless outer skirt + gentle horizon hills to hide map edges during 360° orbit
    const skirtColor = this.mapId === 'forest' ? '#2c4623' : this.mapId === 'marketplace' ? '#586937' : '#355024';
    const skirtGeo = new THREE.PlaneGeometry(620, 620);
    skirtGeo.rotateX(-Math.PI / 2);
    const skirt = new THREE.Mesh(
      skirtGeo,
      new THREE.MeshStandardMaterial({ color: skirtColor, roughness: 1, metalness: 0 })
    );
    skirt.position.y = -0.35;
    skirt.receiveShadow = true;
    this.scene.add(skirt);

    // Focus ring on ground under active interactable target
    const ringGeo = new THREE.RingGeometry(0.75, 0.98, 32);
    ringGeo.rotateX(-Math.PI / 2);
    this.focusRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: '#ffbc4c',
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.focusRing.visible = false;
    this.scene.add(this.focusRing);

    this.applyLightingForTime(this.save.gameTimeMinutes);
    this.applyGraphicsPreset(this.graphicsPreset);
    this.bindEvents();
    void this.initWorld();
  }

  private async initWorld(): Promise<void> {
    try {
      this.cb.onProgress?.(`Loading ${MAP_LABELS[this.mapId]} terrain & layout…`, 0.14);
      const bundle = await WorldManager.loadMapBundle(this.mapId);
      if (this.disposed) return;

      this.layout = bundle.layout;
      this.heightfield = bundle.heightfield;
      const pb = bundle.layout.playableBounds;
      const pad = 1.6;
      this.bounds = {
        minX: pb.minX + pad,
        maxX: pb.maxX - pad,
        minZ: pb.minZ + pad,
        maxZ: pb.maxZ - pad,
      };

      // Resolve spawn from pending gateway arrival, saved per-map pos, or layout spawn
      const spawn = WorldManager.resolveSpawn(this.save, this.mapId, bundle.layout);
      this.playerX = spawn.x;
      this.playerZ = spawn.z;
      this.playerDir = spawn.direction;
      this.playerY = sampleTerrainHeight(this.heightfield, this.playerX, this.playerZ);
      this.pendingClearFlag = spawn.clearPending;
      this.focusPoint.set(this.playerX, this.playerY + 0.85, this.playerZ);
      this.cameraCtrl.setFocusImmediate(this.focusPoint);

      // Build distant mountain/hill silhouette ring strictly beyond playable bounds
      this.buildHorizonRing(Math.max(Math.abs(pb.maxX), Math.abs(pb.maxZ)) + 32);

      // Mount always-present base terrain + winding river
      this.cb.onProgress?.(`Building ${MAP_LABELS[this.mapId]} ground & waterways…`, 0.3);
      const alwaysInstances = bundle.layout.instances.filter(
        e => e.name === 'Terrain' || e.asset === 'forest_winding_river'
      );
      await Promise.all(
        alwaysInstances.map(async inst => {
          try {
            const obj = await WorldManager.instantiateAsset(inst.asset);
            if (this.disposed) return;
            obj.position.fromArray(inst.position);
            obj.rotation.y = inst.yaw || 0;
            obj.scale.setScalar(inst.scale || 1);
            obj.name = inst.name || inst.asset;
            this.worldRoot.add(obj);

            if (inst.asset === 'forest_winding_river') {
              obj.traverse(ch => {
                const m = ch as THREE.Mesh;
                if (m.isMesh) {
                  this.waterMeshes.push({ mesh: m, baseY: m.position.y });
                  this.envFx.attachWaterMesh(m);
                }
              });
            }
          } catch (err) {
            console.warn('[GokulMultiMapWorld] Skipping base mesh:', inst.asset, err);
          }
        })
      );
      if (this.disposed) return;

      // Bucket remaining modular objects into spatial chunks (skip static preview actors)
      let starterCowPos: [number, number, number] | null = null;
      let starterBullPos: [number, number, number] | null = null;
      const plotCandidates: MapLayoutInstance[] = [];

      for (const inst of bundle.layout.instances) {
        if (inst.name === 'Terrain' || inst.asset === 'forest_winding_river') continue;
        if (inst.role === 'starter_cow') {
          starterCowPos = inst.position;
          continue;
        }
        if (inst.role === 'starter_bullock') {
          starterBullPos = inst.position;
          continue;
        }
        if (inst.role && EXCLUDE_STATIC_ROLES.has(inst.role)) continue;

        if (inst.asset === 'farm_plot') {
          plotCandidates.push(inst);
        }

        // Register bridges & landmark interaction anchors up front (even before chunk streams in)
        if (inst.role === 'bridge' || inst.asset === 'wooden_bridge' || inst.asset === 'forest_footbridge') {
          this.bridgeDecks.push({
            minX: inst.position[0] - 2.6,
            maxX: inst.position[0] + 2.6,
            minZ: inst.position[2] - 2.6,
            maxZ: inst.position[2] + 2.6,
          });
        }

        this.registerInstanceCollider(inst);

        const cx = Math.floor(inst.position[0] / this.chunkSize);
        const cz = Math.floor(inst.position[2] / this.chunkSize);
        const key = `${cx},${cz}`;
        if (!this.chunkBuckets.has(key)) this.chunkBuckets.set(key, []);
        this.chunkBuckets.get(key)!.push(inst);
      }

      // First 3 farm plots in Gokulam bind to existing live save.farmPlots
      if (this.mapId === 'gokulam') {
        plotCandidates.slice(0, 3).forEach((p, idx) => {
          const py = sampleTerrainHeight(this.heightfield, p.position[0], p.position[2]);
          this.plotCoords.push({ plotId: idx + 1, x: p.position[0], y: py, z: p.position[2] });
        });
        this.setupFarmPlots();
        void this.syncFarmPlotVisuals();
      }

      // Stream initial chunks around player spawn
      this.cb.onProgress?.(`Streaming nearby ${MAP_LABELS[this.mapId]} scenery…`, 0.56);
      await this.updateChunks(this.playerX, this.playerZ, true);
      if (this.disposed) return;

      // Setup confirmed transition gateways from layout.json
      this.setupGateways(bundle.layout.gates);

      // Load articulated 17-action HD-2D player controller
      this.cb.onProgress?.('Preparing animated player & villagers…', 0.84);
      const playerCtrl = await PlayerAnimationController.create({
        initialDirection: this.playerDir,
        onStateChange: st => this.cb.onPlayerActionChange?.(st),
        onEvent: cue => this.handlePlayerAudioCue(cue),
      });
      if (this.disposed) {
        playerCtrl.dispose();
        return;
      }
      this.playerAnim = playerCtrl;
      this.playerAnim.sprite.group.position.set(this.playerX, this.playerY, this.playerZ);
      this.worldRoot.add(this.playerAnim.sprite.group);

      // Spawn realm-specific living entities (never duplicate cattle outside Gokulam)
      if (this.mapId === 'gokulam') {
        await this.spawnGokulamCattle(bundle.layout.instances, starterCowPos, starterBullPos);
        await this.spawnGokulamWildlife(bundle.layout.instances);
      } else if (this.mapId === 'forest') {
        await this.spawnForestWildlife(bundle.layout.instances);
      } else if (this.mapId === 'marketplace') {
        this.marketNpcs = new MarketNpcController({
          worldRoot: this.worldRoot,
          sampleY: (nx, nz) => sampleTerrainHeight(this.heightfield, nx, nz),
          canWalkTo: (nx, nz) => this.canWalkTo(nx, nz),
        });
        await this.marketNpcs.spawnFromLayout(bundle.layout.instances);
      }

      this.rebuildInteractables(bundle.layout.instances, starterCowPos, starterBullPos);

      // Preload adjacent destination map metadata silently
      for (const g of bundle.layout.gates) {
        WorldManager.preloadMapMetadata(g.destination);
      }

      // Prepare map-specific audio bed (starts seamlessly once browser unlocks on first gesture)
      void AudioManager.enterMap(this.mapId);

      // Clear pending arrival flag in persisted state once landed safely
      if (this.pendingClearFlag) {
        this.pendingClearFlag = false;
        this.cb.onPlayerMoveSave(this.mapId, this.playerX, this.playerZ, this.playerDir, true);
      }

      this.cb.onProgress?.('Ready!', 1);
      this.lastTime = performance.now();
      this.loop(this.lastTime);
      this.cb.onReady?.();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load map.';
      console.error('[GokulMultiMapWorld] init failed:', err);
      this.cb.onError?.(msg);
    }
  }

  private buildHorizonRing(ringRadius: number): void {
    const hillMatA = new THREE.MeshStandardMaterial({
      color: this.mapId === 'forest' ? '#324d29' : '#3f5a2e',
      roughness: 1,
      flatShading: true,
    });
    const hillMatB = new THREE.MeshStandardMaterial({
      color: this.mapId === 'forest' ? '#3f5c39' : '#4f6a3c',
      roughness: 1,
      flatShading: true,
    });
    const count = 24;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const dist = ringRadius + (i % 3) * 14;
      const r = 18 + (i % 4) * 6;
      const h = (this.mapId === 'forest' ? 14 : 9) + (i % 4) * 4.5;
      const geo = new THREE.ConeGeometry(r, h, 7);
      const mesh = new THREE.Mesh(geo, i % 2 === 0 ? hillMatA : hillMatB);
      mesh.position.set(Math.cos(ang) * dist, h * 0.32 - 2, Math.sin(ang) * dist);
      mesh.rotation.y = i * 0.9;
      this.scene.add(mesh);
    }
  }

  private setupGateways(defs: MapGateDefinition[]): void {
    for (const def of defs) {
      const gy = sampleTerrainHeight(this.heightfield, def.position[0], def.position[2]);
      const ringGeo = new THREE.RingGeometry(def.triggerRadius - 0.18, def.triggerRadius + 0.08, 40);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: def.destination === 'forest' ? '#81ae46' : def.destination === 'marketplace' ? '#ffbc4c' : '#e8954f',
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(def.position[0], gy + 0.09, def.position[2]);
      this.worldRoot.add(ring);

      const beaconGeo = new THREE.OctahedronGeometry(0.32, 0);
      const beaconMat = new THREE.MeshStandardMaterial({
        color: def.destination === 'forest' ? '#95d055' : '#ffcf66',
        emissive: def.destination === 'forest' ? '#2f6b3f' : '#c86428',
        emissiveIntensity: 0.45,
        roughness: 0.35,
      });
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.set(def.position[0], gy + 2.4, def.position[2]);
      this.worldRoot.add(beacon);

      // Start disarmed if player spawned right next to the gate
      const startDist = Math.hypot(this.playerX - def.position[0], this.playerZ - def.position[2]);
      this.gates.push({
        def,
        ring,
        beacon,
        disarmed: startDist < def.triggerRadius + 1.4,
      });
    }
  }

  private async updateChunks(px: number, pz: number, awaitInitial = false): Promise<void> {
    const ix = Math.floor(px / this.chunkSize);
    const iz = Math.floor(pz / this.chunkSize);
    const keyNow = `${ix},${iz}`;
    if (keyNow === this.lastChunkKey && !awaitInitial) return;
    this.lastChunkKey = keyNow;

    const nextWanted = new Set<string>();
    for (let dx = -this.chunkRadius; dx <= this.chunkRadius; dx++) {
      for (let dz = -this.chunkRadius; dz <= this.chunkRadius; dz++) {
        nextWanted.add(`${ix + dx},${iz + dz}`);
      }
    }
    this.wantedChunks = nextWanted;

    // Unload distant chunks cleanly
    this.liveChunks.forEach((grp, key) => {
      if (!this.wantedChunks.has(key)) {
        this.chunkGroup.remove(grp);
        this.liveChunks.delete(key);
        this.swayItems = this.swayItems.filter(s => !this.isDescendant(s.object, grp));
        this.roofBuildings = this.roofBuildings.filter(r => !this.isDescendant(r.obj, grp));
        this.occludables = this.occludables.filter(o => {
          const drop = this.isDescendant(o.root, grp);
          if (drop) o.meshes.forEach(m => this.occludableMeshMap.delete(m));
          return !drop;
        });
      }
    });

    const jobs: Promise<void>[] = [];
    this.wantedChunks.forEach(key => {
      if (this.liveChunks.has(key) || this.pendingChunks.has(key)) return;
      const entries = this.chunkBuckets.get(key);
      if (!entries?.length) return;
      this.pendingChunks.add(key);

      const job = (async () => {
        const grp = new THREE.Group();
        grp.name = `chunk_${key}`;
        await Promise.all(
          entries.map(async inst => {
            try {
              const obj = await WorldManager.instantiateAsset(inst.asset);
              if (this.disposed || !this.wantedChunks.has(key)) return;
              obj.position.fromArray(inst.position);
              obj.rotation.y = inst.yaw || 0;
              obj.scale.setScalar(inst.scale || 1);
              obj.name = inst.name || inst.asset;
              grp.add(obj);

              if (OCCLUDABLE_ASSETS.has(inst.asset)) {
                this.registerOccludable(obj);
              }
              if (ROOF_HIDE_ASSETS.has(inst.asset)) {
                this.roofBuildings.push({
                  obj,
                  zone: {
                    minX: inst.position[0] - 4.2,
                    maxX: inst.position[0] + 4.2,
                    minZ: inst.position[2] - 2.8,
                    maxZ: inst.position[2] + 2.8,
                  },
                });
              }
              if (SWAY_ASSETS.has(inst.asset)) {
                this.swayItems.push({
                  object: obj,
                  baseRotZ: obj.rotation.z,
                  phase: (inst.position[0] * 0.4 + inst.position[2] * 0.7) % (Math.PI * 2),
                  amp: inst.asset === 'grass_tuft' ? 0.036 : 0.014,
                });
              }
              if (inst.asset === 'village_pond') {
                obj.traverse(ch => {
                  const m = ch as THREE.Mesh;
                  if (!m.isMesh) return;
                  const nm = (m.name || '').toLowerCase();
                  if (nm.includes('water') || nm.includes('surface')) {
                    this.waterMeshes.push({ mesh: m, baseY: m.position.y });
                    this.envFx.attachWaterMesh(m);
                  }
                });
              }
            } catch {
              // Skip any unindexed decorative prop gracefully
            }
          })
        );
        this.pendingChunks.delete(key);
        if (this.disposed || !this.wantedChunks.has(key)) return;
        this.chunkGroup.add(grp);
        this.liveChunks.set(key, grp);
      })();
      jobs.push(job);
    });

    if (awaitInitial) {
      await Promise.all(jobs);
    }
  }

  private isDescendant(node: THREE.Object3D, ancestor: THREE.Object3D): boolean {
    let cur: THREE.Object3D | null = node;
    while (cur) {
      if (cur === ancestor) return true;
      cur = cur.parent;
    }
    return false;
  }

  private registerInstanceCollider(inst: MapLayoutInstance): void {
    const meta = WorldManager.getAssetMeta(inst.asset);
    if (!meta?.colliders?.length) return;
    const [px, , pz] = inst.position;
    const yaw = inst.yaw || 0;
    const scale = inst.scale || 1;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);

    for (const c of meta.colliders) {
      if (c.type === 'box') {
        const cx = c.center[0] * scale;
        const cz = c.center[2] * scale;
        const sx = c.size[0] * scale;
        const sz = c.size[2] * scale;
        const wx = px + cx * cos + cz * sin;
        const wz = pz - cx * sin + cz * cos;
        const hx = (Math.abs(cos) * sx + Math.abs(sin) * sz) / 2;
        const hz = (Math.abs(sin) * sx + Math.abs(cos) * sz) / 2;
        this.boxColliders.push({ minX: wx - hx, maxX: wx + hx, minZ: wz - hz, maxZ: wz + hz });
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
    for (const p of this.plotCoords) {
      const cropGroup = new THREE.Group();
      cropGroup.position.set(p.x, p.y + 0.295, p.z);
      this.worldRoot.add(cropGroup);

      const moistGeo = new THREE.PlaneGeometry(3.4, 2.75);
      moistGeo.rotateX(-Math.PI / 2);
      const moisturePatch = new THREE.Mesh(
        moistGeo,
        new THREE.MeshStandardMaterial({ color: '#4a311f', transparent: true, opacity: 0, roughness: 0.85 })
      );
      moisturePatch.position.set(p.x, p.y + 0.298, p.z);
      this.worldRoot.add(moisturePatch);

      const indGeo = new THREE.RingGeometry(1.9, 2.08, 36);
      indGeo.rotateX(-Math.PI / 2);
      const indicatorRing = new THREE.Mesh(
        indGeo,
        new THREE.MeshBasicMaterial({
          color: '#ffbc4c',
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      indicatorRing.position.set(p.x, p.y + 0.31, p.z);
      indicatorRing.visible = false;
      this.worldRoot.add(indicatorRing);

      this.plotVisuals.set(p.plotId, {
        plotId: p.plotId,
        x: p.x,
        y: p.y,
        z: p.z,
        cropGroup,
        indicatorRing,
        moisturePatch,
        renderedKey: '',
      });
    }
  }

  private async syncFarmPlotVisuals(): Promise<void> {
    if (this.mapId !== 'gokulam') return;
    const now = Date.now();
    for (const plot of this.save.farmPlots) {
      const visual = this.plotVisuals.get(plot.plotId);
      if (!visual) continue;
      (visual.moisturePatch.material as THREE.MeshStandardMaterial).opacity = plot.watered ? 0.34 : 0;
      const prog = getPlotProgress(plot, now);
      const stage = !plot.cropId ? 'empty' : prog.ready ? 'mature' : 'young';
      const nextKey = `${plot.cropId || 'none'}:${stage}`;
      visual.indicatorRing.visible = Boolean(plot.cropId && prog.ready);
      if (visual.renderedKey === nextKey) continue;
      visual.renderedKey = nextKey;

      while (visual.cropGroup.children.length > 0) {
        visual.cropGroup.remove(visual.cropGroup.children[0]);
      }
      if (!plot.cropId) continue;

      const modelKey = `${plot.cropId}_${stage}`;
      const rows = [-0.88, -0.29, 0.29, 0.88];
      const cols = [-1.25, -0.62, 0, 0.62, 1.25];
      for (const rz of rows) {
        for (const cx of cols) {
          try {
            const plant = await WorldManager.instantiateAsset(modelKey);
            if (this.disposed) return;
            plant.position.set(cx, 0, rz);
            plant.scale.setScalar(stage === 'mature' ? 0.9 : 0.74);
            visual.cropGroup.add(plant);
          } catch {
            // ignore missing model
          }
        }
      }
    }
  }

  private async spawnGokulamCattle(
    instances: MapLayoutInstance[],
    cowPos: [number, number, number] | null,
    bullPos: [number, number, number] | null
  ): Promise<void> {
    this.cattleAgents.forEach(a => a.dispose());
    this.cattleAgents = [];

    const goshalaInst = instances.find(i => i.asset === 'goshala');
    const troughInst = instances.find(i => i.asset === 'water_trough');
    const goshalaPos = goshalaInst
      ? { x: goshalaInst.position[0], z: goshalaInst.position[2] + 3.2 }
      : { x: 27, z: -18 };
    const waterTroughPos = troughInst
      ? { x: troughInst.position[0], z: troughInst.position[2] + 1.2 }
      : { x: 24, z: -14.8 };
    const pastureCenter = { x: 30, z: -7 };

    for (const animal of this.save.animals as GokulAnimal[]) {
      const isCow = animal.sex === 'female';
      const raw = isCow ? cowPos ?? [32, 0, -8] : bullPos ?? [23, 0, -6];
      try {
        const sprite = await createAnimatedSprite(animal.breedId, {
          worldHeight: isCow ? 2.72 : 2.86,
          shadowRadius: isCow ? [0.78, 0.44] : [0.82, 0.46],
          initialAction: 'idle',
          initialDirection: isCow ? 'south' : 'west',
        });
        if (this.disposed) {
          sprite.dispose();
          return;
        }
        this.worldRoot.add(sprite.group);
        const agent = new CattleBehaviorAgent({
          animal,
          sprite,
          startX: raw[0],
          startZ: raw[2],
          goshalaPos,
          waterTroughPos,
          pastureCenter,
          pastureRadius: 9.5,
          canWalkTo: (nx, nz) => this.canWalkTo(nx, nz),
          sampleY: (nx, nz) => sampleTerrainHeight(this.heightfield, nx, nz),
        });
        this.cattleAgents.push(agent);
      } catch (err) {
        console.warn('[GokulMultiMapWorld] Animated cattle sheet fallback:', animal.breedId, err);
      }
    }
  }

  private async spawnGokulamWildlife(instances: MapLayoutInstance[]): Promise<void> {
    const pond = instances.find(i => i.asset === 'village_pond');
    const mandir = instances.find(i => i.asset === 'mandir_vimana');

    const specs: {
      key: 'butterfly' | 'dragonfly' | 'bird';
      cx: number;
      cz: number;
      h: number;
      rx: number;
      rz: number;
      speed: number;
      size: number;
    }[] = [
      // Butterflies over Gochar Bhumi pasture
      { key: 'butterfly', cx: 29, cz: -7, h: 1.35, rx: 6.5, rz: 5.0, speed: 0.42, size: 0.65 },
      { key: 'butterfly', cx: 24, cz: -10, h: 1.55, rx: 5.2, rz: 4.5, speed: 0.36, size: 0.6 },
      // Butterfly near Mandir courtyard
      {
        key: 'butterfly',
        cx: mandir ? mandir.position[0] + 2 : -32,
        cz: mandir ? mandir.position[2] + 5 : -20,
        h: 1.25,
        rx: 4.2,
        rz: 3.4,
        speed: 0.48,
        size: 0.62,
      },
      // Dragonflies skimming above Jalashaya pond
      {
        key: 'dragonfly',
        cx: pond ? pond.position[0] : -29,
        cz: pond ? pond.position[2] : 23,
        h: 1.1,
        rx: 4.0,
        rz: 3.2,
        speed: 0.72,
        size: 0.65,
      },
      {
        key: 'dragonfly',
        cx: pond ? pond.position[0] + 1.2 : -28,
        cz: pond ? pond.position[2] - 1 : 22,
        h: 1.45,
        rx: 3.1,
        rz: 2.8,
        speed: 0.62,
        size: 0.58,
      },
      // Birds gliding softly above village trees
      { key: 'bird', cx: 4, cz: -4, h: 6.8, rx: 20, rz: 16, speed: 0.16, size: 0.95 },
      { key: 'bird', cx: -14, cz: 10, h: 7.6, rx: 18, rz: 14, speed: 0.14, size: 0.9 },
    ];

    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      try {
        const sprite = await createAnimatedSprite(s.key, {
          worldHeight: s.size,
          shadowRadius: null,
          initialAction: 'flutter',
          initialDirection: 'east',
        });
        if (this.disposed) {
          sprite.dispose();
          return;
        }
        sprite.mesh.castShadow = false;
        this.worldRoot.add(sprite.group);
        this.critters.push({
          sprite,
          centerX: s.cx,
          centerZ: s.cz,
          baseHeight: s.h,
          radiusX: s.rx,
          radiusZ: s.rz,
          speed: s.speed,
          phase: i * 1.45,
          prevX: s.cx,
          prevZ: s.cz,
        });
      } catch {
        // Non-fatal ambient wildlife skip
      }
    }
  }

  private async spawnForestWildlife(instances: MapLayoutInstance[]): Promise<void> {
    // 1. Animated shy spotted deer along forest clearings (using real 6-frame `deer_walk` sheet)
    const deerSpots: [number, number][] = [
      [14, 118],
      [30, 79],
      [33, 82],
      [-18, 22],
    ];
    for (let i = 0; i < deerSpots.length; i++) {
      const [dx, dz] = deerSpots[i];
      try {
        const sprite = await createAnimatedSprite('deer', {
          worldHeight: 2.15,
          shadowRadius: [0.58, 0.34],
          initialAction: 'walk',
          initialDirection: i % 2 === 0 ? 'east' : 'west',
        });
        if (this.disposed) {
          sprite.dispose();
          return;
        }
        this.worldRoot.add(sprite.group);
        this.forestDeer.push(
          new ForestDeerAgent({
            sprite,
            startX: dx,
            startZ: dz,
            seed: 101 + i * 37,
            sampleY: (nx, nz) => sampleTerrainHeight(this.heightfield, nx, nz),
            canWalkTo: (nx, nz) => this.canWalkTo(nx, nz),
          })
        );
      } catch {
        // Non-fatal skip
      }
    }

    // 2. Native Indian 3D wildlife models from the layout (peacock, bonnet macaque, squirrel)
    const staticSpots = instances.filter(
      inst =>
        inst.role === 'wildlife' &&
        (inst.asset === 'peacock' || inst.asset === 'bonnet_macaque' || inst.asset === 'indian_squirrel')
    );
    for (let i = 0; i < staticSpots.length; i++) {
      const st = staticSpots[i];
      try {
        const obj = await WorldManager.instantiateAsset(st.asset);
        if (this.disposed) return;
        const gy = sampleTerrainHeight(this.heightfield, st.position[0], st.position[2]);
        obj.position.set(st.position[0], gy, st.position[2]);
        obj.rotation.y = st.yaw || 0;
        obj.scale.setScalar(st.scale || 1);
        this.worldRoot.add(obj);
        this.staticWildlife.push({ obj, baseY: gy, phase: i * 1.9 });
      } catch {
        // Non-fatal skip
      }
    }

    // 3. Ambient butterflies, dragonflies near river crossings, and gliding forest birds
    const flightSpecs: {
      key: 'butterfly' | 'dragonfly' | 'bird';
      cx: number;
      cz: number;
      h: number;
      rx: number;
      rz: number;
      speed: number;
      size: number;
    }[] = [
      { key: 'butterfly', cx: 3, cz: 132, h: 1.4, rx: 5.5, rz: 4.5, speed: 0.45, size: 0.65 },
      { key: 'butterfly', cx: -4, cz: 114, h: 1.5, rx: 6.0, rz: 5.0, speed: 0.4, size: 0.62 },
      { key: 'butterfly', cx: 9, cz: 105, h: 1.3, rx: 4.8, rz: 4.2, speed: 0.48, size: 0.64 },
      { key: 'dragonfly', cx: -7, cz: 34, h: 1.25, rx: 4.8, rz: 3.8, speed: 0.72, size: 0.68 },
      { key: 'dragonfly', cx: -6, cz: 22, h: 1.35, rx: 3.5, rz: 3.2, speed: 0.66, size: 0.62 },
      { key: 'bird', cx: 2, cz: 118, h: 7.4, rx: 22, rz: 18, speed: 0.16, size: 0.96 },
      { key: 'bird', cx: -10, cz: 58, h: 8.2, rx: 24, rz: 18, speed: 0.15, size: 0.96 },
      { key: 'bird', cx: -32, cz: -45, h: 8.8, rx: 26, rz: 20, speed: 0.13, size: 0.96 },
    ];
    for (let i = 0; i < flightSpecs.length; i++) {
      const s = flightSpecs[i];
      try {
        const sprite = await createAnimatedSprite(s.key, {
          worldHeight: s.size,
          shadowRadius: null,
          initialAction: 'flutter',
          initialDirection: 'east',
        });
        if (this.disposed) {
          sprite.dispose();
          return;
        }
        sprite.mesh.castShadow = false;
        this.worldRoot.add(sprite.group);
        this.critters.push({
          sprite,
          centerX: s.cx,
          centerZ: s.cz,
          baseHeight: s.h,
          radiusX: s.rx,
          radiusZ: s.rz,
          speed: s.speed,
          phase: i * 1.15,
          prevX: s.cx,
          prevZ: s.cz,
        });
      } catch {
        // Non-fatal skip
      }
    }
  }

  private rebuildInteractables(
    instances: MapLayoutInstance[],
    cowPos: [number, number, number] | null,
    bullPos: [number, number, number] | null
  ): void {
    const list: InteractionPoint[] = [];

    if (this.mapId === 'gokulam') {
      const findInst = (asset: string) => instances.find(i => i.asset === asset);
      const sabha = findInst('gokul_sabha');
      const goshala = findInst('goshala');
      const mandir = findInst('mandir_vimana');
      const shilpa = findInst('shilpashala');
      const well = findInst('village_well');
      const wt = findInst('water_trough');

      if (sabha) list.push({ id: 'gokul_sabha', kind: 'gokul_sabha', x: sabha.position[0], z: sabha.position[2] + 3.2, radius: 3.4, label: 'Gokul Sabha', sublabel: 'Upgrades & milestones' });
      if (goshala) list.push({ id: 'goshala', kind: 'goshala', x: goshala.position[0], z: goshala.position[2] + 2.8, radius: 3.5, label: 'Goshala', sublabel: 'Manage herd & shelter' });
      if (mandir) list.push({ id: 'mandir', kind: 'mandir', x: mandir.position[0], z: mandir.position[2] + 3.0, radius: 3.2, label: 'Mandir', sublabel: 'Daily Puja & Darshan' });
      if (shilpa) list.push({ id: 'shilpashala', kind: 'shilpashala', x: shilpa.position[0], z: shilpa.position[2] + 2.8, radius: 3.2, label: 'Shilpashala', sublabel: 'Craft Dung Cakes & Jeevamrita' });
      if (well) list.push({ id: 'village_well', kind: 'village_well', x: well.position[0], z: well.position[2] + 1.5, radius: 2.6, label: 'Village Well', sublabel: 'Draw fresh water' });
      if (wt) list.push({ id: 'water_trough', kind: 'water_trough', x: wt.position[0], z: wt.position[2] + 1.0, radius: 2.2, label: 'Water Trough', sublabel: 'Hydrate cattle' });

      for (const animal of this.save.animals) {
        const isCow = animal.sex === 'female';
        const raw = isCow ? cowPos ?? [32, 0, -8] : bullPos ?? [23, 0, -6];
        list.push({
          id: `animal-${animal.id}`,
          kind: isCow ? 'cow' : 'bullock',
          animalId: animal.id,
          x: raw[0],
          z: raw[2],
          radius: 2.6,
          label: `Attend to ${animal.name}`,
          sublabel: animal.breedName,
        });
      }

      for (const plot of this.plotCoords) {
        const st = this.save.farmPlots.find(f => f.plotId === plot.plotId);
        const prog = st ? getPlotProgress(st, Date.now()) : null;
        list.push({
          id: `farm_plot_${plot.plotId}`,
          kind: 'farm_plot',
          plotId: plot.plotId,
          x: plot.x,
          z: plot.z,
          radius: 2.8,
          label: `Farm Plot #${plot.plotId}`,
          sublabel: !st?.cropId ? 'Empty — sow seeds' : prog?.ready ? `${CROPS[st.cropId].name} ready!` : `${CROPS[st.cropId].name} (${Math.round(prog?.pct || 0)}%)`,
        });
      }
    } else if (this.mapId === 'forest') {
      const cave = instances.find(i => i.role === 'cave');
      if (cave) {
        list.push({ id: 'vanam-cave', kind: 'vanam', x: cave.position[0], z: cave.position[2] + 4.5, radius: 4.5, label: 'Granite Cave Trail', sublabel: 'Microbe-rich forest soil & fallen branches' });
      }
      list.push({ id: 'vanam-grove-entry', kind: 'vanam', x: 4, z: 129, radius: 4.2, label: 'Nimba Grove Discovery', sublabel: 'Identify neem, fallen wood & leaves' });
      list.push({ id: 'vanam-trail-south', kind: 'vanam', x: 10, z: 112, radius: 4.2, label: 'Vamsha Bamboo Patch', sublabel: 'Gather permitted bamboo & soil' });
      list.push({ id: 'vanam-trail-mid', kind: 'vanam', x: -8, z: 35, radius: 4.4, label: 'River Crossing Herbs', sublabel: 'Traditional flora observation (Grantha)' });
      list.push({ id: 'vanam-glade', kind: 'vanam', x: 26, z: 80, radius: 4.6, label: 'Deer Clearing Flora', sublabel: 'Observe wildlife respectfully & gather seeds' });
    } else if (this.mapId === 'marketplace') {
      for (const inst of instances) {
        if (inst.role === 'shop') {
          const cleanName = inst.name.replace(/^Shop_/, '').replace(/_/g, ' ');
          list.push({
            id: `shop-${inst.name}`,
            kind: 'gram_haat',
            x: inst.position[0],
            z: inst.position[2] + 2.8,
            radius: 3.3,
            label: `Gram Haat — ${cleanName.charAt(0).toUpperCase() + cleanName.slice(1)}`,
            sublabel: 'Buy seeds & sell produce',
          });
        }
      }
    }

    this.interactables = list;
  }

  private applyLightingForTime(minutes: number): void {
    const h = (minutes % 1440) / 60;
    const isForest = this.mapId === 'forest';
    if (h >= 5 && h < 9.5) {
      this.sunLight.color.set('#ffe7b3');
      this.sunLight.intensity = isForest ? 1.55 : 1.92;
      this.hemiLight.intensity = isForest ? 0.96 : 1.08;
    } else if (h >= 9.5 && h < 16.5) {
      this.sunLight.color.set('#fff8e6');
      this.sunLight.intensity = isForest ? 1.72 : 2.1;
      this.hemiLight.intensity = isForest ? 1.02 : 1.15;
    } else if (h >= 16.5 && h < 19.5) {
      this.sunLight.color.set('#ffb870');
      this.sunLight.intensity = 1.6;
      this.hemiLight.intensity = 0.85;
    } else {
      this.sunLight.color.set('#a8c4e8');
      this.sunLight.intensity = 0.92;
      this.hemiLight.intensity = 0.65;
    }
  }

  private canWalkTo(nx: number, nz: number): boolean {
    if (nx < this.bounds.minX || nx > this.bounds.maxX || nz < this.bounds.minZ || nz > this.bounds.maxZ) {
      return false;
    }
    const r = 0.32;
    for (const box of this.boxColliders) {
      if (nx + r > box.minX && nx - r < box.maxX && nz + r > box.minZ && nz - r < box.maxZ) {
        return false;
      }
    }
    const onBridge = this.bridgeDecks.some(
      b => nx >= b.minX && nx <= b.maxX && nz >= b.minZ && nz <= b.maxZ
    );
    if (!onBridge) {
      for (const z of this.waterZones) {
        const dx = (nx - z.cx) / z.rx;
        const dz = (nz - z.cz) / z.rz;
        if (dx * dx + dz * dz < 1.0) return false;
      }
    }
    return true;
  }

  private updateMovement(dt: number): void {
    if (this.paused || this.gateModalOpen || !this.playerAnim) {
      // Keep camera settled & animate idle/action pose even while modal/pause is active
      this.cameraCtrl.update(this.focusPoint, dt, this.elapsed);
      if (this.playerAnim) {
        this.playerAnim.sprite.faceCameraYaw(this.cameraCtrl.getBillboardYaw());
        this.playerAnim.sprite.update(dt);
      }
      return;
    }

    let ix = 0;
    let iz = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;

    const busyAction = this.playerAnim.isBusyWithAction();
    const moving = !busyAction && (ix !== 0 || iz !== 0);
    const running = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const prevY = this.playerY;

    if (moving) {
      const { forward, right } = this.cameraCtrl.getGroundBasis();
      const moveDir = new THREE.Vector3()
        .addScaledVector(right, ix)
        .addScaledVector(forward, -iz)
        .normalize();

      const speed = running ? 8.2 : 4.8;
      const dx = moveDir.x * speed * dt;
      const dz = moveDir.z * speed * dt;

      if (this.canWalkTo(this.playerX + dx, this.playerZ)) this.playerX += dx;
      if (this.canWalkTo(this.playerX, this.playerZ + dz)) this.playerZ += dz;

      if (Math.abs(ix) >= Math.abs(iz)) {
        this.playerDir = ix > 0 ? 'east' : 'west';
      } else {
        this.playerDir = iz > 0 ? 'south' : 'north';
      }
    }

    this.playerY = sampleTerrainHeight(this.heightfield, this.playerX, this.playerZ);
    const slopeSpeed = dt > 0.001 ? (this.playerY - prevY) / dt : 0;
    this.playerAnim.sprite.group.position.set(this.playerX, this.playerY, this.playerZ);

    // Keep shadow frustum centred on the player across expansive maps
    this.sunLight.position.set(this.playerX + 20, this.playerY + 32, this.playerZ + 18);
    this.sunLight.target.position.set(this.playerX, this.playerY, this.playerZ);

    this.focusPoint.set(this.playerX, this.playerY + 0.85, this.playerZ);
    this.cameraCtrl.update(this.focusPoint, dt, this.elapsed);

    const camYaw = this.cameraCtrl.getBillboardYaw();
    const { forward } = this.cameraCtrl.getGroundBasis();
    AudioManager.setListener(
      [this.playerX, this.playerY + 1.2, this.playerZ],
      [forward.x, 0, forward.z]
    );
    this.playerAnim.updateLocomotion(dt, moving, running, slopeSpeed, this.playerDir, camYaw);

    // Occasional non-spammy environmental SFX (distant birds & soft cow moo)
    if (AudioManager.isUnlocked()) {
      if (!this.audioLoopsStarted) {
        this.audioLoopsStarted = true;
        this.startMapSpatialLoops();
      }
      if (this.elapsed >= this.nextAmbientSfxAt && (this.mapId === 'gokulam' || this.mapId === 'forest')) {
        this.nextAmbientSfxAt = this.elapsed + 22 + Math.random() * 18;
        void AudioManager.play('forest_bird_chirps', { channel: 'ambience', gain: 0.45, cooldownMs: 12000 });
      }
      if (this.mapId === 'gokulam' && this.cattleAgents.length > 0 && this.elapsed >= this.nextCowMooAt) {
        this.nextCowMooAt = this.elapsed + 28 + Math.random() * 18;
        const cow = this.cattleAgents[Math.floor(Math.random() * this.cattleAgents.length)];
        void AudioManager.play('cow_soft_moo', {
          channel: 'animal',
          position: [cow.x, cow.y + 1, cow.z],
          gain: 0.65,
          cooldownMs: 20000,
        });
      }
    }

    // Update Gram Haat animated NPCs & occasional floating dialogue bubble
    if (this.marketNpcs && this.cb.onSpeechBubble) {
      const bubble = this.marketNpcs.update(
        dt,
        this.playerX,
        this.playerZ,
        this.cameraCtrl.camera,
        camYaw,
        this.container.clientWidth || window.innerWidth,
        this.container.clientHeight || window.innerHeight
      );
      const bKey = bubble ? `${bubble.id}:${bubble.text}:${Math.round(bubble.x / 3)}:${Math.round(bubble.y / 3)}` : '';
      if (bKey !== this.lastBubbleKey) {
        if (bubble && !this.lastBubbleKey) {
          AudioManager.duck(1400);
        }
        this.lastBubbleKey = bKey;
        this.cb.onSpeechBubble(bubble);
      }
    }

    // Update living animated cattle agents & sync their moving interaction anchor
    for (const agent of this.cattleAgents) {
      agent.update(dt, this.playerX, this.playerZ, camYaw, this.save.gameTimeMinutes, this.cattleAgents);
      const pt = this.interactables.find(i => i.animalId === agent.animalId);
      if (pt) {
        pt.x = agent.x;
        pt.z = agent.z;
        const animal = this.save.animals.find(a => a.id === agent.animalId);
        if (animal) {
          pt.sublabel = `${animal.breedName} • ${agent.getLabel()}`;
        }
      }
    }

    // Update animated forest deer & subtle idle breathing on static 3D forest wildlife
    for (const deer of this.forestDeer) {
      deer.update(dt, this.playerX, this.playerZ, camYaw);
    }
    for (const sw of this.staticWildlife) {
      sw.obj.position.y = sw.baseY + Math.sin(this.elapsed * 2.1 + sw.phase) * 0.02;
    }

    // Update ambient animated wildlife (butterflies, dragonflies, gliding birds)
    for (const cr of this.critters) {
      const t = this.elapsed * cr.speed + cr.phase;
      const nx = cr.centerX + Math.cos(t) * cr.radiusX;
      const nz = cr.centerZ + Math.sin(t * 1.17) * cr.radiusZ;
      const ny =
        sampleTerrainHeight(this.heightfield, nx, nz) +
        cr.baseHeight +
        Math.sin(t * 2.9) * 0.25;
      const dx = nx - cr.prevX;
      const dz = nz - cr.prevZ;
      cr.prevX = nx;
      cr.prevZ = nz;
      cr.sprite.group.position.set(nx, ny, nz);
      cr.sprite.setDirection(dx >= 0 ? 'east' : 'west');
      cr.sprite.faceCameraYaw(camYaw);
      cr.sprite.update(dt);
    }

    // Stream nearby chunks as player travels
    void this.updateChunks(this.playerX, this.playerZ);

    // Shelter roof auto-hide + camera sightline occlusion fade
    for (const b of this.roofBuildings) {
      const inside =
        this.playerX >= b.zone.minX &&
        this.playerX <= b.zone.maxX &&
        this.playerZ >= b.zone.minZ &&
        this.playerZ <= b.zone.maxZ;
      setExpansionRoofVisible(b.obj, this.forceRoofsVisible && !inside);
      setRoofVisible(b.obj, this.forceRoofsVisible && !inside);
    }
    this.updatePlayerOcclusion(dt);

    // Gateway proximity trigger (requires walking outside to re-arm after "No")
    for (const g of this.gates) {
      const dist = Math.hypot(this.playerX - g.def.position[0], this.playerZ - g.def.position[2]);
      const triggerR = Math.max(2.6, g.def.triggerRadius + 0.5);
      if (g.disarmed && dist > triggerR + 2.0) {
        g.disarmed = false;
      } else if (!g.disarmed && dist <= triggerR) {
        g.disarmed = true;
        this.gateModalOpen = true;
        this.keys.clear();
        this.cameraCtrl.setPaused(true);
        this.cb.onGatePrompt(g.def);
        break;
      }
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
      const by = sampleTerrainHeight(this.heightfield, best.x, best.z);
      this.focusRing.visible = true;
      this.focusRing.position.set(best.x, by + (best.kind === 'farm_plot' ? 0.34 : 0.1), best.z);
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

  private registerOccludable(root: THREE.Object3D): void {
    const meshes: THREE.Mesh[] = [];
    const originals: OccludableItem['originals'] = [];
    root.traverse(ch => {
      const m = ch as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      if (!mat) return;
      meshes.push(m);
      originals.push({
        transparent: Boolean(mat.transparent),
        opacity: typeof mat.opacity === 'number' ? mat.opacity : 1,
        depthWrite: mat.depthWrite !== false,
        alphaTest: mat.alphaTest || 0,
      });
    });
    if (!meshes.length) return;
    const item: OccludableItem = { root, meshes, targetOpacity: 1, currentOpacity: 1, materialsCloned: false, originals };
    this.occludables.push(item);
    meshes.forEach(m => this.occludableMeshMap.set(m, item));
  }

  private updatePlayerOcclusion(dt: number): void {
    this.occludedThisFrame.clear();
    const camPos = this.cameraCtrl.camera.position;
    const targets: THREE.Object3D[] = [];
    for (const o of this.occludables) targets.push(...o.meshes);
    if (!targets.length) return;

    for (const hy of [0.4, 1.0, 1.5]) {
      this.rayTarget.set(this.playerX, this.playerY + hy, this.playerZ);
      this.rayDir.subVectors(this.rayTarget, camPos);
      const dist = this.rayDir.length();
      if (dist < 0.6) continue;
      this.rayDir.divideScalar(dist);
      this.raycaster.set(camPos, this.rayDir);
      this.raycaster.near = 0.2;
      this.raycaster.far = dist - 0.35;
      for (const hit of this.raycaster.intersectObjects(targets, false)) {
        if (!hit.object.visible) continue;
        const item = this.occludableMeshMap.get(hit.object);
        if (item) this.occludedThisFrame.add(item);
      }
    }

    const alpha = 1 - Math.exp(-9.0 * dt);
    for (const o of this.occludables) {
      o.targetOpacity = this.occludedThisFrame.has(o) ? 0.28 : 1;
      const diff = o.targetOpacity - o.currentOpacity;
      o.currentOpacity = Math.abs(diff) < 0.005 ? o.targetOpacity : o.currentOpacity + diff * alpha;
      const fading = o.currentOpacity < 0.99;
      if (fading && !o.materialsCloned) {
        o.meshes.forEach(m => {
          m.material = Array.isArray(m.material) ? m.material.map(s => s.clone()) : m.material.clone();
        });
        o.materialsCloned = true;
      }
      if (!o.materialsCloned) continue;
      for (let i = 0; i < o.meshes.length; i++) {
        const orig = o.originals[i];
        const mats = Array.isArray(o.meshes[i].material) ? (o.meshes[i].material as THREE.Material[]) : [o.meshes[i].material as THREE.Material];
        for (const mat of mats) {
          if (fading) {
            mat.transparent = true;
            mat.depthWrite = false;
            mat.opacity = orig.opacity * o.currentOpacity;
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

  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    this.updateMovement(dt);

    // Dynamic breeze-modulated world particles, falling leaves & water ripples
    const windStrength = this.envFx.update(dt, this.elapsed, this.playerX, this.playerY, this.playerZ);

    // Subtle animated water & foliage driven by breeze intensity
    for (const w of this.waterMeshes) {
      w.mesh.position.y = w.baseY + Math.sin(this.elapsed * 1.8) * 0.015;
    }
    for (const item of this.swayItems) {
      item.object.rotation.z =
        item.baseRotZ + Math.sin(this.elapsed * 1.3 + item.phase) * item.amp * windStrength;
    }
    for (const g of this.gates) {
      g.beacon.rotation.y += dt * 1.2;
      g.beacon.position.y =
        sampleTerrainHeight(this.heightfield, g.def.position[0], g.def.position[2]) +
        2.35 +
        Math.sin(this.elapsed * 2.4) * 0.16;
    }

    if (!this.paused && !this.gateModalOpen) {
      const nextMins = (this.save.gameTimeMinutes + dt * 1.5) % 1440;
      this.save = { ...this.save, gameTimeMinutes: nextMins };
      if (this.elapsed - this.lastClockPush >= 1.5) {
        this.lastClockPush = this.elapsed;
        this.applyLightingForTime(nextMins);
        this.cb.onTimeTick(nextMins);
      }
    }

    if (this.mapId === 'gokulam' && this.elapsed - this.lastCropSync >= 2.2) {
      this.lastCropSync = this.elapsed;
      void this.syncFarmPlotVisuals();
    }

    if (!this.paused && !this.gateModalOpen && this.elapsed - this.lastSavePush >= 3.0) {
      this.lastSavePush = this.elapsed;
      this.cb.onPlayerMoveSave(this.mapId, this.playerX, this.playerZ, this.playerDir);
    }

    if (this.composer && GRAPHICS_PRESETS[this.graphicsPreset].useBloom) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.cameraCtrl.camera);
    }
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    void AudioManager.unlock();
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    this.keys.add(e.code);
    if (e.code === 'KeyE' && this.activePrompt && !this.paused && !this.gateModalOpen) {
      e.preventDefault();
      this.cb.onInteract(this.activePrompt);
    } else if (e.code === 'KeyR' && !this.paused && !this.gateModalOpen) {
      e.preventDefault();
      this.cameraCtrl.reset();
    } else if (e.code === 'KeyI' && !this.gateModalOpen) {
      e.preventDefault();
      this.cb.onToggleInventory();
    } else if (e.code === 'KeyM' && !this.gateModalOpen) {
      e.preventDefault();
      this.cb.onToggleMap();
    } else if (e.code === 'Escape' && !this.gateModalOpen) {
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
    const defaultVh = this.mapId === 'forest' ? 19 : this.mapId === 'marketplace' ? 16 : 17;
    this.cameraCtrl.resize(w, h, defaultVh);
    this.renderer.setSize(w, h);
    this.composer?.setSize(w, h);
  };

  private handleFirstPointerUnlock = (): void => {
    void AudioManager.unlock();
  };

  private handlePlayerAudioCue(cue: string): void {
    const pos: [number, number, number] = [this.playerX, this.playerY + 0.5, this.playerZ];
    if (cue === 'footstep') {
      const surface =
        this.mapId === 'marketplace'
          ? 'stone'
          : Math.abs(this.playerX) < 5 && this.mapId === 'gokulam'
            ? 'dirt'
            : this.mapId === 'forest'
              ? 'grass'
              : 'grass';
      void AudioManager.footstep(surface, pos);
    } else if (cue === 'footsteps_stone') {
      void AudioManager.footstep('stone', pos);
    } else if (cue === 'well_rope_bucket') {
      void AudioManager.play('well_rope_bucket', { channel: 'action', position: pos, priority: 3 });
    } else if (cue === 'planting_soil') {
      void AudioManager.play('planting_soil', { channel: 'action', position: pos, priority: 2 });
    } else if (cue === 'water_splash') {
      void AudioManager.play('water_splash', { channel: 'action', position: pos, priority: 3 });
    } else if (cue === 'temple_bell') {
      AudioManager.duck(2400);
      void AudioManager.play('temple_bell', { channel: 'action', position: pos, priority: 6 });
    } else if (cue === 'broom_sweep') {
      void AudioManager.play('broom_sweep', { channel: 'action', position: pos, priority: 2 });
    } else if (cue === 'milk_pour') {
      void AudioManager.play('milk_pour', { channel: 'action', position: pos, priority: 3 });
    }
  }

  private startMapSpatialLoops(): void {
    AudioManager.stopSpatialLoops();
    if (this.mapId === 'gokulam') {
      void AudioManager.attachSpatialLoop('breeze_spatial_loop', [26, 2, -8], 0.48);
    } else if (this.mapId === 'forest') {
      void AudioManager.attachSpatialLoop('river_spatial_loop', [-7, 0.8, 35], 0.72);
      void AudioManager.attachSpatialLoop('insects_spatial_loop', [18, 1.5, 88], 0.36);
    }
  }

  private bindEvents(): void {
    window.addEventListener('pointerdown', this.handleFirstPointerUnlock);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('resize', this.handleResize);
  }

  public dismissGatePrompt(): void {
    this.gateModalOpen = false;
    this.cameraCtrl.setPaused(this.paused);
  }

  public updateSaveSnapshot(nextSave: GokulSaveStateV1): void {
    this.save = { ...nextSave, gameTimeMinutes: this.save.gameTimeMinutes };
    for (const agent of this.cattleAgents) {
      const updated = nextSave.animals.find(a => a.id === agent.animalId);
      if (updated) agent.updateAnimalData(updated);
    }
    if (this.mapId === 'gokulam') {
      void this.syncFarmPlotVisuals();
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    this.cameraCtrl.setPaused(paused || this.gateModalOpen);
    if (paused) this.keys.clear();
  }

  public resetCamera(): void {
    this.cameraCtrl.reset();
  }

  public playPlayerAction(action: PlayerActionState): void {
    this.playerAnim?.triggerAction(action);
    if (action === 'well' || action === 'water') {
      this.envFx.triggerWaterSplash(this.playerX, this.playerY, this.playerZ);
    }
  }

  public setRoofsVisible(visible: boolean): void {
    this.forceRoofsVisible = visible;
    for (const b of this.roofBuildings) {
      setExpansionRoofVisible(b.obj, visible);
      setRoofVisible(b.obj, visible);
    }
  }

  public applyGraphicsPreset(presetId: GraphicsPresetId): void {
    this.graphicsPreset = presetId;
    const cfg = GRAPHICS_PRESETS[presetId];
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.maxPixelRatio));
    this.renderer.toneMappingExposure = cfg.toneMappingExposure;
    this.renderer.shadowMap.type = cfg.useSoftShadows ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    this.sunLight.shadow.mapSize.set(cfg.shadowMapSize, cfg.shadowMapSize);
    this.sunLight.shadow.map?.dispose();
    this.sunLight.shadow.map = null;
    this.fillLight.intensity = cfg.rimLightIntensity;

    if (cfg.useBloom) {
      if (!this.composer) {
        this.composer = new EffectComposer(this.renderer);
        this.composer.addPass(new RenderPass(this.scene, this.cameraCtrl.camera));
        this.bloomPass = new UnrealBloomPass(
          new THREE.Vector2(w, h),
          cfg.bloomStrength,
          cfg.bloomRadius,
          cfg.bloomThreshold
        );
        this.composer.addPass(this.bloomPass);
        this.composer.addPass(new OutputPass());
      } else if (this.bloomPass) {
        this.bloomPass.strength = cfg.bloomStrength;
        this.bloomPass.radius = cfg.bloomRadius;
        this.bloomPass.threshold = cfg.bloomThreshold;
      }
      this.composer.setSize(w, h);
    }
  }

  public getDebugPosition(): {
    mapId: GokulMapId;
    x: number;
    y: number;
    z: number;
    paused: boolean;
    gateModalOpen: boolean;
    hasPlayerAnim: boolean;
    playerState: string;
    keys: string[];
    elapsed: number;
  } {
    return {
      mapId: this.mapId,
      x: this.playerX,
      y: this.playerY,
      z: this.playerZ,
      paused: this.paused,
      gateModalOpen: this.gateModalOpen,
      hasPlayerAnim: Boolean(this.playerAnim),
      playerState: this.playerAnim?.getState() || 'none',
      keys: Array.from(this.keys),
      elapsed: Number(this.elapsed.toFixed(2)),
    };
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.cameraCtrl.dispose();
    AudioManager.stopSpatialLoops();
    window.removeEventListener('pointerdown', this.handleFirstPointerUnlock);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('resize', this.handleResize);
    this.playerAnim?.dispose();
    this.playerAnim = null;
    this.marketNpcs?.dispose();
    this.marketNpcs = null;
    this.cattleAgents.forEach(a => a.dispose());
    this.cattleAgents = [];
    this.forestDeer.forEach(d => d.dispose());
    this.forestDeer = [];
    this.staticWildlife = [];
    this.critters.forEach(c => c.sprite.dispose());
    this.critters = [];
    this.envFx.dispose();
    this.composer?.dispose();
    this.composer = null;
    this.bloomPass = null;
    this.spriteAssets.dispose();
    this.renderer.dispose();
  }
}
