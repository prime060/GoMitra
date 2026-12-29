import type { Direction } from '../types/gokul';
import {
  AnimatedSpriteInstance,
  createAnimatedSprite,
} from './spriteAnimator';

export type PlayerActionState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'stairs'
  | 'well'
  | 'plant'
  | 'pet'
  | 'feed'
  | 'water'
  | 'darshan'
  | 'sweep'
  | 'milk'
  | 'pickup'
  | 'carry'
  | 'harvest'
  | 'craft'
  | 'talk';

export const PLAYER_ACTION_LABELS: Partial<Record<PlayerActionState, string>> = {
  well: 'Drawing Water from Well',
  plant: 'Sowing Seeds',
  pet: 'Petting & Grooming',
  feed: 'Feeding Cattle',
  water: 'Providing Clean Water',
  darshan: 'Anjali Mudra • Darshan',
  sweep: 'Sweeping & Cleaning',
  milk: 'Collecting Milk',
  pickup: 'Gathering Resources',
  harvest: 'Harvesting Crop',
  craft: 'Crafting at Shilpashala',
  talk: 'Speaking',
};

const LOOPED_ACTION_DURATION_SEC = 1.25;

/**
 * Central state-machine controller for all 17 articulated HD-2D player actions
 * from `sprites/animated/animation_manifest.json`.
 * Exposes `onEvent` hooks for footstep/rope/bell/splash audio cues (Milestones 8–9).
 */
export class PlayerAnimationController {
  readonly sprite: AnimatedSpriteInstance;
  private state: PlayerActionState = 'idle';
  private direction: Direction = 'south';
  private actionLockTimer = 0;
  private onStateChange?: (state: PlayerActionState) => void;

  private constructor(
    sprite: AnimatedSpriteInstance,
    onStateChange?: (state: PlayerActionState) => void
  ) {
    this.sprite = sprite;
    this.onStateChange = onStateChange;
  }

  public static async create(opts: {
    initialDirection?: Direction;
    onEvent?: (cue: string, action: string, frame: number) => void;
    onStateChange?: (state: PlayerActionState) => void;
  } = {}): Promise<PlayerAnimationController> {
    let instance: PlayerAnimationController | null = null;
    const sprite = await createAnimatedSprite('player', {
      worldHeight: 2.48,
      shadowRadius: [0.46, 0.28],
      initialAction: 'idle',
      initialDirection: opts.initialDirection ?? 'south',
      onEvent: opts.onEvent,
      onFinished: () => {
        if (instance) {
          instance.finishAction();
        }
      },
    });
    instance = new PlayerAnimationController(sprite, opts.onStateChange);
    instance.direction = opts.initialDirection ?? 'south';
    return instance;
  }

  private finishAction(): void {
    this.actionLockTimer = 0;
    this.setState('idle');
  }

  private setState(next: PlayerActionState, restart = false): void {
    if (this.state === next && !restart) return;
    this.state = next;
    void this.sprite.play(next, { restart });
    this.onStateChange?.(next);
  }

  public getState(): PlayerActionState {
    return this.state;
  }

  public getDirection(): Direction {
    return this.direction;
  }

  public isBusyWithAction(): boolean {
    return this.actionLockTimer > 0;
  }

  public setDirection(dir: Direction): void {
    this.direction = dir;
    this.sprite.setDirection(dir);
  }

  /** Play a contextual gameplay action (well, plant, pet, feed, water, darshan, sweep, milk, pickup, harvest, craft, talk). */
  public triggerAction(action: PlayerActionState, faceDir?: Direction): void {
    if (faceDir) this.setDirection(faceDir);
    const isOneShot =
      action === 'well' ||
      action === 'plant' ||
      action === 'feed' ||
      action === 'water' ||
      action === 'darshan' ||
      action === 'pickup' ||
      action === 'harvest';
    this.actionLockTimer = isOneShot ? 1.4 : LOOPED_ACTION_DURATION_SEC;
    this.setState(action, true);
  }

  /** Drive locomotion states (`idle`, `walk`, `run`, `stairs`) from movement & slope speed. */
  public updateLocomotion(
    dt: number,
    moving: boolean,
    running: boolean,
    slopeSpeed: number,
    facing: Direction,
    cameraYaw: number
  ): void {
    if (this.actionLockTimer > 0) {
      this.actionLockTimer -= dt;
      if (this.actionLockTimer <= 0) {
        this.finishAction();
      }
      this.sprite.faceCameraYaw(cameraYaw);
      this.sprite.update(dt);
      return;
    }

    this.setDirection(facing);

    if (!moving) {
      this.setState('idle');
    } else if (Math.abs(slopeSpeed) > 0.55) {
      this.setState('stairs');
    } else if (running) {
      this.setState('run');
    } else {
      this.setState('walk');
    }

    this.sprite.faceCameraYaw(cameraYaw);
    this.sprite.update(dt);
  }

  public dispose(): void {
    this.sprite.dispose();
  }
}
