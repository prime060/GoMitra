import { AnimatedSpriteInstance, cameraRelativeFacing } from './spriteAnimator';

/**
 * Autonomous shy Indian forest deer agent using the 6-frame `deer_walk` sprite sheet.
 * Strolls peacefully between clearing waypoints, pauses to observe, and gently moves
 * away when a human approaches within 6.5m — no combat, hunting, or fantasy mechanics.
 */
export class ForestDeerAgent {
  readonly sprite: AnimatedSpriteInstance;
  x: number;
  y = 0;
  z: number;

  private homeX: number;
  private homeZ: number;
  private targetX: number;
  private targetZ: number;
  private moveX = 1;
  private moveZ = 0;
  private pauseTimer = 0;
  private seed: number;
  private sampleY: (x: number, z: number) => number;
  private canWalkTo: (x: number, z: number) => boolean;

  constructor(opts: {
    sprite: AnimatedSpriteInstance;
    startX: number;
    startZ: number;
    seed: number;
    sampleY: (x: number, z: number) => number;
    canWalkTo: (x: number, z: number) => boolean;
  }) {
    this.sprite = opts.sprite;
    this.x = opts.startX;
    this.z = opts.startZ;
    this.homeX = opts.startX;
    this.homeZ = opts.startZ;
    this.targetX = opts.startX + 4;
    this.targetZ = opts.startZ + 2;
    this.seed = opts.seed;
    this.sampleY = opts.sampleY;
    this.canWalkTo = opts.canWalkTo;
    this.y = this.sampleY(this.x, this.z);
    this.sprite.group.position.set(this.x, this.y, this.z);
  }

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  public update(dt: number, playerX: number, playerZ: number, cameraYaw: number): void {
    const dxP = this.x - playerX;
    const dzP = this.z - playerZ;
    const distP = Math.hypot(dxP, dzP);

    let speed = 1.65;
    if (distP < 6.8 && distP > 0.01) {
      // Gently trot away from humans to preserve peaceful wildlife realism
      this.pauseTimer = 0;
      const fx = dxP / distP;
      const fz = dzP / distP;
      this.targetX = this.x + fx * 10;
      this.targetZ = this.z + fz * 10;
      speed = 3.2;
    } else if (this.pauseTimer > 0) {
      this.pauseTimer -= dt;
      this.sprite.faceCameraYaw(cameraYaw);
      return;
    }

    const dx = this.targetX - this.x;
    const dz = this.targetZ - this.z;
    const d = Math.hypot(dx, dz);

    if (d < 1.1) {
      this.pauseTimer = 2.0 + this.rand() * 3.5;
      const ang = this.rand() * Math.PI * 2;
      const r = 4 + this.rand() * 12;
      this.targetX = this.homeX + Math.cos(ang) * r;
      this.targetZ = this.homeZ + Math.sin(ang) * r;
    } else {
      const vx = dx / d;
      const vz = dz / d;
      const nx = this.x + vx * speed * dt;
      const nz = this.z + vz * speed * dt;
      if (this.canWalkTo(nx, this.z)) this.x = nx;
      if (this.canWalkTo(this.x, nz)) this.z = nz;
      this.moveX = vx;
      this.moveZ = vz;
    }

    this.y = this.sampleY(this.x, this.z);
    this.sprite.group.position.set(this.x, this.y, this.z);
    this.sprite.setDirection(cameraRelativeFacing(this.moveX, this.moveZ, cameraYaw));
    this.sprite.faceCameraYaw(cameraYaw);
    this.sprite.update(dt);
  }

  public dispose(): void {
    this.sprite.dispose();
  }
}
