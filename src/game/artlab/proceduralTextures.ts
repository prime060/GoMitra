import * as THREE from 'three';

/** Deterministic seeded pseudo-random helper for consistent artist-crafted variation. */
function makeRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2D(xi, yi);
  const b = hash2D(xi + 1, yi);
  const c = hash2D(xi, yi + 1);
  const d = hash2D(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise(x * freq, y * freq) * amp;
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  opts: { srgb?: boolean; repeatX?: number; repeatY?: number; pixel?: boolean } = {}
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (opts.repeatX || opts.repeatY) {
    tex.repeat.set(opts.repeatX ?? 1, opts.repeatY ?? 1);
  }
  tex.colorSpace = opts.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (opts.pixel) {
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
  } else {
    tex.anisotropy = 4;
  }
  tex.needsUpdate = true;
  return tex;
}

/** Generate a height-derived normal map from a grayscale height canvas. */
function heightCanvasToNormalTex(heightCanvas: HTMLCanvasElement, strength = 2.4, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d')!;
  const src = srcCtx.getImageData(0, 0, w, h).data;
  const [nCanvas, nCtx] = makeCanvas(w, h);
  const dst = nCtx.createImageData(w, h);

  const sample = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x - 1, y) - sample(x + 1, y)) * strength;
      const dy = (sample(x, y - 1) - sample(x, y + 1)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);
      const i = (y * w + x) * 4;
      dst.data[i] = Math.round(((dx * invLen) * 0.5 + 0.5) * 255);
      dst.data[i + 1] = Math.round(((dy * invLen) * 0.5 + 0.5) * 255);
      dst.data[i + 2] = Math.round(((dz * invLen) * 0.5 + 0.5) * 255);
      dst.data[i + 3] = 255;
    }
  }
  nCtx.putImageData(dst, 0, 0);
  return finalizeTexture(nCanvas, { srgb: false, repeatX, repeatY });
}

export interface MaterialTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/** Winding path distance check matching terrain heightfield & vegetation exclusion. */
export function distanceToVillagePath(x: number, z: number): number {
  // Smooth S-curve winding from South entrance (0, 18) -> center (0, 2) -> branches to Temple (-10, -8) & Goshala (9, -6)
  const samples: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const pz = 19 - t * 30; // 19 .. -11
    const px = Math.sin(t * Math.PI * 1.45) * 2.2 - t * 1.1;
    samples.push([px, pz]);
  }
  // Branch west to Mandir courtyard (-10.5, -7)
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    samples.push([-0.6 - t * 10.2, 1.5 - t * 8.2 + Math.sin(t * Math.PI) * 1.4]);
  }
  // Branch east to Goshala courtyard (9.8, -5.5)
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    samples.push([0.4 + t * 9.5, 2.2 - t * 7.8 + Math.sin(t * Math.PI) * -1.2]);
  }
  // Branch south-west to Pond bank (-6.5, 8.5)
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    samples.push([0.8 - t * 6.4, 7.6 + t * 2.6 + Math.sin(t * Math.PI) * 0.9]);
  }
  let best = Infinity;
  for (let i = 0; i < samples.length; i++) {
    const d = Math.hypot(x - samples[i][0], z - samples[i][1]);
    if (d < best) best = d;
  }
  return best;
}

export const POND_CENTER = { x: -8.6, z: 9.2 };
export const POND_RADIUS = { rx: 5.4, rz: 4.1 };

export function sampleArtLabTerrainHeight(x: number, z: number): number {
  const pondDx = (x - POND_CENTER.x) / POND_RADIUS.rx;
  const pondDz = (z - POND_CENTER.z) / POND_RADIUS.rz;
  const pondDist = Math.hypot(pondDx, pondDz);

  // Subtle natural rolling countryside elevation
  let h = (fbm(x * 0.08 + 5, z * 0.08 + 5, 3) - 0.45) * 0.65;

  // Gently flatten architecture pads (Temple, Goshala, Well, Fodder field)
  const flatPads: { cx: number; cz: number; r: number }[] = [
    { cx: -10.8, cz: -8.4, r: 6.2 }, // Temple courtyard
    { cx: 10.2, cz: -6.8, r: 6.8 },  // Goshala pad
    { cx: -1.8, cz: -2.4, r: 3.2 },  // Well pad
    { cx: 9.2, cz: 7.4, r: 6.2 },    // Fodder field pad
    { cx: 0, cz: 4, r: 4.5 },        // Central crossroads
  ];
  for (const pad of flatPads) {
    const d = Math.hypot(x - pad.cx, z - pad.cz);
    if (d < pad.r) {
      const k = Math.max(0, Math.min(1, (d - pad.r * 0.55) / (pad.r * 0.45)));
      h *= k * k * (3 - 2 * k);
    }
  }

  // Natural perimeter gentle rise so world edges feel cradled in hills
  const edgeDist = Math.max(Math.abs(x), Math.abs(z));
  if (edgeDist > 16.5) {
    const rise = Math.min(1, (edgeDist - 16.5) / 10);
    h += rise * rise * 2.2;
  }

  // Carve sculpted pond basin smoothly down to -1.15m
  if (pondDist < 1.25) {
    const t = Math.max(0, Math.min(1, (1.25 - pondDist) / 0.95));
    const smooth = t * t * (3 - 2 * t);
    h = h * (1 - smooth) - 1.15 * smooth;
  }

  return h;
}

