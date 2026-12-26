export type SceneHotspotId = 'profile' | 'surabhi' | 'cows' | 'community' | 'nutrition';

export type SceneHotspotAccent = 'gold' | 'green' | 'terracotta' | 'ivory';

export interface SceneHotspotConfig {
  id: SceneHotspotId;
  /** Route path for navigation hotspots; omitted when hotspot opens an in-scene popover */
  href?: string;
  /** Percentage center coordinate within the 16:9 stage container */
  x: number;
  y: number;
  /** Percentage hit-zone width & height within the 16:9 stage container */
  width: number;
  height: number;
  /** Anchor offset for the floating pin dot relative to hotspot center (%) */
  pinX?: number;
  pinY?: number;
  /** Preferred label popover direction */
  labelPlacement: 'top' | 'bottom' | 'left' | 'right';
  /** Visual halo tone aligned to GoMitra theme tokens */
  accent: SceneHotspotAccent;
  /** Ambient slow ripple pulse for primary focal item */
  ambientPulse?: boolean;
  /** Show hotspot inside mobile/tablet focal crop stage (false => rendered in dock) */
  showOnCompactStage: boolean;
  /** Keyboard tab order */
  tabOrder: number;
  /** z-index inside the hotspot layer */
  zIndex: number;
}

/**
 * Coordinates locked strictly in percentages of the shared 16:9 stage box,
 * measured directly against /images/gaushala-landscape.jpg:
 * - Left Gaushala shelter: x ~8%–22%, y ~38%–54%
 * - Kneeling caretaker (Man): x ~28%–48%, y ~30%–87%
 * - Seated indigenous cow (Surabhi): x ~49%–71%, y ~26%–83%
 * - Tied green fodder bundle: x ~51%–71%, y ~81%–96%
 * - Right chaupal pavilion (Community): x ~79%–93%, y ~37%–54%
 */
export const SCENE_HOTSPOTS: SceneHotspotConfig[] = [
  {
    id: 'cows',
    href: '/cows',
    x: 15,
    y: 46,
    width: 15,
    height: 17,
    pinX: 50,
    pinY: 56,
    labelPlacement: 'top',
    accent: 'terracotta',
    showOnCompactStage: false,
    tabOrder: 1,
    zIndex: 10,
  },
  {
    id: 'profile',
    x: 38.5,
    y: 58,
    width: 17,
    height: 46,
    pinX: 58,
    pinY: 42,
    labelPlacement: 'top',
    accent: 'ivory',
    showOnCompactStage: true,
    tabOrder: 2,
    zIndex: 20,
  },
  {
    id: 'surabhi',
    href: '/surabhi',
    x: 60,
    y: 56,
    width: 20,
    height: 44,
    pinX: 46,
    pinY: 46,
    labelPlacement: 'top',
    accent: 'gold',
    ambientPulse: true,
    showOnCompactStage: true,
    tabOrder: 3,
    zIndex: 25,
  },
  {
    id: 'nutrition',
    href: '/nutrition',
    x: 61,
    y: 87,
    width: 20,
    height: 14,
    pinX: 50,
    pinY: 48,
    labelPlacement: 'right',
    accent: 'green',
    showOnCompactStage: true,
    tabOrder: 4,
    zIndex: 28,
  },
  {
    id: 'community',
    href: '/community',
    x: 86,
    y: 45.5,
    width: 15,
    height: 18,
    pinX: 48,
    pinY: 56,
    labelPlacement: 'top',
    accent: 'ivory',
    showOnCompactStage: false,
    tabOrder: 5,
    zIndex: 10,
  },
];
