import * as THREE from 'three';
import {
  createBarkTextures,
  createGrassCardTexture,
  createLeafClusterTexture,
  distanceToVillagePath,
  POND_CENTER,
  POND_RADIUS,
  sampleArtLabTerrainHeight,
} from './proceduralTextures';

function makeBranchSegment(
  start: THREE.Vector3,
  end: THREE.Vector3,
  rBottom: number,
  rTop: number,
  midBend: THREE.Vector3,
  mat: THREE.Material
): THREE.Mesh {
  const curve = new THREE.QuadraticBezierCurve3(start, midBend, end);
  const geo = new THREE.TubeGeometry(curve, 8, (rBottom + rTop) * 0.5, 7, false);
  // Taper radii along curve vertices for authentic organic limbs
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const segIdx = Math.floor(i / 8);
    const t = Math.min(1, segIdx / 8);
    const center = curve.getPoint(t);
    const scale = THREE.MathUtils.lerp(rBottom, rTop, t) / ((rBottom + rTop) * 0.5);
    pos.setXYZ(
      i,
      center.x + (pos.getX(i) - center.x) * scale,
      center.y + (pos.getY(i) - center.y) * scale,
      center.z + (pos.getZ(i) - center.z) * scale
    );
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export interface TreeBuildResult {
  group: THREE.Group;
  swayCards: { mesh: THREE.Object3D; baseRotZ: number; phase: number }[];
}

/**
 * Hero Sacred Banyan (Vata) tree: gnarled buttressed trunk, curved branching limbs,
 * hanging aerial prop roots grounded into soil, layered alpha-masked leaf-cluster cards,
 * and alpha-cutout canopy shadows (zero sphere/icosphere canopies).
 */
export function buildBanyanTree(seed = 11): TreeBuildResult {
  const group = new THREE.Group();
  group.name = 'ArtLab_Banyan_Vata';

  const barkTex = createBarkTextures();
  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTex.map,
    normalMap: barkTex.normalMap,
    roughnessMap: barkTex.roughnessMap,
    roughness: 0.96,
    metalness: 0.0,
  });

  const leafTex = createLeafClusterTexture('banyan');
  const leafMat = new THREE.MeshStandardMaterial({
    map: leafTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.85,
    metalness: 0.0,
  });

  // Buttressed fluted trunk base
  const trunk = makeBranchSegment(
    new THREE.Vector3(0, -0.15, 0),
    new THREE.Vector3(0.2, 3.3, -0.15),
    0.85,
    0.52,
    new THREE.Vector3(-0.18, 1.5, 0.14),
    barkMat
  );
  group.add(trunk);

  // Surface roots radiating outward
  for (let r = 0; r < 6; r++) {
    const ang = (r / 6) * Math.PI * 2 + 0.3;
    const end = new THREE.Vector3(Math.cos(ang) * 2.15, -0.12, Math.sin(ang) * 2.15);
    const mid = new THREE.Vector3(Math.cos(ang) * 1.1, 0.45, Math.sin(ang) * 1.1);
    group.add(makeBranchSegment(new THREE.Vector3(0, 0.72, 0), end, 0.24, 0.07, mid, barkMat));
  }

  const swayCards: TreeBuildResult['swayCards'] = [];
  const cardGeo = new THREE.PlaneGeometry(2.55, 2.35);
  const depthMat = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: leafTex,
    alphaTest: 0.42,
  });

  // 7 sprawling main boughs + aerial prop roots + multi-angled leaf cluster cards
  const boughCount = 7;
  for (let b = 0; b < boughCount; b++) {
    const ang = (b / boughCount) * Math.PI * 2 + (seed % 3) * 0.25;
    const reach = 3.2 + (b % 3) * 0.85;
    const tipY = 4.6 + (b % 2) * 0.9;
    const tip = new THREE.Vector3(Math.cos(ang) * reach, tipY, Math.sin(ang) * reach);
    const mid = new THREE.Vector3(Math.cos(ang) * reach * 0.55, 3.8 + (b % 2) * 0.4, Math.sin(ang) * reach * 0.55);

    group.add(makeBranchSegment(new THREE.Vector3(0.15, 2.85, -0.1), tip, 0.32, 0.1, mid, barkMat));

    // Hanging aerial prop root dropping vertically to the earth
    const rootOrigin = mid.clone().lerp(tip, 0.55);
    const rootEnd = new THREE.Vector3(rootOrigin.x + (b % 2 === 0 ? 0.12 : -0.12), -0.1, rootOrigin.z);
    group.add(
      makeBranchSegment(
        rootOrigin,
        rootEnd,
        0.075,
        0.055,
        new THREE.Vector3(rootOrigin.x + 0.06, rootOrigin.y * 0.5, rootOrigin.z - 0.06),
        barkMat
      )
    );

    // Secondary sub-branches + crossed alpha-masked foliage cards
    for (let k = 0; k < 4; k++) {
      const ca = ang + (k - 1.5) * 0.55;
      const cr = reach * (0.62 + k * 0.14);
      const pos = new THREE.Vector3(
        Math.cos(ca) * cr,
        tipY + (k % 2 === 0 ? 0.55 : -0.25) + (k === 1 ? 0.7 : 0),
        Math.sin(ca) * cr
      );
      const card = new THREE.Mesh(cardGeo, leafMat);
      card.position.copy(pos);
      card.rotation.set(-0.35 + (k % 3) * 0.25, ca + k * 1.1, (k - 1.5) * 0.18);
      const sc = 0.88 + (k % 3) * 0.24;
      card.scale.setScalar(sc);
      card.castShadow = true;
      card.receiveShadow = true;
      card.customDepthMaterial = depthMat;
      group.add(card);
      swayCards.push({ mesh: card, baseRotZ: card.rotation.z, phase: b * 0.9 + k * 0.7 });
    }
  }

  // Crown canopy layers filling upper silhouette irregularly
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rr = (i % 3) * 1.1;
    const card = new THREE.Mesh(cardGeo, leafMat);
    card.position.set(Math.cos(a) * rr, 6.2 + (i % 2) * 0.75, Math.sin(a) * rr);
    card.rotation.set(-0.65 + (i % 3) * 0.35, a + i * 0.8, 0.12);
    card.scale.setScalar(1.12 + (i % 2) * 0.25);
    card.castShadow = true;
    card.receiveShadow = true;
    card.customDepthMaterial = depthMat;
    group.add(card);
    swayCards.push({ mesh: card, baseRotZ: card.rotation.z, phase: i * 0.8 });
  }

  return { group, swayCards };
}

