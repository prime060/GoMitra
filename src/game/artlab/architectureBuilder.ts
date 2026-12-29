import * as THREE from 'three';
import {
  createGraniteTextures,
  createKolamTexture,
  createTerracottaTextures,
} from './proceduralTextures';

export interface MandirBuild {
  group: THREE.Group;
  bellPivot: THREE.Group;
  deepamLight: THREE.PointLight;
  flameMeshes: THREE.Mesh[];
}

export interface WellBuild {
  group: THREE.Group;
  bucketGroup: THREE.Group;
  ropeMesh: THREE.Mesh;
}

/** Detailed South Indian Dravidian Stone Mandir with carved mandapa, glowing deepams, kolam & Tulasi Vrindavana. */
export function buildMandir(): MandirBuild {
  const group = new THREE.Group();
  group.name = 'ArtLab_Dravidian_Mandir';

  const granite = createGraniteTextures(2, 2);
  const stoneMat = new THREE.MeshStandardMaterial({
    map: granite.map,
    normalMap: granite.normalMap,
    roughnessMap: granite.roughnessMap,
    roughness: 0.9,
  });
  const darkStoneMat = new THREE.MeshStandardMaterial({
    map: granite.map,
    normalMap: granite.normalMap,
    color: '#9e978b',
    roughness: 0.92,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d99b26',
    metalness: 0.85,
    roughness: 0.28,
    emissive: '#5a3a08',
    emissiveIntensity: 0.18,
  });
  const flameMat = new THREE.MeshBasicMaterial({ color: '#ffcf6b' });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#4d2e1b', roughness: 0.85 });

  // Stepped Adhishthana plinth
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.45, 7.6), darkStoneMat);
  plinth1.position.set(0, 0.225, 0.2);
  plinth1.castShadow = true;
  plinth1.receiveShadow = true;
  group.add(plinth1);

  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.35, 6.8), stoneMat);
  plinth2.position.set(0, 0.62, 0.1);
  plinth2.castShadow = true;
  plinth2.receiveShadow = true;
  group.add(plinth2);

  // Carved stone steps facing +Z toward the village pathway
  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.4 + i * 0.2, 0.22, 0.55), stoneMat);
    step.position.set(0, 0.12 + (2 - i) * 0.22, 3.6 + i * 0.45);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  // Subtle rice-flour Kolam drawn cleanly at the temple step threshold
  const kolam = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 2.2),
    new THREE.MeshBasicMaterial({ map: createKolamTexture(), transparent: true, depthWrite: false })
  );
  kolam.rotation.x = -Math.PI / 2;
  kolam.position.set(0, 0.04, 5.75);
  group.add(kolam);

  // Garbhagriha (inner sanctum walls) with dark sacred recess
  const sanctum = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.1, 3.8), stoneMat);
  sanctum.position.set(0, 2.34, -0.95);
  sanctum.castShadow = true;
  sanctum.receiveShadow = true;
  group.add(sanctum);

  const doorwayFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.3, 0.25), darkStoneMat);
  doorwayFrame.position.set(0, 1.95, 0.98);
  group.add(doorwayFrame);

  const sanctumVoid = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 1.95, 0.15),
    new THREE.MeshStandardMaterial({ color: '#1a110a', roughness: 1 })
  );
  sanctumVoid.position.set(0, 1.82, 1.06);
  group.add(sanctumVoid);

  // Mandapa pillared front porch (4 carved stone columns w/ bases & capitals)
  const pillarCoords = [
    [-2.1, 2.7],
    [2.1, 2.7],
    [-2.1, 1.25],
    [2.1, 1.25],
  ];
  for (const [px, pz] of pillarCoords) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.35, 0.62), darkStoneMat);
    base.position.set(px, 0.96, pz);
    group.add(base);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.35, 0.42), stoneMat);
    shaft.position.set(px, 2.3, pz);
    shaft.castShadow = true;
    group.add(shaft);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.24, 0.7), darkStoneMat);
    cap.position.set(px, 3.55, pz);
    group.add(cap);
  }

  // Porch flat cornice roof slab
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 3.2), darkStoneMat);
  porchRoof.position.set(0, 3.82, 1.75);
  porchRoof.castShadow = true;
  porchRoof.receiveShadow = true;
  group.add(porchRoof);

  // Tiered Dravidian Vimana tower rising above Garbhagriha
  const tiers = [
    { w: 4.8, d: 4.2, h: 0.48, y: 4.02 },
    { w: 3.9, d: 3.4, h: 0.95, y: 4.72 },
    { w: 4.15, d: 3.65, h: 0.3, y: 5.32 },
    { w: 2.95, d: 2.6, h: 0.85, y: 5.88 },
    { w: 3.15, d: 2.8, h: 0.24, y: 6.42 },
    { w: 1.95, d: 1.8, h: 0.65, y: 6.84 },
  ];
  for (const t of tiers) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), stoneMat);
    m.position.set(0, t.y, -0.95);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  // Domed Shikhara crown + Brass Kalasha finial
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 1.12, 0.88, 8), darkStoneMat);
  dome.position.set(0, 7.58, -0.95);
  dome.castShadow = true;
  group.add(dome);

  const kalasha = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.22, 0.14),
    new THREE.Vector2(0.28, 0.34),
    new THREE.Vector2(0.14, 0.56),
    new THREE.Vector2(0.09, 0.72),
    new THREE.Vector2(0.02, 0.94),
  ], 12), brassMat);
  kalasha.position.set(0, 8.0, -0.95);
  group.add(kalasha);

  // Hanging Brass Temple Bell inside the Mandapa
  const bellPivot = new THREE.Group();
  bellPivot.position.set(0, 3.6, 2.35);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), brassMat);
  chain.position.y = -0.35;
  bellPivot.add(chain);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.24, 0.32, 12), brassMat);
  bell.position.y = -0.82;
  bellPivot.add(bell);
  group.add(bellPivot);

  // Flanking Brass Deepam Oil Lamps with warm flickering glow
  const flameMeshes: THREE.Mesh[] = [];
  for (const dx of [-1.25, 1.25]) {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.24, 0.85, 10), brassMat);
    stand.position.set(dx, 1.2, 2.9);
    stand.castShadow = true;
    group.add(stand);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.14, 10), brassMat);
    bowl.position.set(dx, 1.66, 2.9);
    group.add(bowl);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 6), flameMat);
    flame.position.set(dx, 1.84, 2.9);
    group.add(flame);
    flameMeshes.push(flame);
  }
  const deepamLight = new THREE.PointLight('#ffbb55', 2.8, 11, 1.6);
  deepamLight.position.set(0, 2.0, 2.5);
  group.add(deepamLight);

  // Tulasi Vrindavana beside the right courtyard corner
  const tulasiGroup = new THREE.Group();
  tulasiGroup.position.set(4.1, 0, 2.4);
  const tBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.3, 1.15), darkStoneMat);
  tBase.position.y = 0.15;
  tBase.castShadow = true;
  tBase.receiveShadow = true;
  tulasiGroup.add(tBase);
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.85, 0.82), stoneMat);
  tBody.position.y = 0.7;
  tBody.castShadow = true;
  tulasiGroup.add(tBody);
  const tSoil = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.68), woodMat);
  tSoil.position.y = 1.16;
  tulasiGroup.add(tSoil);
  const tPlantMat = new THREE.MeshStandardMaterial({ color: '#457c2d', roughness: 0.85 });
  for (let i = 0; i < 7; i++) {
    const sprig = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 5), tPlantMat);
    const a = (i / 7) * Math.PI * 2;
    sprig.position.set(Math.cos(a) * 0.16, 1.42 + (i % 2) * 0.08, Math.sin(a) * 0.16);
    sprig.rotation.set((i % 2 === 0 ? 1 : -1) * 0.18, a, 0.12);
    tulasiGroup.add(sprig);
  }
  group.add(tulasiGroup);

  return { group, bellPivot, deepamLight, flameMeshes };
}

