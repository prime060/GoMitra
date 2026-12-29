import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { Direction } from '../types/gokul';
import {
  buildBanyanTree,
  buildGroundVegetation,
  buildNeemTree,
} from './foliageBuilder';
import {
  buildGoshala,
  buildMandir,
  buildVillageWell,
  MandirBuild,
  WellBuild,
} from './architectureBuilder';
import {
  createPaintedTerrainTextures,
  POND_CENTER,
  POND_RADIUS,
  sampleArtLabTerrainHeight,
} from './proceduralTextures';
import { buildNaturalPondWater, PondWaterHandle } from './waterSystem';
import { PlayerAnimationController } from '../engine3d/PlayerAnimationController';
import {
  AnimatedSpriteInstance,
  cameraRelativeFacing,
  createAnimatedSprite,
} from '../engine3d/spriteAnimator';
import { WorldEnvironmentFX } from '../engine3d/WorldEnvironmentFX';
import { AudioManager } from '../engine3d/AudioManager';

export interface ArtLabPrompt {
  id: 'cow' | 'bullock' | 'well' | 'mandir' | 'pond' | 'goshala';
  label: string;
  sublabel: string;
}

export interface ArtLabMetrics {
  fps: number;
  frameMs: number;
  drawCalls: number;
  triangles: number;
  isDefaultCam: boolean;
  zoomPct: number;
}

export interface ArtLabCallbacks {
  onReady: () => void;
  onPrompt: (prompt: ArtLabPrompt | null) => void;
  onActionFeedback: (text: string) => void;
  onMetrics: (m: ArtLabMetrics) => void;
  onInspectAnimal: (kind: 'cow' | 'bullock' | null) => void;
}

const DEFAULT_YAW = 0.22;
const DEFAULT_PITCH = 0.42; // ~24° gentle elevated cinematic angle
const DEFAULT_DIST = 28.5;
const DEFAULT_FOV = 30; // Low-FOV HD-2D cinematic perspective framing whole landmark vista!
const MIN_ZOOM = 0.8;
const MAX_ZOOM = 1.2;

export class ArtLabScene {
  private container: HTMLElement;
  private cb: ArtLabCallbacks;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private sunLight: THREE.DirectionalLight;

  private mandir: MandirBuild;
  private well: WellBuild;
  private goshalaRoof: THREE.Group;
  private pondWater: PondWaterHandle;
  private envFx: WorldEnvironmentFX;

  private swayCards: { mesh: THREE.Object3D; baseRotZ: number; phase: number }[] = [];
  private godRays: THREE.Mesh[] = [];
  private playerAnim: PlayerAnimationController | null = null;
  private cowSprite: AnimatedSpriteInstance | null = null;
  private bullSprite: AnimatedSpriteInstance | null = null;
  private critters: { sprite: AnimatedSpriteInstance; cx: number; cz: number; h: number; rx: number; rz: number; spd: number; ph: number; px: number; pz: number }[] = [];

  private playerX = 0.4;
  private playerY = 0;
  private playerZ = 4.6;
  private playerDir: Direction = 'north';

  // Camera state (cinematic orbit + ±20% zoom + smooth focus mode)
  private targetYaw = DEFAULT_YAW;
  private currentYaw = DEFAULT_YAW;
  private targetPitch = DEFAULT_PITCH;
  private currentPitch = DEFAULT_PITCH;
  private targetZoom = 1.0;
  private currentZoom = 1.0;
  private focusPoint = new THREE.Vector3(0.4, 1.4, 1.4);
  private currentFocus = new THREE.Vector3(0.4, 1.4, 1.4);
  private cinematicFocus: { pos: THREE.Vector3; zoom: number; pitch: number; timer: number } | null = null;

  private bellSwing = 0;
  private bucketAnim = 0; // 0 = rest, >0 = drawing water cycle
  private roofsVisible = true;
  private activePrompt: ArtLabPrompt | null = null;
  private keys = new Set<string>();
  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinch = 0;
  private dragging = false;

  private disposed = false;
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private lastMetricsAt = 0;