/** Graceful Neem (Nimba) tree with curved slender trunk and airy pinnate leaf cards. */
export function buildNeemTree(seed = 23): TreeBuildResult {
  const group = new THREE.Group();
  group.name = 'ArtLab_Neem_Nimba';

  const barkTex = createBarkTextures();
  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTex.map,
    normalMap: barkTex.normalMap,
    roughnessMap: barkTex.roughnessMap,
    roughness: 0.94,
  });

  const leafTex = createLeafClusterTexture('neem');
  const leafMat = new THREE.MeshStandardMaterial({
    map: leafTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.82,
  });
  const depthMat = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: leafTex,
    alphaTest: 0.42,
  });

  const leanX = seed % 2 === 0 ? 0.35 : -0.35;
  group.add(
    makeBranchSegment(
      new THREE.Vector3(0, -0.1, 0),
      new THREE.Vector3(leanX, 3.05, 0.12),
      0.34,
      0.19,
      new THREE.Vector3(leanX * 0.4, 1.5, -0.15),
      barkMat
    )
  );

  const cardGeo = new THREE.PlaneGeometry(1.95, 1.85);
  const swayCards: TreeBuildResult['swayCards'] = [];

  for (let b = 0; b < 5; b++) {
    const ang = (b / 5) * Math.PI * 2 + seed * 0.17;
    const reach = 1.9 + (b % 2) * 0.5;
    const tip = new THREE.Vector3(leanX + Math.cos(ang) * reach, 4.35 + (b % 2) * 0.6, Math.sin(ang) * reach);
    const mid = new THREE.Vector3(leanX + Math.cos(ang) * reach * 0.5, 3.7, Math.sin(ang) * reach * 0.5);
    group.add(makeBranchSegment(new THREE.Vector3(leanX, 2.8, 0.1), tip, 0.14, 0.05, mid, barkMat));

    for (let k = 0; k < 3; k++) {
      const card = new THREE.Mesh(cardGeo, leafMat);
      card.position.set(
        tip.x + (k - 1) * 0.55,
        tip.y + (k === 1 ? 0.55 : -0.1),
        tip.z + (k % 2 === 0 ? 0.35 : -0.35)
      );
      card.rotation.set(-0.4 + k * 0.25, ang + k * 1.15, (k - 1) * 0.15);
      card.scale.setScalar(0.85 + (k % 2) * 0.25);
      card.castShadow = true;
      card.receiveShadow = true;
      card.customDepthMaterial = depthMat;
      group.add(card);
      swayCards.push({ mesh: card, baseRotZ: card.rotation.z, phase: seed + b + k * 0.6 });
    }
  }

  return { group, swayCards };
}