/** Open-sided traditional tiled-roof Goshala with teak rafters, manger, hay, water trough, lantern & pots. */
export function buildGoshala(): { group: THREE.Group; roofGroup: THREE.Group } {
  const group = new THREE.Group();
  group.name = 'ArtLab_Traditional_Goshala';

  const tileTex = createTerracottaTextures(4, 2);
  const granite = createGraniteTextures(3, 2);

  const plinthMat = new THREE.MeshStandardMaterial({
    map: granite.map,
    normalMap: granite.normalMap,
    roughnessMap: granite.roughnessMap,
    roughness: 0.9,
  });
  const tileMat = new THREE.MeshStandardMaterial({
    map: tileTex.map,
    normalMap: tileTex.normalMap,
    roughnessMap: tileTex.roughnessMap,
    roughness: 0.84,
  });
  const teakMat = new THREE.MeshStandardMaterial({ color: '#4b2f1c', roughness: 0.85 });
  const mudWallMat = new THREE.MeshStandardMaterial({ color: '#d8b98a', roughness: 0.96 });
  const hayMat = new THREE.MeshStandardMaterial({ color: '#c8a346', roughness: 0.96 });
  const greenFodderMat = new THREE.MeshStandardMaterial({ color: '#5d912f', roughness: 0.9 });
  const potMat = new THREE.MeshStandardMaterial({ color: '#9c4c28', roughness: 0.78 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d99b26', metalness: 0.8, roughness: 0.3 });

  // Stone base plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.4, 5.6), plinthMat);
  plinth.position.y = 0.2;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Rear half-height mud-plaster limewashed wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.35, 0.34), mudWallMat);
  backWall.position.set(0, 1.55, -2.42);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  group.add(backWall);

  // 8 carved teak timber pillars with dressed stone bases
  for (const px of [-4.0, -1.35, 1.35, 4.0]) {
    for (const pz of [-2.2, 2.2]) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.42), plinthMat);
      base.position.set(px, 0.52, pz);
      group.add(base);
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.65, 0.24), teakMat);
      col.position.set(px, 1.95, pz);
      col.castShadow = true;
      group.add(col);
      // Corbel bracket
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 0.22), teakMat);
      br.position.set(px, 3.12, pz);
      group.add(br);
    }
  }

  // Timber eaves beams
  for (const pz of [-2.2, 2.2]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.22, 0.24), teakMat);
    beam.position.set(0, 3.28, pz);
    beam.castShadow = true;
    group.add(beam);
  }

  // Roof group (auto-hides smoothly when stepping inside Goshala!)
  const roofGroup = new THREE.Group();
  roofGroup.name = 'goshala__roof';
  const slopeGeo = new THREE.BoxGeometry(10.3, 0.16, 4.05);
  const frontSlope = new THREE.Mesh(slopeGeo, tileMat);
  frontSlope.position.set(0, 4.02, 1.72);
  frontSlope.rotation.x = 0.44;
  frontSlope.castShadow = true;
  frontSlope.receiveShadow = true;
  roofGroup.add(frontSlope);

  const backSlope = new THREE.Mesh(slopeGeo, tileMat);
  backSlope.position.set(0, 4.02, -1.72);
  backSlope.rotation.x = -0.44;
  backSlope.castShadow = true;
  backSlope.receiveShadow = true;
  roofGroup.add(backSlope);

  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 10.4, 8), new THREE.MeshStandardMaterial({ color: '#7a2f1a', roughness: 0.85 }));
  ridge.rotation.z = Math.PI / 2;
  ridge.position.set(0, 4.92, 0);
  ridge.castShadow = true;
  roofGroup.add(ridge);

  // Exposed wooden rafters under the eaves
  for (let rx = -4.2; rx <= 4.2; rx += 1.05) {
    const rafterF = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 3.85), teakMat);
    rafterF.position.set(rx, 3.9, 1.72);
    rafterF.rotation.x = 0.44;
    roofGroup.add(rafterF);
  }
  group.add(roofGroup);

  // Golden dry-hay bedding bays
  for (const bx of [-2.4, 1.4]) {
    const hay = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.0), hayMat);
    hay.position.set(bx, 0.46, -0.7);
    hay.receiveShadow = true;
    group.add(hay);
  }

  // Wooden feeding manger brimming with green Napier fodder outside front-left
  const manger = new THREE.Group();
  manger.position.set(-2.3, 0.4, 3.15);
  const mBox = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 0.95), teakMat);
  mBox.position.y = 0.32;
  mBox.castShadow = true;
  mBox.receiveShadow = true;
  manger.add(mBox);
  const fodder = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.25, 0.72), greenFodderMat);
  fodder.position.y = 0.68;
  manger.add(fodder);
  group.add(manger);

  // Granite water trough filled with crisp water outside front-right
  const trough = new THREE.Group();
  trough.position.set(2.4, 0.05, 3.15);
  const tWall = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.62, 1.05), plinthMat);
  tWall.position.y = 0.31;
  tWall.castShadow = true;
  tWall.receiveShadow = true;
  trough.add(tWall);
  const tWater = new THREE.Mesh(
    new THREE.PlaneGeometry(1.98, 0.76),
    new THREE.MeshStandardMaterial({ color: '#3b8c91', roughness: 0.15, metalness: 0.25 })
  );
  tWater.rotation.x = -Math.PI / 2;
  tWater.position.y = 0.64;
  trough.add(tWater);
  group.add(trough);

  // Terracotta earthen milk pots & hanging warm brass lantern
  for (const [px, pz, sc] of [[3.8, 1.4, 1.0], [4.1, 0.85, 0.75]]) {
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.28 * sc, 10, 8), potMat);
    pot.scale.y = 0.88;
    pot.position.set(px, 0.4 + 0.22 * sc, pz);
    pot.castShadow = true;
    group.add(pot);
  }
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.28, 8), brassMat);
  lantern.position.set(0, 2.75, 2.05);
  group.add(lantern);
  const gLanternLight = new THREE.PointLight('#ffcc70', 1.6, 8, 1.6);
  gLanternLight.position.set(0, 2.65, 2.05);
  group.add(gLanternLight);

  return { group, roofGroup };
}

