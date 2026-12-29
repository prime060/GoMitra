export type GraphicsPresetId = 'performance' | 'balanced' | 'cinematic';

export interface GraphicsPresetConfig {
  id: GraphicsPresetId;
  label: string;
  description: string;
  maxPixelRatio: number;
  shadowMapSize: 1024 | 2048;
  useSoftShadows: boolean;
  useBloom: boolean;
  bloomStrength: number;
  bloomRadius: number;
  bloomThreshold: number;
  toneMappingExposure: number;
  rimLightIntensity: number;
}

const STORAGE_KEY = 'gomitra_graphics_preset_v1';

export const GRAPHICS_PRESETS: Record<GraphicsPresetId, GraphicsPresetConfig> = {
  performance: {
    id: 'performance',
    label: 'Performance',
    description: 'Lightest GPU load, ideal for older laptops & mobile',
    maxPixelRatio: 1.0,
    shadowMapSize: 1024,
    useSoftShadows: false,
    useBloom: false,
    bloomStrength: 0,
    bloomRadius: 0,
    bloomThreshold: 1,
    toneMappingExposure: 1.12,
    rimLightIntensity: 0.28,
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced',
    description: 'Crisp soft shadows, ACES warmth & smooth frame rates',
    maxPixelRatio: 1.5,
    shadowMapSize: 2048,
    useSoftShadows: true,
    useBloom: false,
    bloomStrength: 0,
    bloomRadius: 0,
    bloomThreshold: 1,
    toneMappingExposure: 1.15,
    rimLightIntensity: 0.36,
  },
  cinematic: {
    id: 'cinematic',
    label: 'Cinematic',
    description: 'Full resolution, selective golden bloom & enhanced rim lighting',
    maxPixelRatio: 2.0,
    shadowMapSize: 2048,
    useSoftShadows: true,
    useBloom: true,
    bloomStrength: 0.22,
    bloomRadius: 0.35,
    bloomThreshold: 0.92,
    toneMappingExposure: 1.18,
    rimLightIntensity: 0.48,
  },
};

export function loadGraphicsPreset(): GraphicsPresetId {
  if (typeof window === 'undefined') return 'balanced';
  try {
    const val = localStorage.getItem(STORAGE_KEY) as GraphicsPresetId | null;
    if (val && val in GRAPHICS_PRESETS) return val;
  } catch {
    // Ignore storage errors
  }
  return 'balanced';
}

export function saveGraphicsPreset(preset: GraphicsPresetId): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, preset);
  } catch {
    // Ignore storage errors
  }
}
