import * as THREE from 'three';

export interface Hd2dCameraOptions {
  defaultYaw?: number;
  defaultPitch?: number;
  defaultDistance?: number;
  defaultViewHeight?: number;
  minPitchDeg?: number;
  maxPitchDeg?: number;
  minZoomFactor?: number;
  maxZoomFactor?: number;
  /** Minimum world-space height above ground for the camera */
  minCameraY?: number;
  followSmoothing?: number;
  orbitSmoothing?: number;
  zoomSmoothing?: number;
  onCameraChange?: (state: Hd2dCameraSnapshot) => void;
}

export interface Hd2dCameraSnapshot {
  yawDeg: number;
  pitchDeg: number;
  zoomFactor: number;
  viewHeight: number;
  isDefault: boolean;
}

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Reusable player-centred interactive HD-2D orthographic camera controller.
 * - Full 360° horizontal orbit (mouse drag, trackpad swipe, single-finger touch)
 * - Clamped elevated pitch (default 24°–62°) so the camera never enters the ground
 * - Strict ±20% orthographic viewHeight zoom (0.8×–1.2×) via wheel & pinch
 * - Smooth exponential damping for follow, orbit, and zoom
 * - Attached strictly to the WebGL canvas element so UI controls remain isolated
 */
export class Hd2dCameraController {
  readonly camera: THREE.OrthographicCamera;
  private domElement: HTMLElement;

  private readonly defaultYaw: number;
  private readonly defaultPitch: number;
  private readonly distance: number;
  private readonly minPitch: number;
  private readonly maxPitch: number;
  private readonly minZoom: number;
  private readonly maxZoom: number;
  private readonly minCameraY: number;
  private readonly followSmoothing: number;
  private readonly orbitSmoothing: number;
  private readonly zoomSmoothing: number;
  private readonly onCameraChange?: (state: Hd2dCameraSnapshot) => void;

  private baseViewHeight: number;
  private targetYaw: number;
  private currentYaw: number;
  private targetPitch: number;
  private currentPitch: number;
  private targetZoom = 1.0;
  private currentZoom = 1.0;
  private targetFocus = new THREE.Vector3();
  private currentFocus = new THREE.Vector3();
  private aspect = 16 / 9;

  private paused = false;
  private disposed = false;
  private activePointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist: number | null = null;
  private isDragging = false;
  private lastChangeNotify = 0;

  constructor(
    domElement: HTMLElement,
    initialFocus: THREE.Vector3,
    options: Hd2dCameraOptions = {}
  ) {
    this.domElement = domElement;

    // Derived from original Gokul angle [14.5, 20.0, 23.2]
    this.defaultYaw = options.defaultYaw ?? Math.atan2(14.5, 23.2);
    this.defaultPitch = options.defaultPitch ?? Math.atan2(20.0, Math.hypot(14.5, 23.2));
    this.distance = options.defaultDistance ?? Math.hypot(14.5, 20.0, 23.2);
    this.minPitch = (options.minPitchDeg ?? 24) * DEG2RAD;
    this.maxPitch = (options.maxPitchDeg ?? 62) * DEG2RAD;
    this.minZoom = options.minZoomFactor ?? 0.8;
    this.maxZoom = options.maxZoomFactor ?? 1.2;
    this.minCameraY = options.minCameraY ?? 2.4;
    this.followSmoothing = options.followSmoothing ?? 7.0;
    this.orbitSmoothing = options.orbitSmoothing ?? 10.5;
    this.zoomSmoothing = options.zoomSmoothing ?? 10.0;
    this.onCameraChange = options.onCameraChange;

    this.targetYaw = this.defaultYaw;
    this.currentYaw = this.defaultYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.defaultPitch, this.minPitch, this.maxPitch);
    this.currentPitch = this.targetPitch;
    this.targetFocus.copy(initialFocus);
    this.currentFocus.copy(initialFocus);

    const w = domElement.clientWidth || window.innerWidth;
    const h = Math.max(1, domElement.clientHeight || window.innerHeight);
    this.aspect = w / h;
    this.baseViewHeight = options.defaultViewHeight ?? (this.aspect < 0.9 ? 17.5 : 14.2);

    this.camera = new THREE.OrthographicCamera(
      (-this.baseViewHeight * this.aspect) / 2,
      (this.baseViewHeight * this.aspect) / 2,
      this.baseViewHeight / 2,
      -this.baseViewHeight / 2,
      0.1,
      200
    );

