// Mode A/C/D: Procedural Low-Poly Floating Diorama Stage Engine
// Zero tabletop plinth; floats inside a live atmospheric Sky Dome + Starfield.
// Supports smooth Day/Night lighting, Auto-Orbit, Event intensity (e.g. Eruption),
// and deterministic frame-accurate rendering for video/poster pipelines.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createSkyDome } from 'papercraft/lowpoly-kit.js';
import { DIORAMA_META, CAMERA_VIEWS, ATMOSPHERE_PRESETS } from './diorama-data.example.js';
import { buildLowPolyDiorama } from './diorama-builder.example.js';

export async function createLowPolyStage({
  container,
  meta = DIORAMA_META,
  views = CAMERA_VIEWS,
  presets = ATMOSPHERE_PRESETS,
  builder = buildLowPolyDiorama,
  onStateChange,
} = {}) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = presets.day.exposure ?? 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const fogDayCol = new THREE.Color(presets.day.fogColor);
  const fogNightCol = new THREE.Color(presets.night.fogColor);
  scene.fog = new THREE.FogExp2(presets.day.fogColor, presets.day.fogDensity);

  const sky = createSkyDome(scene, {
    dayTop: presets.day.skyTop,
    dayMid: presets.day.skyMid,
    dayHorizon: presets.day.skyHorizon,
    nightTop: presets.night.skyTop,
    nightMid: presets.night.skyMid,
    nightHorizon: presets.night.skyHorizon,
  });

  const initView = views[0] || { pos: [19.5, 14.5, 19.5], target: [0, 0.8, 0], fov: 35 };
  const camera = new THREE.PerspectiveCamera(
    initView.fov || 35,
    (container.clientWidth || 1280) / Math.max(1, container.clientHeight || 720),
    0.2,
    260,
  );
  camera.position.set(...initView.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 10;
  controls.maxDistance = 48;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minPolarAngle = 0.16;
  controls.autoRotate = Boolean(meta.defaultOrbit);
  controls.autoRotateSpeed = 0.85;
  controls.target.set(...initView.target);
  controls.update();

  // Dynamic Day/Night Lights
  const hemiLight = new THREE.HemisphereLight(presets.day.hemiSky, presets.day.hemiGround, presets.day.hemiInt);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(presets.day.sunColor, presets.day.sunInt);
  sunLight.position.set(...presets.day.sunPos);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 75;
  sunLight.shadow.camera.left = -16;
  sunLight.shadow.camera.right = 16;
  sunLight.shadow.camera.top = 16;
  sunLight.shadow.camera.bottom = -16;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(presets.day.fillColor, presets.day.fillInt);
  fillLight.position.set(-16, 10, -14);
  scene.add(fillLight);

  // Build user low-poly floating diorama
  const diorama = await builder({ scene, renderer, camera });
  scene.add(diorama.root);

  // Live Atmosphere & Event State
  const cDayHemiSky = new THREE.Color(presets.day.hemiSky);
  const cNightHemiSky = new THREE.Color(presets.night.hemiSky);
  const cDayHemiGnd = new THREE.Color(presets.day.hemiGround);
  const cNightHemiGnd = new THREE.Color(presets.night.hemiGround);
  const cDaySun = new THREE.Color(presets.day.sunColor);
  const cNightSun = new THREE.Color(presets.night.sunColor);
  const cDayFill = new THREE.Color(presets.day.fillColor);
  const cNightFill = new THREE.Color(presets.night.fillColor);
  const vDaySunPos = new THREE.Vector3(...presets.day.sunPos);
  const vNightSunPos = new THREE.Vector3(...presets.night.sunPos);

  let targetNight = meta.defaultNight ? 1 : 0;
  let nightMix = targetNight;
  let targetEvent = 0;
  let eventIntensity = 0;
  let simTime = 0;
  let manualRender = false;
  let lastWall = performance.now() / 1000;

  function applyAtmosphere(nm, ev) {
    sky.setNightMix(nm);
    scene.fog.color.lerpColors(fogDayCol, fogNightCol, nm);
    scene.fog.density = THREE.MathUtils.lerp(presets.day.fogDensity, presets.night.fogDensity, nm);

    hemiLight.color.lerpColors(cDayHemiSky, cNightHemiSky, nm);
    hemiLight.groundColor.lerpColors(cDayHemiGnd, cNightHemiGnd, nm);
    hemiLight.intensity = THREE.MathUtils.lerp(presets.day.hemiInt, presets.night.hemiInt, nm);

    sunLight.color.lerpColors(cDaySun, cNightSun, nm);
    sunLight.intensity = THREE.MathUtils.lerp(presets.day.sunInt, presets.night.sunInt, nm);
    sunLight.position.lerpVectors(vDaySunPos, vNightSunPos, nm);

    fillLight.color.lerpColors(cDayFill, cNightFill, nm);
    fillLight.intensity = THREE.MathUtils.lerp(presets.day.fillInt, presets.night.fillInt, nm);

    renderer.toneMappingExposure = THREE.MathUtils.lerp(presets.day.exposure ?? 1.08, presets.night.exposure ?? 1.14, nm) + ev * 0.08;
  }
  applyAtmosphere(nightMix, eventIntensity);

  function renderFrame() {
    renderer.render(scene, camera);
  }

  function tick() {
    requestAnimationFrame(tick);
    if (manualRender) return;
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, Math.max(0.001, now - lastWall));
    lastWall = now;
    simTime += dt;

    // Smooth interactive transitions
    nightMix += (targetNight - nightMix) * Math.min(1, dt * 2.8);
    eventIntensity += (targetEvent - eventIntensity) * Math.min(1, dt * 3.2);

    applyAtmosphere(nightMix, eventIntensity);
    sky.update(simTime);
    diorama.update(simTime, { nightMix, eventIntensity });
    controls.update();
    renderFrame();
  }
  tick();

  window.addEventListener('resize', () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderFrame();
  });

  const api = {
    mode: 'lowpoly',
    craftStyle: 'lowpoly',
    meta,
    views,
    setNight(isNight) {
      targetNight = isNight ? 1 : 0;
      onStateChange?.({ isNight: Boolean(isNight), autoOrbit: controls.autoRotate, eventActive: targetEvent > 0.5 });
    },
    setNightMix(v) {
      nightMix = Math.max(0, Math.min(1, Number(v) || 0));
      targetNight = nightMix;
      applyAtmosphere(nightMix, eventIntensity);
    },
    setEventActive(active) {
      targetEvent = active ? 1 : 0;
      onStateChange?.({ isNight: targetNight > 0.5, autoOrbit: controls.autoRotate, eventActive: Boolean(active) });
    },
    setEventIntensity(v) {
      eventIntensity = Math.max(0, Math.min(1, Number(v) || 0));
      targetEvent = eventIntensity;
      applyAtmosphere(nightMix, eventIntensity);
    },
    setAutoOrbit(enabled) {
      controls.autoRotate = Boolean(enabled);
      onStateChange?.({ isNight: targetNight > 0.5, autoOrbit: controls.autoRotate, eventActive: targetEvent > 0.5 });
    },
    setCamera(pos, target) {
      camera.position.set(pos[0], pos[1], pos[2]);
      if (target) controls.target.set(target[0], target[1], target[2]);
      controls.update();
      renderFrame();
    },
    setCameraFov(fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
      renderFrame();
    },
    renderAtTime(sec) {
      manualRender = true;
      controls.autoRotate = false;
      simTime = sec;
      applyAtmosphere(nightMix, eventIntensity);
      sky.update(sec);
      diorama.update(sec, { nightMix, eventIntensity });
      renderFrame();
    },
    getRenderer: () => renderer,
    getScene: () => scene,
    getCamera: () => camera,
  };

  window.__SCENE__ = api;
  window.__STAGE__ = api;
  return api;
}