/** Splat-blended artist-painted 40x40m terrain PBR textures (grass, red laterite path, damp pond mud, courtyards). */
export function createPaintedTerrainTextures(worldSize = 48): MaterialTextureSet {
  const res = 1024;
  const [albedoC, aCtx] = makeCanvas(res, res);
  const [heightC, hCtx] = makeCanvas(res, res);
  const [roughC, rCtx] = makeCanvas(res, res);

  const aImg = aCtx.createImageData(res, res);
  const hImg = hCtx.createImageData(res, res);
  const rImg = rCtx.createImageData(res, res);

  for (let py = 0; py < res; py++) {
    const wz = (py / (res - 1) - 0.5) * worldSize;
    for (let px = 0; px < res; px++) {
      const wx = (px / (res - 1) - 0.5) * worldSize;

      const n1 = fbm(wx * 0.25 + 11, wz * 0.25 + 7, 4);
      const n2 = fbm(wx * 1.15 - 4, wz * 1.15 + 13, 3);
      const pebble = hash2D(px * 0.7, py * 0.7);

      // Rich multi-tone pasture grass base
      let r = 74 + n1 * 34 + (n2 - 0.5) * 16;
      let g = 108 + n1 * 42 + (n2 - 0.5) * 18;
      let b = 42 + n1 * 18;
      let heightVal = 0.5 + n2 * 0.25;
      let roughVal = 0.88 + (n2 - 0.5) * 0.1;

      // Sun-dappled warm golden dry-grass patches
      if (n1 > 0.58) {
        const dry = Math.min(1, (n1 - 0.58) * 3.1);
        r = r * (1 - dry) + 128 * dry;
        g = g * (1 - dry) + 132 * dry;
        b = b * (1 - dry) + 58 * dry;
      }

      // Winding red-laterite Indian village pathway with worn pebble edges
      const pathD = distanceToVillagePath(wx, wz) + (n2 - 0.5) * 0.55;
      if (pathD < 2.25) {
        const w = Math.max(0, Math.min(1, (2.25 - pathD) / 0.85));
        const sw = w * w * (3 - 2 * w);
        const pr = 158 + (n2 - 0.5) * 28 + (pebble > 0.94 ? 22 : 0);
        const pg = 102 + (n2 - 0.5) * 20 + (pebble > 0.94 ? 18 : 0);
        const pb = 62 + (n2 - 0.5) * 14 + (pebble > 0.94 ? 14 : 0);
        r = r * (1 - sw) + pr * sw;
        g = g * (1 - sw) + pg * sw;
        b = b * (1 - sw) + pb * sw;
        heightVal = heightVal * (1 - sw) + (0.36 + pebble * 0.16) * sw;
        roughVal = roughVal * (1 - sw) + 0.92 * sw;
      }

      // Mandir & Goshala packed ochre/granite courtyard warmth
      const dMandir = Math.hypot(wx + 10.8, wz + 8.4);
      if (dMandir < 5.6 + (n2 - 0.5) * 0.8) {
        const w = Math.max(0, Math.min(1, (5.6 - dMandir) / 1.4));
        const sw = w * w * (3 - 2 * w);
        r = r * (1 - sw) + (146 + (n2 - 0.5) * 18) * sw;
        g = g * (1 - sw) + (126 + (n2 - 0.5) * 16) * sw;
        b = b * (1 - sw) + (98 + (n2 - 0.5) * 12) * sw;
        roughVal = roughVal * (1 - sw) + 0.82 * sw;
      }
      const dGoshala = Math.hypot(wx - 10.2, wz + 6.8);
      if (dGoshala < 6.0 + (n2 - 0.5) * 0.9) {
        const w = Math.max(0, Math.min(1, (6.0 - dGoshala) / 1.5));
        const sw = w * w * (3 - 2 * w);
        r = r * (1 - sw) + (142 + (n2 - 0.5) * 22) * sw;
        g = g * (1 - sw) + (104 + (n2 - 0.5) * 18) * sw;
        b = b * (1 - sw) + (68 + (n2 - 0.5) * 12) * sw;
      }

      // Pond bed sand/pebbles + damp shoreline mud
      const pd = Math.hypot((wx - POND_CENTER.x) / POND_RADIUS.rx, (wz - POND_CENTER.z) / POND_RADIUS.rz);
      if (pd < 1.38) {
        const w = Math.max(0, Math.min(1, (1.38 - pd) / 0.42));
        const sw = w * w * (3 - 2 * w);
        const isBed = pd < 0.92;
        const br = isBed ? 98 + pebble * 26 : 68 + n2 * 18;
        const bg = isBed ? 86 + pebble * 20 : 58 + n2 * 16;
        const bb = isBed ? 62 + pebble * 16 : 40 + n2 * 12;
        r = r * (1 - sw) + br * sw;
        g = g * (1 - sw) + bg * sw;
        b = b * (1 - sw) + bb * sw;
        roughVal = roughVal * (1 - sw) + (isBed ? 0.65 : 0.35) * sw;
      }

      // Fertile dark black-soil fodder field patch
      if (Math.abs(wx - 9.2) < 4.6 && Math.abs(wz - 7.4) < 3.6) {
        const furrow = 0.5 + 0.5 * Math.sin((wz - 7.4) * 5.2);
        const fx = 1 - Math.max(0, (Math.abs(wx - 9.2) - 3.9) / 0.7);
        const fz = 1 - Math.max(0, (Math.abs(wz - 7.4) - 2.9) / 0.7);
        const sw = Math.min(1, fx * fz);
        r = r * (1 - sw) + (58 + furrow * 24) * sw;
        g = g * (1 - sw) + (40 + furrow * 18) * sw;
        b = b * (1 - sw) + (28 + furrow * 12) * sw;
        heightVal = heightVal * (1 - sw) + (0.28 + furrow * 0.42) * sw;
        roughVal = roughVal * (1 - sw) + 0.9 * sw;
      }

      const idx = (py * res + px) * 4;
      aImg.data[idx] = Math.max(0, Math.min(255, Math.round(r)));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      aImg.data[idx + 3] = 255;

      const hv = Math.max(0, Math.min(255, Math.round(heightVal * 255)));
      hImg.data[idx] = hv;
      hImg.data[idx + 1] = hv;
      hImg.data[idx + 2] = hv;
      hImg.data[idx + 3] = 255;

      const rv = Math.max(0, Math.min(255, Math.round(roughVal * 255)));
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  hCtx.putImageData(hImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: finalizeTexture(albedoC, { srgb: true }),
    normalMap: heightCanvasToNormalTex(heightC, 2.2),
    roughnessMap: finalizeTexture(roughC, { srgb: false }),
  };
}

/** Weathered South Indian Mangalore terracotta roof tile PBR texture set. */
export function createTerracottaTextures(repeatX = 3, repeatY = 2): MaterialTextureSet {
  const s = 512;
  const rng = makeRng(108);
  const [ac, a] = makeCanvas(s, s);
  const [hc, h] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);

  a.fillStyle = '#5c2618';
  a.fillRect(0, 0, s, s);
  h.fillStyle = '#303030';
  h.fillRect(0, 0, s, s);
  r.fillStyle = '#d8d8d8';
  r.fillRect(0, 0, s, s);

  const cols = 8;
  const rows = 8;
  const tw = s / cols;
  const th = s / rows;
  const tones = ['#a64424', '#ba502b', '#933b20', '#c75f36', '#84331b', '#b24b28'];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * tw;
      const y = row * th;
      const base = tones[Math.floor(rng() * tones.length)];
      const grad = a.createLinearGradient(x, y, x + tw, y);
      grad.addColorStop(0, '#5a2315');
      grad.addColorStop(0.2, base);
      grad.addColorStop(0.68, base);
      grad.addColorStop(1, '#4c1d11');
      a.fillStyle = grad;
      a.fillRect(x + 2, y + 1, tw - 4, th - 3);

      // Subtle overlap shadow under each tile row
      const sh = a.createLinearGradient(x, y + th - 10, x, y + th);
      sh.addColorStop(0, 'rgba(30,10,5,0)');
      sh.addColorStop(1, 'rgba(20,8,4,0.52)');
      a.fillStyle = sh;
      a.fillRect(x + 1, y + th - 10, tw - 2, 10);

      // Occasional warm moss speck near crevices
      if (rng() > 0.72) {
        a.fillStyle = 'rgba(72, 96, 38, 0.36)';
        a.beginPath();
        a.arc(x + tw * (0.2 + rng() * 0.6), y + th * 0.85, 5 + rng() * 7, 0, Math.PI * 2);
        a.fill();
      }

      const hg = h.createLinearGradient(x, y, x + tw, y);
      hg.addColorStop(0, '#3a3a3a');
      hg.addColorStop(0.5, '#dcdcdc');
      hg.addColorStop(1, '#3a3a3a');
      h.fillStyle = hg;
      h.fillRect(x + 2, y + 2, tw - 4, th - 4);
    }
  }

  return {
    map: finalizeTexture(ac, { srgb: true, repeatX, repeatY }),
    normalMap: heightCanvasToNormalTex(hc, 2.8, repeatX, repeatY),
    roughnessMap: finalizeTexture(rc, { srgb: false, repeatX, repeatY }),
  };
}