    this.applyTransform();
    this.attachEvents();
  }

  private attachEvents(): void {
    this.domElement.style.touchAction = 'none';
    this.domElement.style.cursor = 'grab';
    this.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.domElement.addEventListener('pointercancel', this.handlePointerUp);
    this.domElement.addEventListener('wheel', this.handleWheel, { passive: false });
    this.domElement.addEventListener('contextmenu', this.handleContextMenu);
  }

  private handleContextMenu = (e: Event): void => {
    e.preventDefault();
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.paused || this.disposed) return;
    // Only orbit on primary/middle/right mouse or touch on the canvas itself
    if (e.target !== this.domElement) return;
    this.domElement.setPointerCapture?.(e.pointerId);
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.activePointers.size === 1) {
      this.isDragging = true;
      this.lastPinchDist = null;
      this.domElement.style.cursor = 'grabbing';
    } else if (this.activePointers.size === 2) {
      this.lastPinchDist = this.measurePinchDistance();
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.paused || this.disposed) return;
    const prev = this.activePointers.get(e.pointerId);
    if (!prev) return;

    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.activePointers.size === 2) {
      const dist = this.measurePinchDistance();
      if (this.lastPinchDist !== null && dist > 8) {
        const ratio = this.lastPinchDist / dist;
        this.targetZoom = THREE.MathUtils.clamp(
          this.targetZoom * ratio,
          this.minZoom,
          this.maxZoom
        );
      }
      this.lastPinchDist = dist;
    } else if (this.activePointers.size === 1 && this.isDragging) {
      this.targetYaw -= dx * 0.0068;
      this.targetPitch = THREE.MathUtils.clamp(
        this.targetPitch + dy * 0.0052,
        this.minPitch,
        this.maxPitch
      );
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    this.activePointers.delete(e.pointerId);
    this.domElement.releasePointerCapture?.(e.pointerId);
    if (this.activePointers.size < 2) {
      this.lastPinchDist = null;
    }
    if (this.activePointers.size === 0) {
      this.isDragging = false;
      this.domElement.style.cursor = 'grab';
    }
  };

  private handleWheel = (e: WheelEvent): void => {
    if (this.paused || this.disposed) return;
    e.preventDefault();

    // Trackpad pinch gestures fire wheel events with ctrlKey=true
    if (e.ctrlKey) {
      this.targetZoom = THREE.MathUtils.clamp(
        this.targetZoom + e.deltaY * 0.0045,
        this.minZoom,
        this.maxZoom
      );
      return;
    }

    // Two-finger horizontal trackpad swipe smoothly orbits horizontally
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4 && Math.abs(e.deltaX) > 2) {
      this.targetYaw += e.deltaX * 0.0032;
      return;
    }

    // Normal mouse wheel / vertical two-finger scroll zooms orthographic frustum (±20%)
    this.targetZoom = THREE.MathUtils.clamp(
      this.targetZoom + e.deltaY * 0.0009,
      this.minZoom,
      this.maxZoom
    );
  };

  private measurePinchDistance(): number {
    const pts: { x: number; y: number }[] = [];
    this.activePointers.forEach(p => pts.push(p));
    if (pts.length < 2) return 0;
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  }

  public setFocusImmediate(focus: THREE.Vector3): void {
    this.targetFocus.copy(focus);
    this.currentFocus.copy(focus);
    this.applyTransform();
  }

  public resize(width: number, height: number, defaultViewHeight?: number): void {
    this.aspect = width / Math.max(1, height);
    if (typeof defaultViewHeight === 'number') {
      this.baseViewHeight = defaultViewHeight;
    } else {
      this.baseViewHeight = this.aspect < 0.9 ? 17.5 : 14.2;
    }
    this.applyProjection();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.activePointers.clear();
      this.lastPinchDist = null;
      this.isDragging = false;
      this.domElement.style.cursor = 'default';
    } else {
      this.domElement.style.cursor = 'grab';
    }
  }

  public reset(): void {
    // Wrap target yaw to nearest equivalent angle so reset always takes shortest arc
    const diff = Math.atan2(
      Math.sin(this.defaultYaw - this.currentYaw),
      Math.cos(this.defaultYaw - this.currentYaw)
    );
    this.targetYaw = this.currentYaw + diff;
    this.targetPitch = this.defaultPitch;
    this.targetZoom = 1.0;
  }

  public setZoomFactor(factor: number): void {
    this.targetZoom = THREE.MathUtils.clamp(factor, this.minZoom, this.maxZoom);
  }

  public orbitBy(deltaYawRad: number, deltaPitchRad = 0): void {
    this.targetYaw += deltaYawRad;
    this.targetPitch = THREE.MathUtils.clamp(
      this.targetPitch + deltaPitchRad,
      this.minPitch,
      this.maxPitch
    );
  }

  public getSnapshot(): Hd2dCameraSnapshot {
    const rawDeg = ((this.currentYaw * RAD2DEG) % 360 + 360) % 360;
    const defDeg = ((this.defaultYaw * RAD2DEG) % 360 + 360) % 360;
    const yawDiff = Math.abs(((rawDeg - defDeg + 540) % 360) - 180);
    const pitchDiff = Math.abs(this.currentPitch - this.defaultPitch) * RAD2DEG;
    const zoomDiff = Math.abs(this.currentZoom - 1.0);
    return {
      yawDeg: Math.round(rawDeg),
      pitchDeg: Math.round(this.currentPitch * RAD2DEG),
      zoomFactor: Number(this.currentZoom.toFixed(3)),
      viewHeight: Number((this.baseViewHeight * this.currentZoom).toFixed(2)),
      isDefault: yawDiff < 1.5 && pitchDiff < 1.5 && zoomDiff < 0.015,
    };
  }

  public update(focus: THREE.Vector3, dt: number, elapsedSec: number): void {
    this.targetFocus.copy(focus);

    const followAlpha = 1 - Math.exp(-this.followSmoothing * dt);
    const orbitAlpha = 1 - Math.exp(-this.orbitSmoothing * dt);
    const zoomAlpha = 1 - Math.exp(-this.zoomSmoothing * dt);

    this.currentFocus.lerp(this.targetFocus, followAlpha);
    this.currentYaw += (this.targetYaw - this.currentYaw) * orbitAlpha;
    this.currentPitch += (this.targetPitch - this.currentPitch) * orbitAlpha;
    this.currentZoom += (this.targetZoom - this.currentZoom) * zoomAlpha;
    this.currentZoom = THREE.MathUtils.clamp(this.currentZoom, this.minZoom, this.maxZoom);

    this.applyProjection();
    this.applyTransform();

    if (this.onCameraChange && elapsedSec - this.lastChangeNotify > 0.12) {
      this.lastChangeNotify = elapsedSec;
      this.onCameraChange(this.getSnapshot());
    }
  }

  /** Horizontal XZ ground basis aligned with current camera orientation */
  public getGroundBasis(): { forward: THREE.Vector3; right: THREE.Vector3 } {
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 1e-6) {
      forward.set(-Math.sin(this.currentYaw), 0, -Math.cos(this.currentYaw));
    }
    forward.normalize();
    const right = new THREE.Vector3()
      .crossVectors(forward, new THREE.Vector3(0, 1, 0))
      .normalize();
    return { forward, right };
  }

  /** Camera yaw angle around Y axis for upright HD-2D billboard sprites */
  public getBillboardYaw(): number {
    return Math.atan2(
      this.camera.position.x - this.currentFocus.x,
      this.camera.position.z - this.currentFocus.z
    );
  }

  private applyProjection(): void {
    const vh = this.baseViewHeight * this.currentZoom;
    this.camera.left = (-vh * this.aspect) / 2;
    this.camera.right = (vh * this.aspect) / 2;
    this.camera.top = vh / 2;
    this.camera.bottom = -vh / 2;
    this.camera.updateProjectionMatrix();
  }

  private applyTransform(): void {
    const horiz = Math.cos(this.currentPitch) * this.distance;
    const rawY = this.currentFocus.y + Math.sin(this.currentPitch) * this.distance;
    const safeY = Math.max(this.minCameraY, rawY);

    const cx = this.currentFocus.x + Math.sin(this.currentYaw) * horiz;
    const cz = this.currentFocus.z + Math.cos(this.currentYaw) * horiz;

    this.camera.position.set(cx, safeY, cz);
    this.camera.lookAt(this.currentFocus);
  }

  public dispose(): void {
    this.disposed = true;
    this.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.domElement.removeEventListener('pointercancel', this.handlePointerUp);
    this.domElement.removeEventListener('wheel', this.handleWheel);
    this.domElement.removeEventListener('contextmenu', this.handleContextMenu);
  }
}
