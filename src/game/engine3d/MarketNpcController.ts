import * as THREE from 'three';
import type { MapLayoutInstance } from './WorldManager';
import {
  AnimatedSpriteInstance,
  cameraRelativeFacing,
  createAnimatedSprite,
} from './spriteAnimator';

export interface ActiveSpeechBubble {
  id: string;
  speaker: string;
  text: string;
  x: number; // viewport px
  y: number; // viewport px
}

interface MarketNpcAgent {
  id: string;
  speaker: string;
  isVendor: boolean;
  sprite: AnimatedSpriteInstance;
  x: number;
  y: number;
  z: number;
  homeX: number;
  homeZ: number;
  targetX: number;
  targetZ: number;
  moveX: number;
  moveZ: number;
  state: 'idle' | 'walk' | 'talk';
  stateTimer: number;
  dialogueCooldown: number;
  lines: string[];
  seed: number;
}

const VENDOR_LINES: Record<string, string[]> = {
  dairy: ['Pure indigenous cow milk & fresh curd!', 'Traditional A2 bilona ghee available.'],
  grain: ['Freshly harvested native grains & millet.', 'Quality pulse flour for Jeevamrita!'],
  herb: ['Neem, Tulasi & dry traditional herbs.', 'Ask our Grantha before any herbal use!'],
  mineral: ['Area-specific cattle mineral mixtures.', 'Balanced salt & feed-grade supplements.'],
  tools: ['Traditional wooden ploughs available.', 'Handcrafted sickles, hoes & milk pails.'],
  pottery: ['Breathable clay pots & curd vessels.', 'Keep drinking water cool naturally.'],
  seed: ['Indigenous Napier, Jowar & Lucerne seeds!', 'Healthy seeds build living soil.'],
  vegetable: ['Fresh vegetables from our farm!', 'Chemical-free palak, bhindi & brinjal.'],
  jaggery: ['Natural palm & cane jaggery for Jeevamrita.', 'Unrefined wholesome farm sweetness.'],
  craft: ['Sun-dried Gomaya cakes & eco diyas.', 'Support zero-waste Gaushala livelihoods.'],
};

const SHOPPER_LINES = [
  'Namaste! Busy market day today.',
  'Would you like to purchase fodder?',
  'Looking for good Napier grass seeds.',
  'Our Gokul cattle love fresh Lucerne!',
  'Traditional markets connect farm to home.',
];

function roleKeyFromAsset(asset: string): 'vendor' | 'farmer' | 'sevak' | 'customer' {
  if (asset.includes('farmer')) return 'farmer';
  if (asset.includes('sevak')) return 'sevak';
  if (asset.includes('customer')) return 'customer';
  return 'vendor';
}

/**
 * Manages animated Gram Haat vendors & strolling shoppers using the 12 animated NPC
 * sheets (`idle`, `walk`, `talk`) plus cooldown-gated proximity dialogue bubbles.
 */
export class MarketNpcController {
  private agents: MarketNpcAgent[] = [];
  private activeBubble: {
    agent: MarketNpcAgent;
    text: string;
    remainingSec: number;
  } | null = null;
  private globalCooldown = 4.5;
  private sampleY: (x: number, z: number) => number;
  private canWalkTo: (x: number, z: number) => boolean;
  private worldRoot: THREE.Object3D;
  private projVec = new THREE.Vector3();

  constructor(opts: {
    worldRoot: THREE.Object3D;
    sampleY: (x: number, z: number) => number;
    canWalkTo: (x: number, z: number) => boolean;
  }) {
    this.worldRoot = opts.worldRoot;
    this.sampleY = opts.sampleY;
    this.canWalkTo = opts.canWalkTo;
  }

  public async spawnFromLayout(instances: MapLayoutInstance[]): Promise<void> {
    this.dispose();
    const npcInstances = instances.filter(i => i.role === 'vendor' || i.role === 'shopper');

    for (let i = 0; i < npcInstances.length; i++) {
      const inst = npcInstances[i];
      const isVendor = inst.role === 'vendor';
      const roleKey = roleKeyFromAsset(inst.asset);
      const stallKey = inst.name.replace(/^Vendor_/, '').toLowerCase();
      const speaker = isVendor
        ? `${stallKey.charAt(0).toUpperCase() + stallKey.slice(1)} Vendor`
        : roleKey === 'farmer'
          ? 'Village Farmer'
          : roleKey === 'sevak'
            ? 'Goshala Sevak'
            : 'Market Visitor';
      const lines = isVendor
        ? VENDOR_LINES[stallKey] || ['Welcome to our Gram Haat stall!']
        : SHOPPER_LINES;

      try {
        const sprite = await createAnimatedSprite(roleKey, {
          worldHeight: 2.38,
          shadowRadius: [0.46, 0.28],
          initialAction: isVendor ? 'idle' : 'walk',
          initialDirection: isVendor && inst.position[2] < 0 ? 'south' : 'north',
        });
        const y = this.sampleY(inst.position[0], inst.position[2]);
        sprite.group.position.set(inst.position[0], y, inst.position[2]);
        this.worldRoot.add(sprite.group);

        this.agents.push({
          id: inst.name || `npc_${i}`,
          speaker,
          isVendor,
          sprite,
          x: inst.position[0],
          y,
          z: inst.position[2],
          homeX: inst.position[0],
          homeZ: inst.position[2],
          targetX: inst.position[0] + (isVendor ? 0 : (i % 2 === 0 ? 5 : -5)),
          targetZ: inst.position[2] + (isVendor ? 0 : 1.5),
          moveX: 0,
          moveZ: inst.position[2] < 0 ? 1 : -1,
          state: isVendor ? 'idle' : 'walk',
          stateTimer: 2 + (i % 5) * 1.3,
          dialogueCooldown: 6 + (i % 4) * 5,
          lines,
          seed: 71 + i * 29,
        });
      } catch {
        // Non-fatal skip
      }
    }
  }

