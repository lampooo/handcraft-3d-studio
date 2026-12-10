// Non-invasive Cinema Trailer Director Mode (?trailer=1) for any Low-Poly 3D Project
// Automatically hides UI chrome and exposes window.__TRAILER__ for 60fps 1080p/9:16
// WebGL + Web Audio capture via ego-browser, plus smooth cinematic orbit & zoom drifts.
import * as THREE from 'three';

/**
 * Attach trailer director helpers when URL contains `?trailer=1`.
 *
 * @param {object} opts
 * @param {THREE.WebGLRenderer} opts.renderer
 * @param {THREE.Camera} opts.camera
 * @param {object} opts.controls - OrbitControls instance
 * @param {object} [opts.audio] - Optional sound engine implementing unlock() & getCaptureStream()
 * @param {string[]} [opts.hideSelectors] - CSS selectors of HUD overlays to hide in cinema mode
 * @param {function} [opts.onEnableOrbit] - Optional callback to unlock free orbit before orbitReveal
 */
export function attachTrailerDirector({
  renderer,
  camera,
  controls,
  audio = null,
  hideSelectors = ['.title-overlay', '.control-bar', '.toast', '.victory-banner', '.hud-bar'],
  onEnableOrbit = null,
} = {}) {
  const params = new URLSearchParams(window.location.search);
  if (params.get('trailer') !== '1') return null;

  for (const sel of hideSelectors) {
    document.querySelectorAll(sel).forEach((el) => {
      el.style.display = 'none';
    });
  }

  let recorder = null;
  let chunks = [];

  const api = {
    startRecording(fps = 60, bitsPerSecond = 14_000_000) {
      audio?.unlock?.();
      const canvas = renderer.domElement;
      const vStream = canvas.captureStream(fps);
      const aStream = audio?.getCaptureStream?.() || null;
      const tracks = [...vStream.getVideoTracks()];
      if (aStream) tracks.push(...aStream.getAudioTracks());
      const combined = new MediaStream(tracks);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : 'video/webm';
      chunks = [];
      recorder = new MediaRecorder(combined, { mimeType: mime, videoBitsPerSecond: bitsPerSecond });
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.start(100);
      return { mime, width: canvas.width, height: canvas.height };
    },

    stopAndDownload(filename = 'clip.webm') {
      return new Promise((resolve) => {
        if (!recorder) {
          resolve(false);
          return;
        }
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          // Keep object URL alive 60s so large 60fps WebM downloads (>15MB) never abort mid-write
          setTimeout(() => {
            a.remove();
            URL.revokeObjectURL(url);
          }, 60_000);
          resolve({ size: blob.size, filename });
        };
        recorder.stop();
      });
    },

    /** Smooth cinematic camera orbit reveal around the current controls.target. */
    orbitReveal({ durationMs = 2400, deltaAzimuth = 1.25, deltaPolar = -0.08, zoomMul = 0.94 } = {}) {
      return new Promise((resolve) => {
        onEnableOrbit?.();
        if (controls) controls.enabled = true;
        const tgt = controls ? controls.target.clone() : new THREE.Vector3();
        const offset = camera.position.clone().sub(tgt);
        const sph = new THREE.Spherical().setFromVector3(offset);
        const startTheta = sph.theta;
        const startPhi = sph.phi;
        const startZoom = camera.zoom || 1.0;
        const t0 = performance.now();
        const step = () => {
          const p = Math.min(1, (performance.now() - t0) / durationMs);
          const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          sph.theta = startTheta + deltaAzimuth * ease;
          sph.phi = Math.max(0.32, Math.min(1.36, startPhi + deltaPolar * ease));
          camera.position.copy(tgt).add(new THREE.Vector3().setFromSpherical(sph));
          camera.lookAt(tgt);
          if ('zoom' in camera) {
            camera.zoom = startZoom * (1.0 + (zoomMul - 1.0) * ease);
            camera.updateProjectionMatrix();
          }
          if (p < 1) requestAnimationFrame(step);
          else resolve(true);
        };
        requestAnimationFrame(step);
      });
    },

    /** Gentle orthographic/perspective zoom push-in or pull-out for establishing shots. */
    zoomDrift({ durationMs = 2200, fromZoom = 0.86, toZoom = 1.0 } = {}) {
      return new Promise((resolve) => {
        const t0 = performance.now();
        const step = () => {
          const p = Math.min(1, (performance.now() - t0) / durationMs);
          const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          camera.zoom = fromZoom + (toZoom - fromZoom) * ease;
          camera.updateProjectionMatrix();
          if (p < 1) requestAnimationFrame(step);
          else resolve(true);
        };
        requestAnimationFrame(step);
      });
    },
  };

  window.__TRAILER__ = api;
  return api;
}