/** Dressed South Indian temple granite stone PBR texture set. */
export function createGraniteTextures(repeatX = 2, repeatY = 2): MaterialTextureSet {
  const s = 512;
  const rng = makeRng(303);
  const [ac, a] = makeCanvas(s, s);
  const [hc, h] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);

  a.fillStyle = '#4e4a43';
  a.fillRect(0, 0, s, s);
  h.fillStyle = '#444';
  h.fillRect(0, 0, s, s);
  r.fillStyle = '#cfcfcf';
  r.fillRect(0, 0, s, s);

  const rows = 6;
  const rh = s / rows;
  for (let row = 0; row < rows; row++) {
    const offset = row % 2 === 0 ? 0 : 42;
    const blocks = 4;
    const bw = s / blocks;
    for (let b = -1; b <= blocks; b++) {
      const x = b * bw + offset;
      const y = row * rh;
      const shade = 104 + Math.floor(rng() * 34);
      const warm = Math.floor(rng() * 14);
      a.fillStyle = `rgb(${shade + warm},${shade + 4},${shade - 6})`;
      a.fillRect(x + 3, y + 3, bw - 6, rh - 6);

      // Stone speckle & faint lichen
      for (let i = 0; i < 40; i++) {
        a.fillStyle = rng() > 0.5 ? 'rgba(255,245,220,0.08)' : 'rgba(30,28,24,0.14)';
        a.fillRect(x + 4 + rng() * (bw - 10), y + 4 + rng() * (rh - 10), 3, 3);
      }
      if (rng() > 0.8) {
        a.fillStyle = 'rgba(92,108,58,0.28)';
        a.beginPath();
        a.arc(x + rng() * bw, y + rng() * rh, 8 + rng() * 10, 0, Math.PI * 2);
        a.fill();
      }
      const hv = 150 + Math.floor(rng() * 60);
      h.fillStyle = `rgb(${hv},${hv},${hv})`;
      h.fillRect(x + 4, y + 4, bw - 8, rh - 8);
    }
  }

  return {
    map: finalizeTexture(ac, { srgb: true, repeatX, repeatY }),
    normalMap: heightCanvasToNormalTex(hc, 2.5, repeatX, repeatY),
    roughnessMap: finalizeTexture(rc, { srgb: false, repeatX, repeatY }),
  };
}

