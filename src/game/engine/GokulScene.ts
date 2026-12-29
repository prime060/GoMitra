import * as Phaser from 'phaser';
import {
  ActiveInteractionPrompt,
  Direction,
  GokulSaveStateV1,
  InteractionKind,
  StarterBullockBreedId,
  StarterCowBreedId,
} from '../types/gokul';
import { CROPS } from '../data/items-and-recipes';
import { getPlotProgress } from '../systems/simulation';

const ASSET_BASE = '/gokul-assets';
const DIRECTIONS: Direction[] = ['south', 'west', 'east', 'north'];
const BREEDS: Array<StarterCowBreedId | StarterBullockBreedId> = [
  'gir_cow',
  'sahiwal_cow',
  'kangayam_bullock',
  'hallikar_bullock',
];

interface FootprintSpec {
  key: string;
  footprint?: { width: number; height: number };
}

interface ManifestData {
  buildings?: FootprintSpec[];
  props?: FootprintSpec[];
}

interface InteractableNode {
  id: string;
  kind: InteractionKind;
  x: number;
  y: number;
  radius: number;
  label: string;
  sublabel?: string;
  plotId?: number;
  animalId?: string;
}

export interface GokulSceneCallbacks {
  getInitialSave: () => GokulSaveStateV1;
  onPromptChange: (prompt: ActiveInteractionPrompt | null) => void;
  onInteract: (prompt: ActiveInteractionPrompt) => void;
  onPlayerMoveSave: (x: number, y: number, direction: Direction) => void;
  onToggleInventory: () => void;
  onToggleMap: () => void;
  onTogglePause: () => void;
  onTimeTick?: (minutes: number) => void;
}

interface FarmPlotRect {
  plotId: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

function getCattleFrameIndex(
  breed: StarterCowBreedId | StarterBullockBreedId,
  direction: Direction
): number {
  const bIdx = Math.max(0, BREEDS.indexOf(breed));
  const dIdx = Math.max(0, DIRECTIONS.indexOf(direction));
  return bIdx * 4 + dIdx;
}

function getPropValue(
  properties: Array<{ name: string; value: unknown }> | undefined,
  name: string
): unknown {
  return properties?.find(p => p.name === name)?.value;
}

export class GokulScene extends Phaser.Scene {
  private callbacks: GokulSceneCallbacks;
  private saveSnapshot: GokulSaveStateV1;

  private player!: Phaser.Physics.Arcade.Sprite;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    I: Phaser.Input.Keyboard.Key;
    M: Phaser.Input.Keyboard.Key;
    ESC: Phaser.Input.Keyboard.Key;
  };
  private playerDirection: Direction = 'south';
  private paused = false;

  private colliders!: Phaser.Physics.Arcade.StaticGroup;
  private interactables: InteractableNode[] = [];
  private activePrompt: ActiveInteractionPrompt | null = null;
  private worldPromptText!: Phaser.GameObjects.Text;

  private animalSprites = new Map<
    string,
    { sprite: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Ellipse; tag: Phaser.GameObjects.Text }
  >();
  private farmPlotRects: FarmPlotRect[] = [];
  private cropLayerGroup!: Phaser.GameObjects.Group;
  private ambientOverlay!: Phaser.GameObjects.Rectangle;
  private motes: Array<{ circle: Phaser.GameObjects.Arc; vx: number; vy: number }> = [];

  private lastCropRefresh = 0;
  private lastPosSync = 0;
  private lastTimeTick = 0;
  private worldWidth = 2048;
  private worldHeight = 2048;

  constructor(callbacks: GokulSceneCallbacks) {
    super('GokulScene');
    this.callbacks = callbacks;
    this.saveSnapshot = callbacks.getInitialSave();
  }

  public updateSaveSnapshot(nextSave: GokulSaveStateV1) {
    this.saveSnapshot = nextSave;
    this.refreshAnimalLabelsAndBreeds();
    this.refreshFarmCrops();
    this.updateAmbientLighting();
  }