  private rand(a: MarketNpcAgent): number {
    a.seed = (a.seed * 16807) % 2147483647;
    return (a.seed - 1) / 2147483646;
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    camera: THREE.Camera,
    cameraYaw: number,
    viewportW: number,
    viewportH: number
  ): ActiveSpeechBubble | null {
    this.globalCooldown = Math.max(0, this.globalCooldown - dt);

    for (const a of this.agents) {
      a.dialogueCooldown = Math.max(0, a.dialogueCooldown - dt);
      a.stateTimer -= dt;

      const distP = Math.hypot(playerX - a.x, playerZ - a.z);

      if (a.isVendor) {
        if (distP < 5.2) {
          a.moveX = playerX - a.x;
          a.moveZ = playerZ - a.z;
          if (a.state !== 'talk') {
            a.state = 'talk';
            void a.sprite.play('talk');
          }
        } else if (a.stateTimer <= 0) {
          const next = this.rand(a) < 0.35 ? 'talk' : 'idle';
          a.state = next;
          a.stateTimer = 4 + this.rand(a) * 5;
          void a.sprite.play(next);
        }
      } else {
        // Strolling market shoppers walk along market lanes and stop near stalls
        if (distP < 3.6) {
          a.moveX = playerX - a.x;
          a.moveZ = playerZ - a.z;
          if (a.state !== 'idle') {
            a.state = 'idle';
            void a.sprite.play('idle');
          }
        } else if (a.state === 'walk') {
          const dx = a.targetX - a.x;
          const dz = a.targetZ - a.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.8 || a.stateTimer <= 0) {
            a.state = this.rand(a) < 0.45 ? 'talk' : 'idle';
            a.stateTimer = 3.5 + this.rand(a) * 4.5;
            void a.sprite.play(a.state);
          } else {
            const vx = dx / d;
            const vz = dz / d;
            const nx = a.x + vx * 1.45 * dt;
            const nz = a.z + vz * 1.45 * dt;
            if (this.canWalkTo(nx, a.z)) a.x = nx;
            if (this.canWalkTo(a.x, nz)) a.z = nz;
            a.moveX = vx;
            a.moveZ = vz;
          }
        } else if (a.stateTimer <= 0) {
          a.state = 'walk';
          a.stateTimer = 7 + this.rand(a) * 6;
          a.targetX = Math.max(-24, Math.min(24, a.homeX + (this.rand(a) - 0.5) * 14));
          a.targetZ = Math.max(-7, Math.min(6, a.homeZ + (this.rand(a) - 0.5) * 7));
          void a.sprite.play('walk');
        }
      }

      a.y = this.sampleY(a.x, a.z);
      a.sprite.group.position.set(a.x, a.y, a.z);
      a.sprite.setDirection(cameraRelativeFacing(a.moveX, a.moveZ, cameraYaw));
      a.sprite.faceCameraYaw(cameraYaw);
      a.sprite.update(dt);

      // Trigger occasional floating dialogue bubble (strict proximity + cooldown)
      if (
        !this.activeBubble &&
        this.globalCooldown <= 0 &&
        a.dialogueCooldown <= 0 &&
        distP < 7.8
      ) {
        const line = a.lines[Math.floor(this.rand(a) * a.lines.length)];
        this.activeBubble = { agent: a, text: line, remainingSec: 3.8 };
        a.dialogueCooldown = 20 + this.rand(a) * 12;
        this.globalCooldown = 7.5;
      }
    }

    if (!this.activeBubble) return null;

    this.activeBubble.remainingSec -= dt;
    if (this.activeBubble.remainingSec <= 0) {
      this.activeBubble = null;
      return null;
    }

    const a = this.activeBubble.agent;
    this.projVec.set(a.x, a.y + 2.35, a.z);
    this.projVec.project(camera);
    const sx = (this.projVec.x * 0.5 + 0.5) * viewportW;
    const sy = (-this.projVec.y * 0.5 + 0.5) * viewportH;

    // Hide bubble if behind camera or out of bounds
    if (this.projVec.z > 1 || sx < 40 || sx > viewportW - 40 || sy < 50 || sy > viewportH - 40) {
      return null;
    }

    return {
      id: a.id,
      speaker: a.speaker,
      text: this.activeBubble.text,
      x: Math.round(sx),
      y: Math.round(sy),
    };
  }

  public dispose(): void {
    this.agents.forEach(a => a.sprite.dispose());
    this.agents = [];
    this.activeBubble = null;
  }
}
