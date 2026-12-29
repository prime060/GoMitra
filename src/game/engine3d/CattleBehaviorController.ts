import type { Direction, GokulAnimal } from '../types/gokul';
import {
  AnimatedSpriteInstance,
  cameraRelativeFacing,
} from './spriteAnimator';

export type CattleBehaviorState =
  | 'idle'
  | 'walking'
  | 'grazing'
  | 'drinking'
  | 'resting'
  | 'ruminating'
  | 'looking_at_player'
  | 'returning_to_goshala';

const STATE_LABELS: Record<CattleBehaviorState, string> = {
  idle: 'Idle',
  walking: 'Walking',
  grazing: 'Grazing in Gochar Bhumi',
  drinking: 'Drinking Water',
  resting: 'Resting',
  ruminating: 'Ruminating',
  looking_at_player: 'Attentive to you',
  returning_to_goshala: 'Returning to Goshala',
};

export interface CattleBehaviorOptions {
  animal: GokulAnimal;
  sprite: AnimatedSpriteInstance;
  startX: number;
  startZ: number;
  goshalaPos: { x: number; z: number };
  waterTroughPos: { x: number; z: number };
  pastureCenter: { x: number; z: number };
  pastureRadius: number;
  canWalkTo: (x: number, z: number) => boolean;
  sampleY: (x: number, z: number) => number;
}

/**
 * Autonomous welfare-aware cattle behaviour controller for Gokulam.
 * Drives animated 6-frame sprites (idle w/ tail swish, walk, graze, drink, rest)
 * around pastures, water trough, and Goshala shelter while staying responsive to the player.
 */
export class CattleBehaviorAgent {
  readonly animalId: string;
  readonly sprite: AnimatedSpriteInstance;
  x: number;
  y = 0;
  z: number;

  private animal: GokulAnimal;
  private state: CattleBehaviorState = 'idle';
  private stateTimer = 3;
  private targetX: number;
  private targetZ: number;
  private moveDirX = 0;
  private moveDirZ = 1;
  private goshalaPos: { x: number; z: number };
  private waterTroughPos: { x: number; z: number };
  private pastureCenter: { x: number; z: number };
  private pastureRadius: number;
  private canWalkTo: (x: number, z: number) => boolean;
  private sampleY: (x: number, z: number) => number;
  private seed: number;

  constructor(opts: CattleBehaviorOptions) {
    this.animalId = opts.animal.id;
    this.animal = opts.animal;
    this.sprite = opts.sprite;
    this.x = opts.startX;
    this.z = opts.startZ;
    this.targetX = opts.startX;
    this.targetZ = opts.startZ;
    this.goshalaPos = opts.goshalaPos;
    this.waterTroughPos = opts.waterTroughPos;
    this.pastureCenter = opts.pastureCenter;
    this.pastureRadius = opts.pastureRadius;
    this.canWalkTo = opts.canWalkTo;
    this.sampleY = opts.sampleY;
    this.seed = opts.animal.sex === 'female' ? 1.7 : 4.3;
    this.y = this.sampleY(this.x, this.z);
    this.sprite.group.position.set(this.x, this.y, this.z);
    this.chooseNextState(420);
  }

  public updateAnimalData(next: GokulAnimal): void {
    this.animal = next;
  }

  public getLabel(): string {
    return STATE_LABELS[this.state];
  }