  private colliders = [
    { minX: -14.2, maxX: -7.4, minZ: -12.0, maxZ: -5.2 }, // Mandir core
    { minX: 6.0, maxX: 14.4, minZ: -9.6, maxZ: -8.6 },    // Goshala back wall
    { minX: -3.2, maxX: -0.4, minZ: -3.8, maxZ: -1.0 },   // Village Well
  ];

  constructor(container: HTMLElement, callbacks: ArtLabCallbacks) {
    this.container = container;
    this.cb = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#e8dec4');
    // Linear aerial fog starting strictly behind the playable sanctuary so Mandir & Banyan stay rich & crisp!
    this.scene.fog = new THREE.Fog('#e6dcc2', 38, 98);

    const w = container.clientWidth || window.innerWidth;
    const h = Math.max(1, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.domElement.style.cursor = 'grab';
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    // Gentle low-FOV cinematic elevated perspective camera
    this.camera = new THREE.PerspectiveCamera(DEFAULT_FOV, w / h, 0.25, 160);
    this.applyCameraTransform();

    // Post-processing: restrained selective bloom kissing brass deepams & water glints
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.18, 0.35, 0.94));
    this.composer.addPass(new OutputPass());

    // Warm South Indian morning lighting rig
    const hemi = new THREE.HemisphereLight('#fff4db', '#5a7550', 1.18);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight('#ffe4b0', 2.25);
    this.sunLight.position.set(18, 19, 14);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 70;
    const sd = 24;
    this.sunLight.shadow.camera.left = -sd;
    this.sunLight.shadow.camera.right = sd;
    this.sunLight.shadow.camera.top = sd;
    this.sunLight.shadow.camera.bottom = -sd;
    this.sunLight.shadow.bias = -0.00045;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);

    // Subtle cool-blue sky rim fill so shaded faces & temple carvings stay legible
    const rim = new THREE.DirectionalLight('#b9d6ee', 0.52);
    rim.position.set(-16, 11, -14);
    this.scene.add(rim);

    // 1. Sculpted artist-painted 48×48m terrain
    this.buildTerrain();
    this.buildHorizonHills();

    // 2. Hero Indian Architecture
    this.mandir = buildMandir();
    this.mandir.group.position.set(-10.8, sampleArtLabTerrainHeight(-10.8, -8.4), -8.4);
    this.mandir.group.rotation.y = 0.32;
    this.scene.add(this.mandir.group);

    const goshala = buildGoshala();
    this.goshalaRoof = goshala.roofGroup;
    goshala.group.position.set(10.2, sampleArtLabTerrainHeight(10.2, -6.8), -6.8);
    goshala.group.rotation.y = -0.26;
    this.scene.add(goshala.group);

    this.well = buildVillageWell();
    this.well.group.position.set(-1.8, sampleArtLabTerrainHeight(-1.8, -2.4), -2.4);
    this.scene.add(this.well.group);

    // 3. Branching Fractal Banyan (Vata) + 2 Neem (Nimba) trees
    const banyan = buildBanyanTree(11);
    banyan.group.position.set(-1.5, sampleArtLabTerrainHeight(-1.5, -11.5), -11.5);
    this.scene.add(banyan.group);
    this.swayCards.push(...banyan.swayCards);

    const neem1 = buildNeemTree(23);
    neem1.group.position.set(13.8, sampleArtLabTerrainHeight(13.8, 1.5), 1.5);
    this.scene.add(neem1.group);
    this.swayCards.push(...neem1.swayCards);

    const neem2 = buildNeemTree(41);
    neem2.group.position.set(-14.6, sampleArtLabTerrainHeight(-14.6, 4.2), 4.2);
    this.scene.add(neem2.group);
    this.swayCards.push(...neem2.swayCards);

    // 4. Layered Instanced Grass, Wildflowers, Napier Fodder Field & Pond Stones
    const veg = buildGroundVegetation();
    this.scene.add(veg.group);

    // Raised timber/earthen bund edging around the Napier black-soil fodder field for crisp definition
    const bundMat = new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.94 });
    const fw = 9.0;
    const fd = 7.0;
    const fy = sampleArtLabTerrainHeight(9.2, 7.4) + 0.14;
    for (const zOff of [-fd / 2, fd / 2]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.36, 0.28, 0.36), bundMat);
      b.position.set(9.2, fy, 7.4 + zOff);
      b.castShadow = true;
      b.receiveShadow = true;
      this.scene.add(b);
    }
    for (const xOff of [-fw / 2, fw / 2]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, fd + 0.36), bundMat);
      b.position.set(9.2 + xOff, fy, 7.4);
      b.castShadow = true;
      b.receiveShadow = true;
      this.scene.add(b);
    }

    // 5. Custom GLSL Natural Pond Water
    this.pondWater = buildNaturalPondWater();
    this.scene.add(this.pondWater.mesh);

    // 6. Soft diagonal volumetric morning sun shafts filtering through Banyan canopy
    this.buildGodRays();

    // 7. Ambient falling leaves, sunlit pollen motes & splash bursts
    this.envFx = new WorldEnvironmentFX('gokulam');
    this.scene.add(this.envFx.group);

    this.bindEvents();
    void this.loadActors();
  }

  private buildTerrain(): void {
    const size = 48;
    const segs = 96;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, sampleArtLabTerrainHeight(x, z));
    }
    geo.computeVertexNormals();

    const tex = createPaintedTerrainTextures(size);
    const mat = new THREE.MeshStandardMaterial({
      map: tex.map,
      normalMap: tex.normalMap,
      roughnessMap: tex.roughnessMap,
      roughness: 0.94,
      metalness: 0.0,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.name = 'ArtLab_Terrain';
    this.scene.add(mesh);

    // Extended outer ground skirt blending seamlessly into horizon haze
    const skirt = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#47622b', roughness: 1 })
    );
    skirt.position.y = -0.3;
    skirt.receiveShadow = true;
    this.scene.add(skirt);
  }

  private buildHorizonHills(): void {
    const matA = new THREE.MeshStandardMaterial({ color: '#587246', roughness: 1, flatShading: true });
    const matB = new THREE.MeshStandardMaterial({ color: '#698359', roughness: 1, flatShading: true });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const dist = 42 + (i % 3) * 10;
      const h = 7 + (i % 4) * 3.5;
      const r = 14 + (i % 3) * 5;
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), i % 2 === 0 ? matA : matB);
      m.position.set(Math.cos(a) * dist, h * 0.32 - 1.2, Math.sin(a) * dist);
      m.rotation.y = i;
      this.scene.add(m);
    }
  }

  private buildGodRays(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(255, 238, 178, 0.14)');
    g.addColorStop(0.55, 'rgba(255, 230, 160, 0.05)');
    g.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 256);
    const tex = new THREE.CanvasTexture(canvas);

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const rayConfigs = [
      { x: -3.2, y: 5.5, z: -7.5, w: 3.6, h: 12.5 },
      { x: 1.5, y: 5.8, z: -8.2, w: 2.8, h: 13.0 },
      { x: 11.4, y: 5.4, z: -1.0, w: 2.6, h: 11.5 },
    ];
    for (const r of rayConfigs) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.h), mat);
      m.position.set(r.x, r.y, r.z);
      m.rotation.z = -0.38;
      m.rotation.y = 0.35;
      this.scene.add(m);
      this.godRays.push(m);
    }
  }

  private async loadActors(): Promise<void> {
    try {
      this.playerAnim = await PlayerAnimationController.create({
        initialDirection: this.playerDir,
        onEvent: cue => {
          if (cue === 'footstep') {
            void AudioManager.footstep(Math.hypot(this.playerX, this.playerZ - 4) < 3.5 ? 'dirt' : 'grass');
          } else if (cue === 'well_rope_bucket') {
            void AudioManager.play('well_rope_bucket', { channel: 'action' });
          } else if (cue === 'temple_bell') {
            void AudioManager.play('temple_bell', { channel: 'action' });
          }
        },
      });
      if (this.disposed) return;
      this.playerY = sampleArtLabTerrainHeight(this.playerX, this.playerZ);
      this.playerAnim.sprite.group.position.set(this.playerX, this.playerY, this.playerZ);
      this.scene.add(this.playerAnim.sprite.group);

      // Indigenous Gir Cow grazing near Goshala
      this.cowSprite = await createAnimatedSprite('gir_cow', {
        worldHeight: 2.75,
        shadowRadius: [0.8, 0.44],
        initialAction: 'graze',
        initialDirection: 'west',
      });
      const cy = sampleArtLabTerrainHeight(5.2, -1.2);
      this.cowSprite.group.position.set(5.2, cy, -1.2);
      this.scene.add(this.cowSprite.group);

      // Indigenous Kangayam Bullock resting in shade near Neem & Goshala
      this.bullSprite = await createAnimatedSprite('kangayam_bullock', {
        worldHeight: 2.88,
        shadowRadius: [0.84, 0.46],
        initialAction: 'idle',
        initialDirection: 'south',
      });
      const by = sampleArtLabTerrainHeight(10.8, -1.8);
      this.bullSprite.group.position.set(10.8, by, -1.8);
      this.scene.add(this.bullSprite.group);

      // Ambient butterflies & pond dragonflies
      const cs = [
        { key: 'butterfly', cx: 3.5, cz: 3.2, h: 1.35, rx: 3.8, rz: 2.8, spd: 0.45, sz: 0.62 },
        { key: 'butterfly', cx: -7.5, cz: -3.0, h: 1.3, rx: 3.2, rz: 2.6, spd: 0.4, sz: 0.58 },
        { key: 'dragonfly', cx: POND_CENTER.x, cz: POND_CENTER.z, h: 0.95, rx: 3.4, rz: 2.6, spd: 0.72, sz: 0.64 },
      ];
      for (let i = 0; i < cs.length; i++) {
        const s = cs[i];
        const sp = await createAnimatedSprite(s.key, {
          worldHeight: s.sz,
          shadowRadius: null,
          initialAction: 'flutter',
          initialDirection: 'east',
        });
        sp.mesh.castShadow = false;
        this.scene.add(sp.group);
        this.critters.push({ sprite: sp, cx: s.cx, cz: s.cz, h: s.h, rx: s.rx, rz: s.rz, spd: s.spd, ph: i * 1.7, px: s.cx, pz: s.cz });
      }
    } catch (err) {
      console.warn('[ArtLabScene] Actor sprite load note:', err);
    }

    this.lastTime = performance.now();
    this.loop(this.lastTime);
    this.cb.onReady();
  }

  private canWalk(nx: number, nz: number): boolean {
    if (Math.abs(nx) > 16.5 || Math.abs(nz) > 16.5) return false;
    const pd = Math.hypot((nx - POND_CENTER.x) / (POND_RADIUS.rx * 0.92), (nz - POND_CENTER.z) / (POND_RADIUS.rz * 0.92));
    if (pd < 0.96) return false;
    for (const b of this.colliders) {
      if (nx > b.minX && nx < b.maxX && nz > b.minZ && nz < b.maxZ) return false;
    }
    return true;
  }

  private applyCameraTransform(): void {
    const dist = DEFAULT_DIST * this.currentZoom;
    const horiz = Math.cos(this.currentPitch) * dist;
    const cy = Math.max(2.0, this.currentFocus.y + Math.sin(this.currentPitch) * dist);
    this.camera.position.set(
      this.currentFocus.x + Math.sin(this.currentYaw) * horiz,
      cy,
      this.currentFocus.z + Math.cos(this.currentYaw) * horiz
    );
    this.camera.lookAt(this.currentFocus);
  }

  private triggerPromptAction(p: ArtLabPrompt): void {
    void AudioManager.unlock();
    if (p.id === 'cow') {
      this.playerAnim?.triggerAction('pet', 'east');
      this.cowSprite?.play('idle');
      this.cinematicFocus = { pos: new THREE.Vector3(5.2, 1.3, -1.2), zoom: 0.8, pitch: 0.36, timer: 4.0 };
      this.cb.onInspectAnimal('cow');
      this.cb.onActionFeedback('Gauri (Gir Cow) turns gently toward you.');
    } else if (p.id === 'bullock') {
      this.playerAnim?.triggerAction('pet', 'east');
      this.cinematicFocus = { pos: new THREE.Vector3(10.8, 1.35, -1.8), zoom: 0.8, pitch: 0.36, timer: 4.0 };
      this.cb.onInspectAnimal('bullock');
      this.cb.onActionFeedback('Nandi (Kangayam Bullock) stands calm and alert.');
    } else if (p.id === 'well') {
      this.playerAnim?.triggerAction('well', 'north');
      this.bucketAnim = 1.0;
      this.envFx.triggerWaterSplash(-1.8, sampleArtLabTerrainHeight(-1.8, -2.4) + 0.8, -2.4);
      this.cb.onActionFeedback('Drawing cool water from the village well.');
      void AudioManager.play('well_rope_bucket', { channel: 'action' });
    } else if (p.id === 'mandir') {
      this.playerAnim?.triggerAction('darshan', 'north');
      this.bellSwing = 1.0;
      this.cinematicFocus = { pos: new THREE.Vector3(-10.8, 2.2, -6.5), zoom: 0.84, pitch: 0.34, timer: 3.4 };
      this.cb.onActionFeedback('Anjali Mudra • Temple bell resonates gently.');
      void AudioManager.play('temple_bell', { channel: 'action' });
    } else if (p.id === 'pond') {
      this.playerAnim?.triggerAction('water', 'west');
      this.pondWater.triggerRipple();
      this.envFx.triggerWaterSplash(POND_CENTER.x + 3.4, -0.1, POND_CENTER.z);
      this.cb.onActionFeedback('Cool ripples spread across the sunlit pond.');
      void AudioManager.play('water_splash', { channel: 'action' });
    }
  }

  public interactNow(): void {
    if (this.activePrompt) this.triggerPromptAction(this.activePrompt);
  }

  public resetCamera(): void {
    this.cinematicFocus = null;
    this.targetYaw = DEFAULT_YAW;
    this.targetPitch = DEFAULT_PITCH;
    this.targetZoom = 1.0;
  }

  public setRoofsVisible(v: boolean): void {
    this.roofsVisible = v;
    this.goshalaRoof.visible = v;
  }

  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    // Movement (camera-relative)
    let ix = 0;
    let iz = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;

    const busy = this.playerAnim?.isBusyWithAction() ?? false;
    const moving = !busy && (ix !== 0 || iz !== 0);
    const running = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const prevY = this.playerY;

    if (moving) {
      this.cinematicFocus = null; // Walking exits cinematic close-up smoothly
      const fwd = new THREE.Vector3();
      this.camera.getWorldDirection(fwd);
      fwd.y = 0;
      fwd.normalize();
      const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
      const mv = new THREE.Vector3().addScaledVector(right, ix).addScaledVector(fwd, -iz).normalize();
      const spd = running ? 6.8 : 4.2;
      if (this.canWalk(this.playerX + mv.x * spd * dt, this.playerZ)) this.playerX += mv.x * spd * dt;
      if (this.canWalk(this.playerX, this.playerZ + mv.z * spd * dt)) this.playerZ += mv.z * spd * dt;
      this.playerDir = Math.abs(ix) >= Math.abs(iz) ? (ix > 0 ? 'east' : 'west') : iz > 0 ? 'south' : 'north';
    }

    this.playerY = sampleArtLabTerrainHeight(this.playerX, this.playerZ);
    const slopeSpd = (this.playerY - prevY) / dt;

    // Smooth camera follow / cinematic focus
    if (this.cinematicFocus) {
      this.cinematicFocus.timer -= dt;
      this.focusPoint.copy(this.cinematicFocus.pos);
      this.targetZoom = this.cinematicFocus.zoom;
      this.targetPitch = this.cinematicFocus.pitch;
      if (this.cinematicFocus.timer <= 0) {
        this.cinematicFocus = null;
        this.targetZoom = 1.0;
        this.targetPitch = DEFAULT_PITCH;
      }
    } else {
      this.focusPoint.set(this.playerX, this.playerY + 1.35, this.playerZ - 1.6);
    }

    const alpha = 1 - Math.exp(-7.0 * dt);
    this.currentFocus.lerp(this.focusPoint, alpha);
    this.currentYaw += (this.targetYaw - this.currentYaw) * alpha;
    this.currentPitch += (this.targetPitch - this.currentPitch) * alpha;
    this.currentZoom += (this.targetZoom - this.currentZoom) * alpha;
    this.applyCameraTransform();

    const camYaw = Math.atan2(this.camera.position.x - this.currentFocus.x, this.camera.position.z - this.currentFocus.z);

    if (this.playerAnim) {
      this.playerAnim.sprite.group.position.set(this.playerX, this.playerY, this.playerZ);
      this.playerAnim.updateLocomotion(dt, moving, running, slopeSpd, this.playerDir, camYaw);
    }
    if (this.cowSprite) {
      const dist = Math.hypot(this.playerX - 5.2, this.playerZ + 1.2);
      if (dist < 4.5) {
        this.cowSprite.setDirection(cameraRelativeFacing(this.playerX - 5.2, this.playerZ + 1.2, camYaw));
      }
      this.cowSprite.faceCameraYaw(camYaw);
      this.cowSprite.update(dt);
    }
    if (this.bullSprite) {
      const dist = Math.hypot(this.playerX - 10.8, this.playerZ + 1.8);
      if (dist < 4.5) {
        this.bullSprite.setDirection(cameraRelativeFacing(this.playerX - 10.8, this.playerZ + 1.8, camYaw));
      }
      this.bullSprite.faceCameraYaw(camYaw);
      this.bullSprite.update(dt);
    }

    // Auto-hide goshala roof when stepping inside
    const insideGoshala = this.playerX > 5.8 && this.playerX < 14.5 && this.playerZ > -9.8 && this.playerZ < -3.6;
    this.goshalaRoof.visible = this.roofsVisible && !insideGoshala;

    // Critters & wind-swaying foliage cards
    const wind = this.envFx.update(dt, this.elapsed, this.playerX, this.playerY, this.playerZ);
    for (const sc of this.swayCards) {
      sc.mesh.rotation.z = sc.baseRotZ + Math.sin(this.elapsed * 1.4 + sc.phase) * 0.032 * wind;
    }
    for (const cr of this.critters) {
      const t = this.elapsed * cr.spd + cr.ph;
      const nx = cr.cx + Math.cos(t) * cr.rx;
      const nz = cr.cz + Math.sin(t * 1.15) * cr.rz;
      const ny = sampleArtLabTerrainHeight(nx, nz) + cr.h + Math.sin(t * 3.0) * 0.22;
      cr.sprite.group.position.set(nx, ny, nz);
      cr.sprite.setDirection(nx >= cr.px ? 'east' : 'west');
      cr.px = nx;
      cr.pz = nz;
      cr.sprite.faceCameraYaw(camYaw);
      cr.sprite.update(dt);
    }

    // Water ripples + temple deepam flicker + bell swing + well bucket animation
    this.pondWater.update(this.elapsed);
    this.mandir.deepamLight.intensity = 2.6 + Math.sin(this.elapsed * 7.5) * 0.35 + Math.cos(this.elapsed * 13) * 0.18;
    for (const f of this.mandir.flameMeshes) {
      f.scale.y = 0.9 + Math.sin(this.elapsed * 10 + f.position.x) * 0.18;
    }
    if (this.bellSwing > 0.005) {
      this.bellSwing *= Math.exp(-1.5 * dt);
      this.mandir.bellPivot.rotation.z = Math.sin(this.elapsed * 12) * 0.38 * this.bellSwing;
    } else {
      this.mandir.bellPivot.rotation.z = 0;
    }
    if (this.bucketAnim > 0) {
      this.bucketAnim = Math.max(0, this.bucketAnim - dt * 0.45);
      const drop = Math.sin(this.bucketAnim * Math.PI) * 1.05;
      this.well.bucketGroup.position.y = 1.22 - drop;
      this.well.ropeMesh.scale.y = (1.2 + drop) / 1.2;
      this.well.ropeMesh.position.y = 1.82 - drop * 0.5;
    }

    // Contextual prompts
    const prompts: (ArtLabPrompt & { x: number; z: number; r: number })[] = [
      { id: 'cow', x: 5.2, z: -1.2, r: 3.1, label: 'Interact with Gauri', sublabel: 'Gir Cow • Cinematic focus' },
      { id: 'bullock', x: 10.8, z: -1.8, r: 3.1, label: 'Interact with Nandi', sublabel: 'Kangayam Bullock' },
      { id: 'well', x: -1.8, z: -2.4, r: 3.2, label: 'Draw Water from Well', sublabel: 'Animated bucket & rope' },
      { id: 'mandir', x: -10.8, z: -3.8, r: 3.8, label: 'Temple Darshan', sublabel: 'Anjali Mudra & brass bell' },
      { id: 'pond', x: POND_CENTER.x + 4.8, z: POND_CENTER.z, r: 3.4, label: 'Touch Pond Water', sublabel: 'GLSL ripples & splashes' },
    ];
    let hit: ArtLabPrompt | null = null;
    for (const p of prompts) {
      if (Math.hypot(this.playerX - p.x, this.playerZ - p.z) <= p.r) {
        hit = { id: p.id, label: p.label, sublabel: p.sublabel };
        break;
      }
    }
    if (hit?.id !== this.activePrompt?.id) {
      this.activePrompt = hit;
      this.cb.onPrompt(hit);
    }

    this.renderer.info.autoReset = false;
    this.renderer.info.reset();
    this.composer.render();
    const calls = this.renderer.info.render.calls;
    const tris = this.renderer.info.render.triangles;
    this.renderer.info.autoReset = true;

    // Live FPS & real scene draw-call metrics
    this.fpsAccum += dt;
    this.fpsFrames += 1;
    if (this.elapsed - this.lastMetricsAt >= 0.6) {
      this.lastMetricsAt = this.elapsed;
      const avgDt = this.fpsAccum / Math.max(1, this.fpsFrames);
      this.cb.onMetrics({
        fps: Math.round(1 / Math.max(0.001, avgDt)),
        frameMs: Number((avgDt * 1000).toFixed(1)),
        drawCalls: calls,
        triangles: tris,
        isDefaultCam: Math.abs(this.currentYaw - DEFAULT_YAW) < 0.04 && Math.abs(this.currentZoom - 1) < 0.02,
        zoomPct: Math.round((1 / this.currentZoom) * 100),
      });
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }
  };

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.code);
    if (e.code === 'KeyE' && this.activePrompt) {
      e.preventDefault();
      this.triggerPromptAction(this.activePrompt);
    } else if (e.code === 'KeyR') {
      e.preventDefault();
      this.resetCamera();
    }
  };
  private onKeyUp = (e: KeyboardEvent) => this.keys.delete(e.code);
  private onPointerDown = (e: PointerEvent) => {
    void AudioManager.unlock();
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.renderer.domElement.setPointerCapture?.(e.pointerId);
    if (this.pointers.size === 1) {
      this.dragging = true;
      this.renderer.domElement.style.cursor = 'grabbing';
    } else if (this.pointers.size === 2) {
      const pts = Array.from(this.pointers.values());
      this.lastPinch = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }
  };
  private onPointerMove = (e: PointerEvent) => {
    const prev = this.pointers.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 2) {
      const pts = Array.from(this.pointers.values());
      const d = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (this.lastPinch > 8) {
        this.targetZoom = THREE.MathUtils.clamp(this.targetZoom * (this.lastPinch / d), MIN_ZOOM, MAX_ZOOM);
      }
      this.lastPinch = d;
    } else if (this.dragging) {
      this.cinematicFocus = null;
      this.targetYaw -= dx * 0.0065;
      this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dy * 0.0048, 0.31, 0.92);
    }
  };
  private onPointerUp = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId);
    if (this.pointers.size === 0) {
      this.dragging = false;
      this.renderer.domElement.style.cursor = 'grab';
    }
  };
  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.cinematicFocus = null;
    this.targetZoom = THREE.MathUtils.clamp(this.targetZoom + e.deltaY * 0.0008, MIN_ZOOM, MAX_ZOOM);
  };
  private onResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  };

  private bindEvents(): void {
    const el = this.renderer.domElement;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointermove', this.onPointerMove);
    el.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('pointercancel', this.onPointerUp);
    el.addEventListener('wheel', this.onWheel, { passive: false });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    const el = this.renderer.domElement;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    el.removeEventListener('pointerdown', this.onPointerDown);
    el.removeEventListener('pointermove', this.onPointerMove);
    el.removeEventListener('pointerup', this.onPointerUp);
    el.removeEventListener('pointercancel', this.onPointerUp);
    el.removeEventListener('wheel', this.onWheel);
    this.playerAnim?.dispose();
    this.cowSprite?.dispose();
    this.bullSprite?.dispose();
    this.critters.forEach(c => c.sprite.dispose());
    this.pondWater.dispose();
    this.envFx.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
