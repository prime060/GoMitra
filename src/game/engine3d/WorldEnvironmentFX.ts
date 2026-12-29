import * as THREE from 'three';
import type { GokulMapId } from '../types/gokul';
import { EXPANSION_BASE_URL } from './WorldManager';

interface LeafParticle {
  x: number;
  y: number;
  z: number;
  vy: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  spin: number;
  phase: number;
  scale: number;
}

interface SplashParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

/**
 * Lightweight GPU-friendly environmental life layer for Gokulam, Forest & Marketplace:
 * - Animated water normal-map ripple scrolling using `textures/water_normal.png`
 * - Gently tumbling falling dry leaves around trees following player focus
 * - Sunlit golden morning pollen / dust motes drifting softly in the breeze
 * - Dynamic breeze modulation factor driving foliage sway intensity naturally
 * - Reusable interaction-triggered water splash droplet burst
 */
export class WorldEnvironmentFX {
  readonly group = new THREE.Group();
  private mapId: GokulMapId;
  private texLoader = new THREE.TextureLoader();

  private waterNormalTex: THREE.Texture | null = null;
  private waterMaterials: THREE.MeshStandardMaterial[] = [];

  private leafMesh: THREE.InstancedMesh | null = null;
  private leaves: LeafParticle[] = [];
  private dummy = new THREE.Object3D();

  private motePoints: THREE.Points | null = null;
  private moteBasePositions: Float32Array | null = null;
  private moteCount = 0;

  private splashMesh: THREE.InstancedMesh | null = null;
  private splashes: SplashParticle[] = [];
  private disposed = false;

  constructor(mapId: GokulMapId) {
    this.mapId = mapId;
    this.group.name = `EnvFX_${mapId}`;
    this.initFallingLeaves();
    this.initAmbientMotes();
    this.initSplashPool();
  }