/** Instanced meadow grass tufts, wildflowers, Napier fodder rows & pond-edge stones. */
export function buildGroundVegetation(): { group: THREE.Group; grassMats: THREE.MeshStandardMaterial[] } {
  const group = new THREE.Group();
  group.name = 'ArtLab_Ground_Vegetation';

  const grassTex = createGrassCardTexture(false);
  const flowerTex = createGrassCardTexture(true);

  const grassMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.9,
  });
  const flowerMat = new THREE.MeshStandardMaterial({
    map: flowerTex,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.88,
  });

  const geo = new THREE.PlaneGeometry(0.75, 0.65);
  geo.translate(0, 0.28, 0);

  const grassMatrices: THREE.Matrix4[] = [];
  const flowerMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  let s = 409;
  const rng = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < 420; i++) {
    const x = (rng() - 0.5) * 38;
    const z = (rng() - 0.5) * 38;
    const pd = Math.hypot((x - POND_CENTER.x) / POND_RADIUS.rx, (z - POND_CENTER.z) / POND_RADIUS.rz);
    // Skip inside pond, on worn paths, and inside building footprints
    if (pd < 0.98) continue;
    if (distanceToVillagePath(x, z) < 1.9) continue;
    if (Math.hypot(x + 10.8, z + 8.4) < 5.0) continue; // Mandir
    if (Math.hypot(x - 10.2, z + 6.8) < 5.2) continue; // Goshala
    if (Math.abs(x - 9.2) < 4.5 && Math.abs(z - 7.4) < 3.5) continue; // Fodder field

    const y = sampleArtLabTerrainHeight(x, z);
    const sc = 0.72 + rng() * 0.72;
    const list = rng() > 0.84 ? flowerMatrices : grassMatrices;

    // Crossed billboard tuft (2 perpendicular cards for crisp 360° orbit fullness!)
    for (let c = 0; c < 2; c++) {
      dummy.position.set(x, y - 0.04, z);
      dummy.rotation.set(0, rng() * Math.PI + c * (Math.PI / 2), 0);
      dummy.scale.set(sc, sc * (0.85 + rng() * 0.35), sc);
      dummy.updateMatrix();
      list.push(dummy.matrix.clone());
    }
  }

  // Lush tall Napier green fodder rows inside the fertile black-soil field (9.2, 7.4)
  const fodderMatrices: THREE.Matrix4[] = [];
  for (let rz = -2.4; rz <= 2.4; rz += 1.2) {
    for (let cx = -3.4; cx <= 3.4; cx += 0.85) {
      const fx = 9.2 + cx + (rng() - 0.5) * 0.14;
      const fz = 7.4 + rz + (rng() - 0.5) * 0.14;
      const fy = sampleArtLabTerrainHeight(fx, fz);
      for (let c = 0; c < 2; c++) {
        dummy.position.set(fx, fy - 0.02, fz);
        dummy.rotation.set(0, c * (Math.PI / 2) + 0.3, 0);
        dummy.scale.set(1.05, 1.55 + rng() * 0.35, 1.05);
        dummy.updateMatrix();
        fodderMatrices.push(dummy.matrix.clone());
      }
    }
  }

  const addInstanced = (mats: THREE.Matrix4[], mat: THREE.Material, tint: string) => {
    if (!mats.length) return;
    const inst = new THREE.InstancedMesh(geo, mat, mats.length);
    const col = new THREE.Color(tint);
    for (let i = 0; i < mats.length; i++) {
      inst.setMatrixAt(i, mats[i]);
      inst.setColorAt(i, col.clone().offsetHSL((rng() - 0.5) * 0.03, 0, (rng() - 0.5) * 0.08));
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.receiveShadow = true;
    group.add(inst);
  };

  addInstanced(grassMatrices, grassMat, '#a6bf75');
  addInstanced(flowerMatrices, flowerMat, '#d4dfb5');
  addInstanced(fodderMatrices, grassMat, '#7ec24f');

  // Granite pond-bank boulders
  const rockGeo = new THREE.DodecahedronGeometry(0.55, 1);
  const rockMat = new THREE.MeshStandardMaterial({ color: '#787368', roughness: 0.92, flatShading: true });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rng() * 0.25;
    // Leave landing gap along pathway edge facing east
    if (Math.cos(a) > 0.65 && Math.abs(Math.sin(a)) < 0.45) continue;
    const rx = POND_CENTER.x + Math.cos(a) * (POND_RADIUS.rx * (0.94 + rng() * 0.14));
    const rz = POND_CENTER.z + Math.sin(a) * (POND_RADIUS.rz * (0.94 + rng() * 0.14));
    const ry = sampleArtLabTerrainHeight(rx, rz);
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.position.set(rx, ry + 0.05, rz);
    rock.scale.set(0.65 + rng() * 0.95, 0.35 + rng() * 0.45, 0.6 + rng() * 0.8);
    rock.rotation.set(rng() * 0.4, rng() * Math.PI, rng() * 0.4);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }

  return { group, grassMats: [grassMat, flowerMat] };
}