  public setPaused(flag: boolean) {
    this.paused = flag;
    if (flag && this.player?.body) {
      (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
      this.player.anims.stop();
    }
  }

  public getPlayerPosition(): { x: number; y: number; direction: Direction } {
    return {
      x: Math.round(this.player?.x ?? this.saveSnapshot.player.x),
      y: Math.round(this.player?.y ?? this.saveSnapshot.player.y),
      direction: this.playerDirection,
    };
  }

  preload() {
    this.load.spritesheet('gokul-player', `${ASSET_BASE}/sprites/player_48x64.png`, {
      frameWidth: 48,
      frameHeight: 64,
    });
    this.load.spritesheet('gokul-cattle', `${ASSET_BASE}/sprites/cattle_112x96.png`, {
      frameWidth: 112,
      frameHeight: 96,
    });

    for (const cat of ['buildings', 'props', 'crops', 'deities', 'items']) {
      this.load.atlas(
        `gokul-${cat}`,
        `${ASSET_BASE}/${cat}/${cat}_atlas.png`,
        `${ASSET_BASE}/${cat}/${cat}_atlas.json`
      );
    }

    this.load.image('gokul-terrain', `${ASSET_BASE}/tiles/gokul_terrain_32.png`);
    this.load.tilemapTiledJSON('gokul-map', `${ASSET_BASE}/maps/gokul_level1.json`);
    this.load.json('gokul-art-manifest', `${ASSET_BASE}/sprites/animation_manifest.json`);
  }

  create() {
    this.saveSnapshot = this.callbacks.getInitialSave();
    const manifest = (this.cache.json.get('gokul-art-manifest') || {}) as ManifestData;

    const buildingFootprints = new Map<string, { width: number; height: number }>();
    manifest.buildings?.forEach(b => {
      if (b.footprint) buildingFootprints.set(b.key, b.footprint);
    });
    const propFootprints = new Map<string, { width: number; height: number }>();
    manifest.props?.forEach(p => {
      if (p.footprint) propFootprints.set(p.key, p.footprint);
    });

    // Tilemap & Ground Layer
    const map = this.make.tilemap({ key: 'gokul-map' });
    this.worldWidth = map.widthInPixels;
    this.worldHeight = map.heightInPixels;

    const tileset = map.addTilesetImage('gokul_terrain', 'gokul-terrain');
    if (!tileset) {
      throw new Error('GOKUL terrain tileset missing.');
    }
    const ground = map.createLayer('Ground', tileset, 0, 0);
    if (!ground) {
      throw new Error('GOKUL Ground layer missing.');
    }
    ground.setCollisionByProperty({ collides: true });

    // Static ground-footprint colliders
    this.colliders = this.physics.add.staticGroup();
    this.cropLayerGroup = this.add.group();
    this.interactables = [];
    this.farmPlotRects = [];

    const addFootprintCollider = (x: number, bottomY: number, w: number, h: number) => {
      const zone = this.add.rectangle(x, bottomY - h / 2, w, h, 0x000000, 0);
      this.physics.add.existing(zone, true);
      this.colliders.add(zone);
    };

    const objectLayer = map.getObjectLayer('WorldObjects');
    const objects = objectLayer?.objects || [];
    let spawnX = this.saveSnapshot.player.x || 1008;
    let spawnY = this.saveSnapshot.player.y || 1120;

    for (const obj of objects) {
      const props = obj.properties as Array<{ name: string; value: unknown }> | undefined;
      const assetKey = getPropValue(props, 'assetKey');
      const ox = obj.x ?? 0;
      const oy = obj.y ?? 0;

      if (obj.type === 'spawn') {
        if (!this.saveSnapshot.player.x || !this.saveSnapshot.player.y) {
          spawnX = ox;
          spawnY = oy;
        }
        continue;
      }

      if (obj.type === 'farmPlot') {
        const plotId = Number(getPropValue(props, 'plotId')) || this.farmPlotRects.length + 1;
        const w = obj.width || 192;
        const h = obj.height || 192;
        this.farmPlotRects.push({ plotId, x: ox, y: oy, width: w, height: h });

        // Warm subtle earthen border framing the tilled farm plot
        const border = this.add.rectangle(ox + w / 2, oy + h / 2, w - 6, h - 6);
        border.setStrokeStyle(2, 0x79513a, 0.55);
        border.setFillStyle(0x000000, 0);
        border.setDepth(2);

        this.add
          .text(ox + w / 2, oy + 12, `Plot #${plotId}`, {
            fontFamily: 'Georgia, serif',
            fontSize: '12px',
            color: '#FFFAED',
            backgroundColor: '#614337cc',
            padding: { x: 6, y: 2 },
          })
          .setOrigin(0.5, 0.5)
          .setDepth(5);

        this.interactables.push({
          id: `plot-${plotId}`,
          kind: 'farm_plot',
          x: ox + w / 2,
          y: oy + h / 2,
          radius: 120,
          label: `Farm Plot #${plotId}`,
          sublabel: 'Plant, water & harvest',
          plotId,
        });
        continue;
      }

      if (obj.type === 'portal' && assetKey === 'vanam') {
        const sign = this.add
          .text(ox, oy, '↑ Vanam Forest Trail', {
            fontFamily: 'Georgia, serif',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#FFFAED',
            backgroundColor: '#2F6B3Fee',
            padding: { x: 10, y: 5 },
          })
          .setOrigin(0.5, 0.5)
          .setDepth(oy + 20);
        this.tweens.add({
          targets: sign,
          y: oy - 4,
          duration: 1800,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });

        this.interactables.push({
          id: 'vanam-portal',
          kind: 'vanam',
          x: ox,
          y: oy + 24,
          radius: 105,
          label: 'Vanam Forest Trail',
          sublabel: 'Gather wood, bamboo & living soil',
        });
        continue;
      }

      if (typeof assetKey !== 'string') continue;

      if (obj.type === 'building') {
        const sprite = this.add
          .image(ox, oy, 'gokul-buildings', assetKey)
          .setOrigin(0.5, 1)
          .setDepth(oy);

        // Soft ambient ground shadow under building
        const fp = buildingFootprints.get(assetKey) || { width: 160, height: 54 };
        this.add
          .ellipse(ox, oy - 6, fp.width * 1.06, fp.height * 0.72, 0x382820, 0.22)
          .setDepth(oy - 1);
        addFootprintCollider(ox, oy, fp.width * 0.88, fp.height * 0.72);

        const buildingMeta: Record<string, { kind: InteractionKind; label: string; sub: string; yOff?: number }> = {
          gokul_sabha: {
            kind: 'gokul_sabha',
            label: 'Gokul Sabha',
            sub: 'Town Hall & Upgrades',
            yOff: -12,
          },
          goshala: {
            kind: 'goshala',
            label: 'Goshala',
            sub: 'Cattle Shelter & Care',
            yOff: -14,
          },
          mandir: {
            kind: 'mandir',
            label: 'Mandir',
            sub: 'Daily Puja & Go Seva',
            yOff: -12,
          },
          shilpashala: {
            kind: 'shilpashala',
            label: 'Shilpashala',
            sub: 'Craft Dung Cakes & Jeevamrita',
            yOff: -12,
          },
          gram_haat: {
            kind: 'gram_haat',
            label: 'Gram Haat',
            sub: 'Village Marketplace',
            yOff: -12,
          },
          village_well: {
            kind: 'village_well',
            label: 'Village Well',
            sub: 'Draw Clean Water',
            yOff: -6,
          },
        };

        const meta = buildingMeta[assetKey];
        if (meta) {
          const labelY = assetKey === 'village_well' ? oy - 86 : oy - sprite.height + 10;
          this.add
            .text(ox, labelY, meta.label, {
              fontFamily: 'Georgia, serif',
              fontSize: '12px',
              fontStyle: 'bold',
              color: '#382820',
              backgroundColor: '#FFFAEDee',
              padding: { x: 8, y: 3 },
            })
            .setOrigin(0.5, 1)
            .setDepth(oy + 10);

          this.interactables.push({
            id: `building-${assetKey}`,
            kind: meta.kind,
            x: ox,
            y: oy + (meta.yOff || 0) + 28,
            radius: Math.max(92, fp.width * 0.56),
            label: meta.label,
            sublabel: meta.sub,
          });
        }
        continue;
      }

      if (obj.type === 'prop') {
        this.add.image(ox, oy, 'gokul-props', assetKey).setOrigin(0.5, 1).setDepth(oy);
        const fp = propFootprints.get(assetKey);
        if (fp) {
          this.add
            .ellipse(ox, oy - 4, fp.width * 1.15, fp.height * 0.65, 0x382820, 0.2)
            .setDepth(oy - 1);
          addFootprintCollider(ox, oy, fp.width * 0.85, fp.height * 0.65);
        }

        if (assetKey === 'feeding_trough') {
          this.interactables.push({
            id: 'prop-feeding-trough',
            kind: 'feeding_trough',
            x: ox,
            y: oy,
            radius: 76,
            label: 'Feeding Trough',
            sublabel: 'Feed cattle quickly',
          });
        } else if (assetKey === 'water_trough') {
          this.interactables.push({
            id: 'prop-water-trough',
            kind: 'water_trough',
            x: ox,
            y: oy,
            radius: 76,
            label: 'Water Trough',
            sublabel: 'Hydrate cattle quickly',
          });
        }
      }
    }

    // Spawn player's real chosen cow & working bullock from save state
    this.animalSprites.clear();
    for (const animal of this.saveSnapshot.animals) {
      const shadow = this.add
        .ellipse(animal.spawnX, animal.spawnY - 4, 62, 22, 0x382820, 0.28)
        .setDepth(animal.spawnY - 1);
      const sprite = this.add
        .image(
          animal.spawnX,
          animal.spawnY,
          'gokul-cattle',
          getCattleFrameIndex(animal.breedId, 'south')
        )
        .setOrigin(0.5, 1)
        .setDepth(animal.spawnY);
      const tag = this.add
        .text(animal.spawnX, animal.spawnY - 90, animal.name, {
          fontFamily: 'Georgia, serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#382820',
          backgroundColor: '#FFFAEDe6',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 1)
        .setDepth(animal.spawnY + 5);

      // Gentle ground footprint collider for each animal
      addFootprintCollider(animal.spawnX, animal.spawnY - 4, 52, 24);

      this.animalSprites.set(animal.id, { sprite, shadow, tag });
      this.interactables.push({
        id: `animal-${animal.id}`,
        kind: animal.sex === 'female' ? 'cow' : 'bullock',
        x: animal.spawnX,
        y: animal.spawnY,
        radius: 92,
        label: `Attend to ${animal.name}`,
        sublabel:
          animal.sex === 'female'
            ? `${animal.breedName} Cow`
            : `${animal.breedName} Working Bullock`,
        animalId: animal.id,
      });
    }

    // Create directional player animations
    DIRECTIONS.forEach((dir, idx) => {
      const walkKey = `gokul-walk-${dir}`;
      if (!this.anims.exists(walkKey)) {
        this.anims.create({
          key: walkKey,
          frames: this.anims.generateFrameNumbers('gokul-player', {
            frames: [0, 1, 2, 3].map(f => idx * 4 + f),
          }),
          frameRate: 7,
          repeat: -1,
        });
      }
      const runKey = `gokul-run-${dir}`;
      if (!this.anims.exists(runKey)) {
        this.anims.create({
          key: runKey,
          frames: this.anims.generateFrameNumbers('gokul-player', {
            frames: [0, 1, 2, 3].map(f => idx * 4 + f),
          }),
          frameRate: 11,
          repeat: -1,
        });
      }
    });

    // Spawn Player with crisp feet-only collision box
    this.playerDirection = this.saveSnapshot.player.direction || 'south';
    this.playerShadow = this.add.ellipse(spawnX, spawnY - 2, 24, 10, 0x382820, 0.3);
    this.player = this.physics.add
      .sprite(spawnX, spawnY, 'gokul-player', DIRECTIONS.indexOf(this.playerDirection) * 4)
      .setOrigin(0.5, 1)
      .setDepth(spawnY);
    this.player.setCollideWorldBounds(true);

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(18, 12);
    body.setOffset(15, 50);

    this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.physics.add.collider(this.player, ground);
    this.physics.add.collider(this.player, this.colliders);

    // Floating in-world [E] prompt
    this.worldPromptText = this.add
      .text(0, 0, '', {
        fontFamily: 'Georgia, serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#382820',
        backgroundColor: '#FFBC4C',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(9999)
      .setVisible(false);

    // Subtle day-night sunlight tint overlay anchored to camera
    this.ambientOverlay = this.add
      .rectangle(0, 0, this.scale.width * 2, this.scale.height * 2, 0xffd27d, 0.08)
      .setScrollFactor(0)
      .setOrigin(0.5, 0.5)
      .setDepth(9500)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);

    // Ambient sunlit pollen / leaf motes
    for (let i = 0; i < 20; i++) {
      const mx = Phaser.Math.Between(0, this.worldWidth);
      const my = Phaser.Math.Between(0, this.worldHeight);
      const circle = this.add
        .circle(mx, my, Phaser.Math.Between(1, 2), 0xfff3c4, 0.5)
        .setDepth(9000);
      this.motes.push({
        circle,
        vx: Phaser.Math.FloatBetween(6, 16),
        vy: Phaser.Math.FloatBetween(-4, 6),
      });
    }

    // Camera following smoothly with crisp world bounds
    this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);
    this.cameras.main.setZoom(this.scale.width < 640 ? 1.0 : 1.15);

    this.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
      if (this.cameras?.main) {
        this.cameras.main.setZoom(gameSize.width < 640 ? 1.0 : 1.15);
      }
      if (this.ambientOverlay) {
        this.ambientOverlay.setSize(gameSize.width * 2, gameSize.height * 2);
      }
    });

    // Keyboard bindings
    const kb = this.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.wasd = {
      W: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      SHIFT: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      E: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      I: kb.addKey(Phaser.Input.Keyboard.KeyCodes.I),
      M: kb.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      ESC: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
    };

    this.refreshFarmCrops();
    this.updateAmbientLighting();
  }