/** Traditional stone-masonry Village Well with wooden A-frame pulley, rope & animated brass bucket. */
export function buildVillageWell(): WellBuild {
  const group = new THREE.Group();
  group.name = 'ArtLab_Village_Well';

  const granite = createGraniteTextures(3, 1);
  const stoneMat = new THREE.MeshStandardMaterial({
    map: granite.map,
    normalMap: granite.normalMap,
    roughnessMap: granite.roughnessMap,
    roughness: 0.86,
  });
  const teakMat = new THREE.MeshStandardMaterial({ color: '#4c301d', roughness: 0.85 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: '#b5945d', roughness: 0.96 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d49a2a', metalness: 0.8, roughness: 0.3 });

  // Wet stone apron slab
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.15, 0.14, 18), stoneMat);
  apron.position.y = 0.06;
  apron.receiveShadow = true;
  group.add(apron);

  // Curved masonry parapet ring
  const wallOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.24, 0.96, 18, 1, true), stoneMat);
  wallOuter.position.y = 0.56;
  wallOuter.castShadow = true;
  wallOuter.receiveShadow = true;
  group.add(wallOuter);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.16, 8, 22), stoneMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.02;
  rim.castShadow = true;
  group.add(rim);

  // Deep reflective water mirror inside well
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(1.0, 20),
    new THREE.MeshStandardMaterial({ color: '#1b474f', roughness: 0.12, metalness: 0.35 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.58;
  group.add(water);

  // Timber A-frame pulley structure
  for (const sx of [-1.08, 1.08]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 0.18), teakMat);
    post.position.set(sx, 1.48, 0);
    post.castShadow = true;
    group.add(post);
  }
  const cross = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.18, 0.2), teakMat);
  cross.position.set(0, 2.66, 0);
  cross.castShadow = true;
  group.add(cross);

  const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 12), teakMat);
  pulley.rotation.x = Math.PI / 2;
  pulley.position.set(0, 2.42, 0);
  group.add(pulley);

  // Hanging rope & brass bucket group (animated vertically during "Draw Water"!)
  const ropeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 6), ropeMat);
  ropeMesh.position.set(0, 1.82, 0);
  group.add(ropeMesh);

  const bucketGroup = new THREE.Group();
  bucketGroup.position.set(0, 1.22, 0);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.28, 12), brassMat);
  bucket.castShadow = true;
  bucketGroup.add(bucket);
  group.add(bucketGroup);

  return { group, bucketGroup, ropeMesh };
}