  /** Apply animated normal-map ripples to river / pond water meshes. */
  public attachWaterMesh(mesh: THREE.Mesh): void {
    if (!this.waterNormalTex) {
      this.waterNormalTex = this.texLoader.load(`${EXPANSION_BASE_URL}/textures/water_normal.png`);
      this.waterNormalTex.wrapS = THREE.RepeatWrapping;
      this.waterNormalTex.wrapT = THREE.RepeatWrapping;
      this.waterNormalTex.repeat.set(this.mapId === 'forest' ? 10 : 3, this.mapId === 'forest' ? 10 : 3);
    }
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const raw of mats) {
      const m = raw as THREE.MeshStandardMaterial;
      if (!m || !m.isMeshStandardMaterial) continue;
      if (!this.waterMaterials.includes(m)) {
        m.normalMap = this.waterNormalTex;
        m.normalScale = new THREE.Vector2(0.32, 0.32);
        m.roughness = 0.2;
        m.metalness = 0.16;
        m.transparent = true;
        m.opacity = this.mapId === 'forest' ? 0.88 : 0.9;
        m.needsUpdate = true;
        this.waterMaterials.push(m);
      }
    }
  }

  private initFallingLeaves(): void {
    const count = this.mapId === 'forest' ? 56 : this.mapId === 'gokulam' ? 34 : 18;
    const geo = new THREE.PlaneGeometry(0.18, 0.11);
    const palette =
      this.mapId === 'forest'
        ? ['#6e8f3c', '#98a642', '#b8833e', '#5a7a32']
        : ['#b87c3a', '#c89b44', '#7b993f', '#a66d32'];
    const mat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      side: THREE.DoubleSide,
      roughness: 0.95,
      metalness: 0,
    });
    const inst = new THREE.InstancedMesh(geo, mat, count);
    inst.castShadow = false;
    inst.receiveShadow = false;

    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      this.leaves.push({
        x: (Math.random() - 0.5) * 44,
        y: 1.5 + Math.random() * 9,
        z: (Math.random() - 0.5) * 44,
        vy: 0.45 + Math.random() * 0.45,
        rotX: Math.random() * Math.PI,
        rotY: Math.random() * Math.PI,
        rotZ: Math.random() * Math.PI,
        spin: 0.8 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        scale: 0.75 + Math.random() * 0.55,
      });
      color.set(palette[i % palette.length]);
      inst.setColorAt(i, color);
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    this.leafMesh = inst;
    this.group.add(inst);
  }

  private initAmbientMotes(): void {
    const count = this.mapId === 'forest' ? 90 : this.mapId === 'gokulam' ? 64 : 36;
    this.moteCount = count;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = 0.8 + Math.random() * 5.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    this.moteBasePositions = new Float32Array(positions);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: this.mapId === 'forest' ? '#d9f2b8' : '#ffe59c',
      size: 0.14,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    this.motePoints = new THREE.Points(geo, mat);
    this.group.add(this.motePoints);
  }

  private initSplashPool(): void {
    const count = 24;
    const geo = new THREE.SphereGeometry(0.06, 6, 6);
    const mat = new THREE.MeshBasicMaterial({
      color: '#cfefff',
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    const inst = new THREE.InstancedMesh(geo, mat, count);
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < count; i++) {
      this.splashes.push({
        active: false,
        x: 0,
        y: -10,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.7,
      });
      this.dummy.position.set(0, -10, 0);
      this.dummy.scale.setScalar(0.001);
      this.dummy.updateMatrix();
      inst.setMatrixAt(i, this.dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    this.splashMesh = inst;
    this.group.add(inst);
  }

  /** Trigger a lightweight water splash burst at world coordinates (well/trough/plot watering). */
  public triggerWaterSplash(x: number, y: number, z: number): void {
    let spawned = 0;
    for (const p of this.splashes) {
      if (p.active) continue;
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 1.4;
      p.active = true;
      p.x = x;
      p.y = y + 0.6;
      p.z = z;
      p.vx = Math.cos(ang) * spd;
      p.vy = 2.0 + Math.random() * 1.8;
      p.vz = Math.sin(ang) * spd;
      p.life = 0;
      p.maxLife = 0.55 + Math.random() * 0.25;
      spawned += 1;
      if (spawned >= 12) break;
    }
  }

  /** Returns live gentle breeze multiplier (0.7–1.45) to modulate vegetation sway naturally. */
  public update(dt: number, elapsed: number, focusX: number, focusY: number, focusZ: number): number {
    if (this.disposed) return 1;

    const windStrength = 1.0 + Math.sin(elapsed * 0.27) * 0.28 + Math.sin(elapsed * 0.63) * 0.14;

    // 1. Scroll water normal map for gentle river & pond ripples
    if (this.waterNormalTex) {
      const flowSpeed = this.mapId === 'forest' ? 0.08 : 0.025;
      this.waterNormalTex.offset.x = (elapsed * flowSpeed) % 1;
      this.waterNormalTex.offset.y = (elapsed * flowSpeed * 0.55) % 1;
    }

    // 2. Update tumbling falling dry leaves centered around player area
    if (this.leafMesh) {
      for (let i = 0; i < this.leaves.length; i++) {
        const l = this.leaves[i];
        l.y -= l.vy * dt;
        l.x += Math.sin(elapsed * 1.1 + l.phase) * 0.55 * windStrength * dt + 0.22 * windStrength * dt;
        l.z += Math.cos(elapsed * 0.8 + l.phase) * 0.35 * dt;
        l.rotX += l.spin * dt;
        l.rotY += l.spin * 0.7 * dt;
        l.rotZ += l.spin * 0.5 * dt;

        if (l.y < 0.08 || Math.hypot(l.x, l.z) > 28) {
          l.x = (Math.random() - 0.5) * 38;
          l.z = (Math.random() - 0.5) * 38;
          l.y = 6.5 + Math.random() * 4.5;
        }

        this.dummy.position.set(focusX + l.x, focusY + l.y, focusZ + l.z);
        this.dummy.rotation.set(l.rotX, l.rotY, l.rotZ);
        this.dummy.scale.setScalar(l.scale);
        this.dummy.updateMatrix();
        this.leafMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.leafMesh.instanceMatrix.needsUpdate = true;
    }

    // 3. Soft drifting pollen / sunlit dust motes
    if (this.motePoints && this.moteBasePositions) {
      const attr = this.motePoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < this.moteCount; i++) {
        const bx = this.moteBasePositions[i * 3];
        const by = this.moteBasePositions[i * 3 + 1];
        const bz = this.moteBasePositions[i * 3 + 2];
        arr[i * 3] = focusX + bx + Math.sin(elapsed * 0.45 + i) * 0.9;
        arr[i * 3 + 1] = focusY + by + Math.sin(elapsed * 0.7 + i * 1.3) * 0.45;
        arr[i * 3 + 2] = focusZ + bz + Math.cos(elapsed * 0.4 + i * 0.9) * 0.9;
      }
      attr.needsUpdate = true;
    }

    // 4. Interaction-triggered water splash droplets
    if (this.splashMesh) {
      let dirty = false;
      for (let i = 0; i < this.splashes.length; i++) {
        const p = this.splashes[i];
        if (!p.active) continue;
        dirty = true;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          this.dummy.position.set(0, -10, 0);
          this.dummy.scale.setScalar(0.001);
        } else {
          p.vy -= 7.8 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          const fade = 1 - p.life / p.maxLife;
          this.dummy.position.set(p.x, p.y, p.z);
          this.dummy.scale.setScalar(Math.max(0.05, fade));
        }
        this.dummy.updateMatrix();
        this.splashMesh.setMatrixAt(i, this.dummy.matrix);
      }
      if (dirty) this.splashMesh.instanceMatrix.needsUpdate = true;
    }

    return windStrength;
  }

  public dispose(): void {
    this.disposed = true;
    this.waterNormalTex?.dispose();
    if (this.leafMesh) {
      this.leafMesh.geometry.dispose();
      (this.leafMesh.material as THREE.Material).dispose();
    }
    if (this.motePoints) {
      this.motePoints.geometry.dispose();
      (this.motePoints.material as THREE.Material).dispose();
    }
    if (this.splashMesh) {
      this.splashMesh.geometry.dispose();
      (this.splashMesh.material as THREE.Material).dispose();
    }
  }
}