  private refreshAnimalLabelsAndBreeds() {
    for (const animal of this.saveSnapshot.animals) {
      const ref = this.animalSprites.get(animal.id);
      if (ref) {
        ref.tag.setText(animal.name);
      }
    }
  }

  private refreshFarmCrops() {
    this.cropLayerGroup.clear(true, true);
    const now = Date.now();

    for (const rect of this.farmPlotRects) {
      const state = this.saveSnapshot.farmPlots.find(p => p.plotId === rect.plotId);
      if (!state || !state.cropId) continue;

      const def = CROPS[state.cropId];
      const prog = getPlotProgress(state, now);
      const frame = prog.ready ? def.matureFrame : def.youngFrame;

      // Render a tidy 3×2 grid of real crop sprites inside the 192×192 plot
      const cols = 3;
      const rows = 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = rect.x + 42 + c * 54;
          const cy = rect.y + 88 + r * 66;
          const cropImg = this.add
            .image(cx, cy, 'gokul-crops', frame)
            .setOrigin(0.5, 1)
            .setDepth(cy - 10);
          this.cropLayerGroup.add(cropImg);
        }
      }

      const statusText = prog.ready ? `✓ Ready!` : `${prog.remainingSec}s`;
      const badge = this.add
        .text(rect.x + rect.width / 2, rect.y + rect.height - 14, statusText, {
          fontFamily: 'Georgia, serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: prog.ready ? '#24420A' : '#382820',
          backgroundColor: prog.ready ? '#FFBC4C' : '#FFFAEDe6',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setDepth(rect.y + rect.height);
      this.cropLayerGroup.add(badge);
    }
  }