/** Rich furrowed bark texture for Banyan and Neem trunks & limbs. */
export function createBarkTextures(): MaterialTextureSet {
  const s = 256;
  const rng = makeRng(707);
  const [ac, a] = makeCanvas(s, s);
  const [hc, h] = makeCanvas(s, s);
  const [rc, r] = makeCanvas(s, s);

  a.fillStyle = '#4e3927';
  a.fillRect(0, 0, s, s);
  h.fillStyle = '#707070';
  h.fillRect(0, 0, s, s);
  r.fillStyle = '#dcdcdc';
  r.fillRect(0, 0, s, s);

  for (let i = 0; i < 60; i++) {
    const x = rng() * s;
    const w = 3 + rng() * 10;
    const dark = rng() > 0.45;
    a.fillStyle = dark ? 'rgba(38,26,16,0.55)' : 'rgba(102,78,52,0.42)';
    a.fillRect(x, 0, w, s);
    h.fillStyle = dark ? 'rgba(40,40,40,0.65)' : 'rgba(205,205,205,0.55)';
    h.fillRect(x, 0, w, s);
  }
  for (let i = 0; i < 16; i++) {
    a.fillStyle = 'rgba(72,94,42,0.22)';
    a.beginPath();
    a.ellipse(rng() * s, rng() * s, 8 + rng() * 14, 14 + rng() * 20, 0, 0, Math.PI * 2);
    a.fill();
  }

  return {
    map: finalizeTexture(ac, { srgb: true, repeatX: 2, repeatY: 4 }),
    normalMap: heightCanvasToNormalTex(hc, 3.0, 2, 4),
    roughnessMap: finalizeTexture(rc, { srgb: false, repeatX: 2, repeatY: 4 }),
  };
}

