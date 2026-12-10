// Ixkanil — The Ember Caldera (100% Procedural Three.js Low-Poly Diorama)
// No external models, everything built from code:
// cutaway basalt island with magma veins, terraced ring city, grand arch & stair,
// sunken arena, market awnings, totems, sacred flame, lava channels, thermal spring,
// palms, drifting low-poly clouds, deterministic smoke plume & embers.
import * as THREE from 'three';
import {
  createRng,
  lowPolyMat,
  createCutawayIsland,
  createLavaFlowTexture,
  createSpringPoolTexture,
  createLowPolyHouse,
  createLowPolyPalm,
  createCloudRing,
  createDeterministicPlume,
  createDeterministicEmbers,
  createSacredFlame,
} from 'papercraft/lowpoly-kit.js';

export async function buildLowPolyDiorama({ scene }) {
  const root = new THREE.Group();
  root.name = 'ixkanil_ember_caldera';
  const rng = createRng(202605);

  // 1. Floating Cutaway Basalt Island Base with glowing magma veins
  const island = createCutawayIsland({
    width: 18.6,
    depth: 18.6,
    thickness: 5.8,
    columnRadius: 0.62,
    seed: 108,
  });
  root.add(island.group);

  // 2. Three-tier Concentric Caldera Terraces (outer rim -> mid terrace -> arena wall)
  const terraceColors = ['#4d3d37', '#5e4b42', '#735c4f'];
  const outerPlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(6.75, 7.15, 0.72, 24),
    lowPolyMat(terraceColors[0], { roughness: 0.92 }),
  );
  outerPlinth.position.y = 0.36;
  outerPlinth.castShadow = true;
  outerPlinth.receiveShadow = true;
  root.add(outerPlinth);

  const midPlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(4.95, 5.25, 0.78, 24),
    lowPolyMat(terraceColors[1], { roughness: 0.9 }),
  );
  midPlinth.position.y = 1.05;
  midPlinth.castShadow = true;
  midPlinth.receiveShadow = true;
  root.add(midPlinth);

  // Arena circular perimeter wall + sunken volcanic stone floor
  const arenaFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(3.05, 3.05, 0.25, 20),
    lowPolyMat('#8d4732', { roughness: 0.88 }),
  );
  arenaFloor.position.y = 1.32;
  arenaFloor.receiveShadow = true;
  root.add(arenaFloor);

  // Inner glowing lava moat ring inside the arena
  const lavaTex = createLavaFlowTexture({ size: 512, seed: 311 });
  lavaTex.repeat.set(2, 2);
  const lavaMat = new THREE.MeshStandardMaterial({
    map: lavaTex,
    emissive: new THREE.Color('#ff6a14'),
    emissiveMap: lavaTex,
    emissiveIntensity: 1.9,
    roughness: 0.45,
    flatShading: true,
  });

  const arenaLavaRing = new THREE.Mesh(
    new THREE.RingGeometry(1.55, 2.05, 20),
    lavaMat,
  );
  arenaLavaRing.rotation.x = -Math.PI * 0.5;
  arenaLavaRing.position.y = 1.46;
  root.add(arenaLavaRing);

  // Stepped stone arena seating ring (segmented blocks leaving gate opening)
  const wallMat = lowPolyMat('#9c7b63', { roughness: 0.88 });
  const trimRedMat = lowPolyMat('#b63c2e', { roughness: 0.84 });
  const ringSegs = 24;
  for (let i = 0; i < ringSegs; i++) {
    const ang = (i / ringSegs) * Math.PI * 2;
    // Leave opening for Grand Arch Gate at angle ~ -Math.PI * 0.25
    const diffGate = Math.abs(Math.atan2(Math.sin(ang + Math.PI * 0.25), Math.cos(ang + Math.PI * 0.25)));
    if (diffGate < 0.22) continue;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.52), wallMat);
    seg.position.set(Math.cos(ang) * 3.15, 1.68, Math.sin(ang) * 3.15);
    seg.rotation.y = -ang + Math.PI * 0.5;
    seg.castShadow = true;
    seg.receiveShadow = true;
    root.add(seg);

    // Inner striped market awning facing the arena
    if (i % 2 === 0) {
      const awG = new THREE.Group();
      for (let s = 0; s < 4; s++) {
        const st = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 0.05, 0.62),
          lowPolyMat(s % 2 === 0 ? (i % 4 === 0 ? '#c83b2e' : '#259786') : '#f4ead8'),
        );
        st.position.set((s - 1.5) * 0.23, 0, 0);
        awG.add(st);
      }
      awG.position.set(Math.cos(ang) * 2.68, 1.88, Math.sin(ang) * 2.68);
      awG.rotation.y = -ang + Math.PI * 0.5;
      awG.rotation.x = 0.22;
      root.add(awG);
    }
  }

  // 3. Central Stepped Pyramid Altar + Sacred Flame
  const altarGroup = new THREE.Group();
  const tiers = [
    { r: 1.25, h: 0.34, y: 1.58, col: '#5c463c' },
    { r: 0.92, h: 0.32, y: 1.90, col: '#745848' },
    { r: 0.62, h: 0.30, y: 2.20, col: '#9a6e4c' },
  ];
  for (const ti of tiers) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(ti.r * 0.85, ti.r, ti.h, 8), lowPolyMat(ti.col));
    m.position.y = ti.y;
    m.castShadow = true;
    m.receiveShadow = true;
    altarGroup.add(m);
  }
  root.add(altarGroup);

  const sacredFlame = createSacredFlame({ x: 0, y: 2.32, z: 0 });
  root.add(sacredFlame.group);

  // Carved Stone Totems standing guard around the sacred arena
  const totemAngles = [0.4, 1.5, 2.7, 3.85, 5.05];
  for (const ang of totemAngles) {
    const tg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.38), lowPolyMat('#6f5b52'));
    base.position.y = 0.48;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.44), lowPolyMat('#b64230'));
    head.position.y = 1.08;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.22), lowPolyMat('#e2a83e'));
    crown.position.y = 1.32;
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.06), new THREE.MeshBasicMaterial({ color: '#ffdf78' }));
    eyeL.position.set(-0.1, 1.1, 0.22);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.1;
    tg.add(base, head, crown, eyeL, eyeR);
    tg.position.set(Math.cos(ang) * 2.22, 1.44, Math.sin(ang) * 2.22);
    tg.rotation.y = -ang - Math.PI * 0.5;
    tg.castShadow = true;
    root.add(tg);
  }

  // 4. Grand Ceremonial Arch Gate & Wide Stone Staircase (signature landmark)
  const gateAng = -Math.PI * 0.25;
  const gateGroup = new THREE.Group();
  gateGroup.rotation.y = -gateAng + Math.PI * 0.5;

  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.15, 0.72), lowPolyMat('#e2c9a6'));
  pillarL.position.set(-1.15, 2.45, 0);
  const pillarR = pillarL.clone();
  pillarR.position.x = 1.15;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.55, 0.85), lowPolyMat('#d6a042'));
  lintel.position.set(0, 3.65, 0);
  const crest1 = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.42, 0.74), lowPolyMat('#289c8a'));
  crest1.position.set(0, 4.10, 0);
  const crest2 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.38, 0.62), lowPolyMat('#c94032'));
  crest2.position.set(0, 4.46, 0);
  const archTrim = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.18, 0.88), trimRedMat);
  archTrim.position.set(0, 3.32, 0);
  gateGroup.add(pillarL, pillarR, lintel, crest1, crest2, archTrim);
  gateGroup.position.set(Math.cos(gateAng) * 4.5, 0, Math.sin(gateAng) * 4.5);
  gateGroup.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  root.add(gateGroup);

  // Grand exterior staircase descending to the island deck (opposite/front flank)
  const stairAng = Math.PI * 0.25;
  const stairG = new THREE.Group();
  for (let s = 0; s < 8; s++) {
    const stepM = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.14, 0.36),
      lowPolyMat(s % 2 === 0 ? '#a8927c' : '#96806c'),
    );
    stepM.position.set(0, 0.76 - s * 0.10, s * 0.28);
    stepM.castShadow = true;
    stepM.receiveShadow = true;
    stairG.add(stepM);
  }
  // Balustrades
  for (const side of [-1.25, 1.25]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.45, 2.35), lowPolyMat('#7a6556'));
    rail.position.set(side, 0.56, 1.0);
    rail.rotation.x = 0.34;
    rail.castShadow = true;
    stairG.add(rail);
  }
  stairG.position.set(Math.cos(stairAng) * 6.85, 0, Math.sin(stairAng) * 6.85);
  stairG.rotation.y = -stairAng + Math.PI * 0.5;
  root.add(stairG);

  // 5. Dense Concentric Terraced City Houses (with 3 staggered night-window material groups)
  const windowMats = [0, 1, 2].map(() => new THREE.MeshStandardMaterial({
    color: '#2b1d1b',
    emissive: new THREE.Color('#ffbe52'),
    emissiveIntensity: 0.0,
    roughness: 0.5,
  }));

  const wallPalette = ['#ead3b6', '#dfbf9b', '#c96f53', '#b84233', '#e4d5c3', '#d49d6a'];
  const roofPalette = ['#239683', '#b8392d', '#d99936', '#2c7e7c', '#9e322a', '#cf7732'];
  const trimPalette = ['#e0a643', '#279582', '#c84232', '#f2e4cc'];

  // Inner Terrace Ring (18 buildings)
  const innerCount = 18;
  for (let i = 0; i < innerCount; i++) {
    const ang = (i / innerCount) * Math.PI * 2 + 0.08;
    const diffGate = Math.abs(Math.atan2(Math.sin(ang - gateAng), Math.cos(ang - gateAng)));
    if (diffGate < 0.30) continue;
    const r = 4.18 + (rng() - 0.5) * 0.24;
    const house = createLowPolyHouse({
      w: 0.88 + rng() * 0.36,
      h: 0.85 + rng() * 0.55,
      d: 0.82 + rng() * 0.28,
      wallColor: wallPalette[Math.floor(rng() * wallPalette.length)],
      roofColor: roofPalette[Math.floor(rng() * roofPalette.length)],
      trimColor: trimPalette[Math.floor(rng() * trimPalette.length)],
      windowMat: windowMats[i % 3],
      stripedAwning: rng() < 0.34,
      hasBrazier: rng() < 0.28,
      rng,
    });
    house.position.set(Math.cos(ang) * r, 1.43, Math.sin(ang) * r);
    house.rotation.y = -ang + Math.PI * 0.5 + (rng() - 0.5) * 0.14;
    root.add(house);
  }

  // Outer Terrace Ring (28 buildings)
  const outerCount = 28;
  const lavaAng = Math.PI * 0.02;
  for (let i = 0; i < outerCount; i++) {
    const ang = (i / outerCount) * Math.PI * 2;
    const diffStair = Math.abs(Math.atan2(Math.sin(ang - stairAng), Math.cos(ang - stairAng)));
    const diffLava = Math.abs(Math.atan2(Math.sin(ang - lavaAng), Math.cos(ang - lavaAng)));
    if (diffStair < 0.24 || diffLava < 0.16) continue;
    const r = 5.95 + (rng() - 0.5) * 0.38;
    const house = createLowPolyHouse({
      w: 0.92 + rng() * 0.42,
      h: 0.78 + rng() * 0.62,
      d: 0.85 + rng() * 0.32,
      wallColor: wallPalette[Math.floor(rng() * wallPalette.length)],
      roofColor: roofPalette[Math.floor(rng() * roofPalette.length)],
      trimColor: trimPalette[Math.floor(rng() * trimPalette.length)],
      windowMat: windowMats[(i + 1) % 3],
      stripedAwning: rng() < 0.26,
      hasBrazier: rng() < 0.22,
      rng,
    });
    house.position.set(Math.cos(ang) * r, 0.72, Math.sin(ang) * r);
    house.rotation.y = -ang + Math.PI * 0.5 + (rng() - 0.5) * 0.18;
    root.add(house);
  }

  // 6. Winding Glowing Lava Channels & Cliffside Magma Waterfall (organic TubeGeometry)
  const lavaChannelGroup = new THREE.Group();
  const lavaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(Math.cos(lavaAng) * 4.9, 0.78, Math.sin(lavaAng) * 4.9),
    new THREE.Vector3(Math.cos(lavaAng + 0.08) * 6.5, 0.70, Math.sin(lavaAng + 0.08) * 6.5),
    new THREE.Vector3(Math.cos(lavaAng - 0.04) * 7.2, 0.14, Math.sin(lavaAng - 0.04) * 7.2),
    new THREE.Vector3(Math.cos(lavaAng + 0.09) * 8.2, 0.08, Math.sin(lavaAng + 0.09) * 8.2),
    new THREE.Vector3(Math.cos(lavaAng + 0.03) * 9.32, 0.04, Math.sin(lavaAng + 0.03) * 9.32),
    new THREE.Vector3(Math.cos(lavaAng + 0.03) * 9.40, -3.2, Math.sin(lavaAng + 0.03) * 9.40),
  ]);
  const lavaStreamMesh = new THREE.Mesh(new THREE.TubeGeometry(lavaCurve, 28, 0.36, 5, false), lavaMat);
  lavaStreamMesh.scale.set(1, 0.55, 1);
  lavaChannelGroup.add(lavaStreamMesh);

  // Dark volcanic crust rocks edging the lava river
  for (let i = 0; i < 12; i++) {
    const pt = lavaCurve.getPoint(0.22 + (i / 12) * 0.62);
    const side = i % 2 === 0 ? 1 : -1;
    const bank = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24 + rng() * 0.18, 0),
      lowPolyMat('#2c2123'),
    );
    bank.position.set(pt.x + side * 0.55, Math.max(0.08, pt.y * 0.55), pt.z - side * 0.42);
    bank.scale.set(1.2, 0.6, 1.0);
    lavaChannelGroup.add(bank);
  }

  // Secondary lava tributary on opposite flank
  const lavaAng2 = Math.PI * 1.15;
  const tribCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(Math.cos(lavaAng2) * 6.4, 0.10, Math.sin(lavaAng2) * 6.4),
    new THREE.Vector3(Math.cos(lavaAng2 + 0.07) * 7.7, 0.08, Math.sin(lavaAng2 + 0.07) * 7.7),
    new THREE.Vector3(Math.cos(lavaAng2 - 0.03) * 9.2, 0.05, Math.sin(lavaAng2 - 0.03) * 9.2),
  ]);
  const trib = new THREE.Mesh(new THREE.TubeGeometry(tribCurve, 14, 0.28, 5, false), lavaMat);
  trib.scale.set(1, 0.5, 1);
  lavaChannelGroup.add(trib);

  const lavaLight = new THREE.PointLight('#ff7720', 4.5, 14, 1.5);
  lavaLight.position.set(Math.cos(lavaAng) * 7.8, 1.1, Math.sin(lavaAng) * 7.8);
  lavaChannelGroup.add(lavaLight);
  root.add(lavaChannelGroup);

  // 7. Turquoise Geothermal Spring Pool (placed in front-left quadrant, clear of Grand Staircase)
  const springPos = [-5.9, 0.08, 5.9];
  const springTex = createSpringPoolTexture({ size: 512 });
  const springMat = new THREE.MeshStandardMaterial({
    map: springTex,
    emissive: new THREE.Color('#1ce8cc'),
    emissiveMap: springTex,
    emissiveIntensity: 0.78,
    roughness: 0.18,
    metalness: 0.1,
  });
  const springPool = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.15, 0.12, 16), springMat);
  springPool.position.set(...springPos);
  springPool.scale.set(1.16, 1, 0.90);
  springPool.rotation.y = -0.35;
  root.add(springPool);

  // Rim rocks around thermal spring
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const rk = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24 + rng() * 0.20, 0),
      lowPolyMat(i % 2 === 0 ? '#4d4440' : '#3a3435'),
    );
    rk.position.set(
      springPos[0] + Math.cos(a) * (2.25 * 1.10),
      0.11 + rng() * 0.07,
      springPos[2] + Math.sin(a) * (2.05 * 0.90),
    );
    rk.scale.set(1.2, 0.65, 1.0);
    rk.castShadow = true;
    root.add(rk);
  }
  const springLight = new THREE.PointLight('#22f0d2', 3.2, 10, 1.6);
  springLight.position.set(springPos[0], 1.1, springPos[2]);
  root.add(springLight);

  // 8. Obsidian Pillar Ruins & Palm Trees around the outer deck
  const ruinG = new THREE.Group();
  const ruinOrigin = [-6.8, 0, -6.2];
  for (let i = 0; i < 11; i++) {
    const h = 0.7 + rng() * 2.1;
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.32, h, 6),
      lowPolyMat(i % 2 === 0 ? '#5c555c' : '#464048'),
    );
    col.position.set(
      ruinOrigin[0] + (rng() - 0.5) * 3.1,
      h * 0.5,
      ruinOrigin[2] + (rng() - 0.5) * 3.1,
    );
    col.castShadow = true;
    col.receiveShadow = true;
    ruinG.add(col);
  }
  root.add(ruinG);

  const palmSpots = [
    [4.4, 7.6], [7.8, 3.8], [8.1, 7.2], [5.0, 4.3],
    [-3.2, 7.6], [-8.0, 4.2], [-8.2, 1.0], [-7.4, -3.0],
    [-2.5, -7.8], [2.4, -8.0], [6.6, -6.8], [8.0, -2.5],
    [1.2, 8.1], [-1.8, 7.6], [7.4, 0.4], [-5.8, -7.6],
  ];
  palmSpots.forEach(([px, pz], idx) => {
    const palm = createLowPolyPalm({ scale: 0.85 + rng() * 0.35, seed: 400 + idx });
    palm.position.set(px, 0.04, pz);
    palm.rotation.y = rng() * Math.PI * 2;
    root.add(palm);
  });

  // 9. Drifting Low-Poly Clouds (wide outer sky halo so clouds frame the horizon without crossing the camera)
  const clouds = createCloudRing(scene, {
    count: 5,
    radiusMin: 35.0,
    radiusMax: 44.0,
    heightMin: 8.2,
    heightMax: 13.0,
    seed: 612,
  });

  // 10. Volumetric Soft Smoke Plume & Fine Rising Embers from Sacred Flame
  const plume = createDeterministicPlume({ origin: [0, 3.1, 0], count: 78, seed: 707 });
  root.add(plume.group);

  const embers = createDeterministicEmbers({ origin: [0, 2.7, 0], count: 320, seed: 909 });
  root.add(embers.mesh);

  // Collect all rooftop brazier halo sprites for warm flicker
  const braziers = [];
  root.traverse((o) => { if (o.userData?.brazierFlame) braziers.push(o); });

  const dayWinCol = new THREE.Color('#2b1d1b');
  const nightWinCol = new THREE.Color('#ffd074');

  return {
    root,
    update(t, { nightMix = 0, eventIntensity = 0 } = {}) {
      // Subtle floating island levitation + seismic tremor during eruption
      const floatY = Math.sin(t * 0.9) * 0.12;
      const tremor = eventIntensity * 0.075;
      root.position.set(
        Math.sin(t * 43.0) * tremor,
        floatY + Math.cos(t * 51.0) * tremor * 0.6,
        Math.cos(t * 37.0) * tremor,
      );

      // Animate flowing lava UVs & vein glow pulse
      lavaTex.offset.y = -t * (0.14 + eventIntensity * 0.25);
      lavaTex.offset.x = Math.sin(t * 0.5) * 0.05;
      const magmaPulse = 1.0 + Math.sin(t * 3.8) * 0.12 + nightMix * 0.45 + eventIntensity * 1.15;
      lavaMat.emissiveIntensity = 1.65 * magmaPulse;
      for (const vm of island.veinMaterials) {
        vm.emissiveIntensity = (1.15 + nightMix * 0.72 + eventIntensity * 1.35) * (0.94 + 0.08 * Math.sin(t * 4.6));
      }
      lavaLight.intensity = 3.8 + nightMix * 3.5 + eventIntensity * 7.5;

      // Thermal spring gentle shimmer
      springMat.emissiveIntensity = 0.65 + nightMix * 0.55 + Math.sin(t * 2.4) * 0.08;
      springLight.intensity = 2.4 + nightMix * 2.6;

      // Staggered night window illumination across the 3 house groups
      windowMats.forEach((wm, idx) => {
        const thresh = idx * 0.18;
        const lit = Math.max(0, Math.min(1, (nightMix - thresh) / 0.55));
        wm.color.lerpColors(dayWinCol, nightWinCol, lit);
        wm.emissiveIntensity = lit * (2.25 + Math.sin(t * 3.0 + idx * 2.1) * 0.18);
      });

      // Rooftop brazier halo glow flicker (warmer & stronger at night)
      for (let i = 0; i < braziers.length; i++) {
        const sc = (0.78 + 0.18 * Math.sin(t * 10.5 + i * 1.7)) * (1 + nightMix * 0.45 + eventIntensity * 0.35);
        braziers[i].scale.set(sc, sc, 1);
        if (braziers[i].material) {
          braziers[i].material.opacity = Math.min(0.95, 0.55 + nightMix * 0.38 + eventIntensity * 0.15);
        }
      }

      sacredFlame.update(t, eventIntensity, nightMix);
      plume.update(t, eventIntensity, nightMix);
      embers.update(t, eventIntensity);
      clouds.setNightMix(nightMix);
      clouds.update(t);
    },
  };
}