  private updateAmbientLighting() {
    if (!this.ambientOverlay) return;
    const mins = this.saveSnapshot.gameTimeMinutes % 1440;
    // Warm sunlit morning (6–10), bright clear midday (10–16), golden dusk (16–19), calm twilight (19–6)
    if (mins >= 360 && mins < 600) {
      this.ambientOverlay.setFillStyle(0xffe09c, 0.12);
    } else if (mins >= 600 && mins < 960) {
      this.ambientOverlay.setFillStyle(0xffffff, 0.02);
    } else if (mins >= 960 && mins < 1140) {
      this.ambientOverlay.setFillStyle(0xf59f5c, 0.18);
    } else {
      this.ambientOverlay.setFillStyle(0x3a4a6b, 0.28);
    }
  }

  update(time: number, delta: number) {
    // Handle shortcut keys even when paused (so Escape closes modals cleanly)
    if (Phaser.Input.Keyboard.JustDown(this.wasd.ESC)) {
      this.callbacks.onTogglePause();
      return;
    }

    if (this.paused) return;

    if (Phaser.Input.Keyboard.JustDown(this.wasd.I)) {
      this.callbacks.onToggleInventory();
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.wasd.M)) {
      this.callbacks.onToggleMap();
      return;
    }

    // 4-Directional Player Movement
    const left = this.cursors.left.isDown || this.wasd.A.isDown;
    const right = this.cursors.right.isDown || this.wasd.D.isDown;
    const up = this.cursors.up.isDown || this.wasd.W.isDown;
    const down = this.cursors.down.isDown || this.wasd.S.isDown;
    const running = this.wasd.SHIFT.isDown;
    const speed = running ? 215 : 135;