  public getState(): CattleBehaviorState {
    return this.state;
  }

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  private chooseNextState(gameTimeMinutes: number): void {
    const hour = (gameTimeMinutes % 1440) / 60;
    const isEvening = hour >= 18.5 || hour < 5.5;
    const needsWater = this.animal.hydration < 62;
    const needsRest = this.animal.energy < 48 || isEvening;

    const distToGoshala = Math.hypot(this.x - this.goshalaPos.x, this.z - this.goshalaPos.z);
    const distToTrough = Math.hypot(this.x - this.waterTroughPos.x, this.z - this.waterTroughPos.z);

    if (needsRest && distToGoshala > 5.0) {
      this.enter('returning_to_goshala', 18, this.goshalaPos.x + (this.rand() - 0.5) * 3.5, this.goshalaPos.z + (this.rand() - 0.5) * 2.5);
      return;
    }

    if (needsRest) {
      const next: CattleBehaviorState = this.rand() < 0.55 ? 'resting' : 'ruminating';
      this.enter(next, 9 + this.rand() * 8, this.x, this.z);
      return;
    }

    if (needsWater && distToTrough > 2.8) {
      this.enter('walking', 14, this.waterTroughPos.x + (this.rand() - 0.5) * 1.4, this.waterTroughPos.z + 1.4);
      return;
    }

    if (needsWater && distToTrough <= 3.2) {
      this.enter('drinking', 6 + this.rand() * 4, this.x, this.z);
      return;
    }

    const roll = this.rand();
    if (roll < 0.36) {
      // Stroll to a new spot inside Gochar Bhumi pasture
      const ang = this.rand() * Math.PI * 2;
      const dist = 2.0 + this.rand() * this.pastureRadius;
      const tx = this.pastureCenter.x + Math.cos(ang) * dist;
      const tz = this.pastureCenter.z + Math.sin(ang) * dist;
      this.enter('walking', 10 + this.rand() * 6, tx, tz);
    } else if (roll < 0.68) {
      this.enter('grazing', 7 + this.rand() * 7, this.x, this.z);
    } else if (roll < 0.84) {
      this.enter('ruminating', 6 + this.rand() * 5, this.x, this.z);
    } else if (roll < 0.94) {
      this.enter('idle', 4 + this.rand() * 4, this.x, this.z);
    } else {
      this.enter('resting', 7 + this.rand() * 6, this.x, this.z);
    }
  }

  private enter(next: CattleBehaviorState, duration: number, tx: number, tz: number): void {
    this.state = next;
    this.stateTimer = duration;
    this.targetX = tx;
    this.targetZ = tz;

    const animMap: Record<CattleBehaviorState, string> = {
      idle: 'idle',
      walking: 'walk',
      grazing: 'graze',
      drinking: 'drink',
      resting: 'rest',
      ruminating: 'rest',
      looking_at_player: 'idle',
      returning_to_goshala: 'walk',
    };
    void this.sprite.play(animMap[next]);
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    cameraYaw: number,
    gameTimeMinutes: number,
    others: CattleBehaviorAgent[]
  ): void {
    const distToPlayer = Math.hypot(playerX - this.x, playerZ - this.z);

    // Pause politely and face the player when they approach closely
    if (distToPlayer < 4.2) {
      if (this.state !== 'looking_at_player') {
        this.state = 'looking_at_player';
        this.stateTimer = 1.5;
        void this.sprite.play('idle');
      }
      this.moveDirX = playerX - this.x;
      this.moveDirZ = playerZ - this.z;
    } else {
      if (this.state === 'looking_at_player') {
        this.chooseNextState(gameTimeMinutes);
      }

      this.stateTimer -= dt;

      if (this.state === 'walking' || this.state === 'returning_to_goshala') {
        const dx = this.targetX - this.x;
        const dz = this.targetZ - this.z;
        const d = Math.hypot(dx, dz);

        if (d < 0.7 || this.stateTimer <= 0) {
          this.chooseNextState(gameTimeMinutes);
        } else {
          let vx = dx / d;
          let vz = dz / d;

          // Gentle personal-space avoidance between cattle
          for (const other of others) {
            if (other === this) continue;
            const ox = this.x - other.x;
            const oz = this.z - other.z;
            const od = Math.hypot(ox, oz);
            if (od > 0.01 && od < 2.5) {
              vx += (ox / od) * 0.65;
              vz += (oz / od) * 0.65;
            }
          }
          const len = Math.hypot(vx, vz) || 1;
          vx /= len;
          vz /= len;

          const speed = this.state === 'returning_to_goshala' ? 1.45 : 1.05;
          const nx = this.x + vx * speed * dt;
          const nz = this.z + vz * speed * dt;

          if (this.canWalkTo(nx, this.z)) {
            this.x = nx;
          } else {
            this.stateTimer -= dt * 3;
          }
          if (this.canWalkTo(this.x, nz)) {
            this.z = nz;
          } else {
            this.stateTimer -= dt * 3;
          }
          this.moveDirX = vx;
          this.moveDirZ = vz;
        }
      } else if (this.stateTimer <= 0) {
        this.chooseNextState(gameTimeMinutes);
      }
    }

    this.y = this.sampleY(this.x, this.z);
    this.sprite.group.position.set(this.x, this.y, this.z);

    const facing: Direction = cameraRelativeFacing(this.moveDirX, this.moveDirZ, cameraYaw);
    this.sprite.setDirection(facing);
    this.sprite.faceCameraYaw(cameraYaw);
    this.sprite.update(dt);
  }

  public dispose(): void {
    this.sprite.dispose();
  }
}