/** Alpha-masked painted multi-leaf cluster card texture (Banyan / Neem). */
export function createLeafClusterTexture(variant: 'banyan' | 'neem'): THREE.CanvasTexture {
  const s = 256;
  const rng = makeRng(variant === 'banyan' ? 911 : 419);
  const [c, ctx] = makeCanvas(s, s);
  ctx.clearRect(0, 0, s, s);

  // Subtle twig backbone inside cluster
  ctx.strokeStyle = variant === 'banyan' ? '#4a3320' : '#533e26';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(s * 0.5, s * 0.92);
  ctx.quadraticCurveTo(s * 0.48, s * 0.55, s * 0.52, s * 0.2);
  ctx.stroke();

  const leafCount = variant === 'banyan' ? 42 : 68;
  const palette =
    variant === 'banyan'
      ? ['#2f5920', '#3f6e27', '#4e802e', '#659636', '#79ab3d']
      : ['#4a742b', '#5d8a35', '#73a03d', '#86b348', '#3e6424'];

  for (let i = 0; i < leafCount; i++) {
    const ang = rng() * Math.PI * 2;
    const rad = Math.pow(rng(), 0.65) * s * 0.41;
    const cx = s * 0.5 + Math.cos(ang) * rad;
    const cy = s * 0.48 + Math.sin(ang) * rad * 0.92;
    const lw = variant === 'banyan' ? 18 + rng() * 14 : 9 + rng() * 8;
    const lh = variant === 'banyan' ? 28 + rng() * 20 : 24 + rng() * 14;
    const rot = ang + (rng() - 0.5) * 0.9;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
    ctx.beginPath();
    ctx.ellipse(0, 0, lw * 0.55, lh * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft sunlit midrib highlight
    ctx.strokeStyle = 'rgba(205,228,120,0.32)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -lh * 0.42);
    ctx.lineTo(0, lh * 0.42);
    ctx.stroke();
    ctx.restore();
  }

  return finalizeTexture(c, { srgb: true });
}

/** Alpha-masked grass tuft / wildflower cluster card for dense layered meadows. */
export function createGrassCardTexture(withFlowers = false): THREE.CanvasTexture {
  const s = 128;
  const rng = makeRng(withFlowers ? 555 : 222);
  const [c, ctx] = makeCanvas(s, s);
  ctx.clearRect(0, 0, s, s);

  const bladeCount = 18;
  for (let i = 0; i < bladeCount; i++) {
    const bx = 22 + rng() * 84;
    const bh = 42 + rng() * 72;
    const lean = (rng() - 0.5) * 34;
    const grad = ctx.createLinearGradient(bx, s, bx + lean, s - bh);
    grad.addColorStop(0, '#2d4b18');
    grad.addColorStop(0.55, '#58812d');
    grad.addColorStop(1, '#9cc04c');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3 + rng() * 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, s);
    ctx.quadraticCurveTo(bx + lean * 0.35, s - bh * 0.55, bx + lean, s - bh);
    ctx.stroke();
  }

  if (withFlowers) {
    const flowerColors = ['#fff5d6', '#ffd166', '#f79c5e'];
    for (let f = 0; f < 4; f++) {
      const fx = 28 + rng() * 72;
      const fy = 26 + rng() * 44;
      ctx.fillStyle = flowerColors[f % flowerColors.length];
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#c86428';
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(c, { srgb: true });
}

/** Subtle traditional South Indian rice-flour Kolam threshold mat texture. */
export function createKolamTexture(): THREE.CanvasTexture {
  const s = 256;
  const [c, ctx] = makeCanvas(s, s);
  ctx.clearRect(0, 0, s, s);
  ctx.translate(s / 2, s / 2);

  // Faint chalk ring & lotus petals
  ctx.strokeStyle = 'rgba(252, 246, 232, 0.88)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i / 8) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.quadraticCurveTo(26, -64, 0, -96);
    ctx.quadraticCurveTo(-26, -64, 0, -24);
    ctx.stroke();

    ctx.fillStyle = 'rgba(252, 246, 232, 0.9)';
    ctx.beginPath();
    ctx.arc(0, -108, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(198, 92, 46, 0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 245, 222, 0.9)';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();

  return finalizeTexture(c, { srgb: true });
}