    let vx = 0;
    let vy = 0;
    if (left) vx -= 1;
    if (right) vx += 1;
    if (up) vy -= 1;
    if (down) vy += 1;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (vx !== 0 || vy !== 0) {
      const mag = Math.hypot(vx, vy);
      body.setVelocity((vx / mag) * speed, (vy / mag) * speed);

      if (Math.abs(vx) > Math.abs(vy)) {
        this.playerDirection = vx < 0 ? 'west' : 'east';
      } else {
        this.playerDirection = vy < 0 ? 'north' : 'south';
      }
      const animKey = `${running ? 'gokul-run' : 'gokul-walk'}-${this.playerDirection}`;
      this.player.play(animKey, true);
    } else {
      body.setVelocity(0, 0);
      this.player.anims.stop();
      this.player.setFrame(DIRECTIONS.indexOf(this.playerDirection) * 4);
    }

    this.player.setDepth(this.player.y);
    this.playerShadow.setPosition(this.player.x, this.player.y - 2).setDepth(this.player.y - 1);

    // Cattle face the player gently when standing nearby
    for (const animal of this.saveSnapshot.animals) {
      const ref = this.animalSprites.get(animal.id);
      if (!ref) continue;
      const dist = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        animal.spawnX,
        animal.spawnY
      );
      if (dist < 160) {
        const dx = this.player.x - animal.spawnX;
        const dy = this.player.y - animal.spawnY;
        const facing: Direction =
          Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'west' : 'east') : dy < 0 ? 'north' : 'south';
        ref.sprite.setFrame(getCattleFrameIndex(animal.breedId, facing));
      } else {
        ref.sprite.setFrame(getCattleFrameIndex(animal.breedId, 'south'));
      }
    }

    // Ambient sunlit pollen motes
    const dt = delta / 1000;
    for (const m of this.motes) {
      m.circle.x += m.vx * dt;
      m.circle.y += m.vy * dt;
      if (m.circle.x > this.worldWidth) m.circle.x = 0;
      if (m.circle.y > this.worldHeight) m.circle.y = 0;
      if (m.circle.y < 0) m.circle.y = this.worldHeight;
    }

    // Find nearest contextual interactable within reach
    let nearest: InteractableNode | null = null;
    let bestDist = Infinity;
    for (const node of this.interactables) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, node.x, node.y);
      if (d <= node.radius && d < bestDist) {
        bestDist = d;
        nearest = node;
      }
    }

    if (nearest) {
      const nextPrompt: ActiveInteractionPrompt = {
        id: nearest.id,
        kind: nearest.kind,
        label: nearest.label,
        sublabel: nearest.sublabel,
        plotId: nearest.plotId,
        animalId: nearest.animalId,
      };
      if (!this.activePrompt || this.activePrompt.id !== nextPrompt.id) {
        this.activePrompt = nextPrompt;
        this.callbacks.onPromptChange(nextPrompt);
      }
      this.worldPromptText
        .setText(`[E] ${nearest.label}`)
        .setPosition(this.player.x, this.player.y - 68)
        .setVisible(true);

      if (Phaser.Input.Keyboard.JustDown(this.wasd.E)) {
        this.callbacks.onInteract(nextPrompt);
      }
    } else if (this.activePrompt) {
      this.activePrompt = null;
      this.worldPromptText.setVisible(false);
      this.callbacks.onPromptChange(null);
    }

    // Refresh growing crop timers every 1s
    if (time - this.lastCropRefresh > 1000) {
      this.lastCropRefresh = time;
      this.refreshFarmCrops();
    }

    // Persist player coordinates every 2.5s while moving
    if ((vx !== 0 || vy !== 0) && time - this.lastPosSync > 2500) {
      this.lastPosSync = time;
      this.callbacks.onPlayerMoveSave(
        Math.round(this.player.x),
        Math.round(this.player.y),
        this.playerDirection
      );
    }

    // Advance compressed in-game clock gently (~1 game min per real sec)
    if (time - this.lastTimeTick > 2500) {
      this.lastTimeTick = time;
      const nextMins = (this.saveSnapshot.gameTimeMinutes + 2) % 1440;
      this.saveSnapshot = { ...this.saveSnapshot, gameTimeMinutes: nextMins };
      this.updateAmbientLighting();
      this.callbacks.onTimeTick?.(nextMins);
    }
  }
}
