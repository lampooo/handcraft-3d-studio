// Generic Drop-in Asset Manager for Low-Poly Diorama & Interactive Scenes
// Loads optional Nano Banana 3 PBR textures, 4:1 Trim Sheets, RGBA Decals,
// Layered 2K Parallax Skies & UI Emblems from assets/manifest.json with zero-404 graceful fallback.
import * as THREE from 'three';

export class LowPolyAssetManager {
  constructor(basePath = './assets') {
    this.basePath = basePath.replace(/\/$/, '');
    this.available = new Set();
    this.textures = new Map();
    this.ready = false;
    this.loader = new THREE.TextureLoader();
  }

  /** Fetch assets/manifest.json and preload all registered image textures. */
  async init() {
    try {
      const res = await fetch(`${this.basePath}/manifest.json`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const files = Array.isArray(data.files) ? data.files : [];
        files.forEach((f) => this.available.add(f));
      }
    } catch {
      // Manifest absent or offline — gracefully run with procedural low-poly materials
    }

    const jobs = [];
    for (const rel of this.available) {
      if (rel.endsWith('.svg') || rel.startsWith('ui/')) continue;
      const isDataMap = /_(normal|roughness|ao|height)\./i.test(rel);
      const isSky = rel.startsWith('sky/');
      jobs.push(this._loadTexture(rel, { isDataMap, repeat: !isSky && !rel.includes('decal') }));
    }
    await Promise.all(jobs);
    this.ready = true;
    return this;
  }

  _loadTexture(rel, { isDataMap = false, repeat = true } = {}) {
    return new Promise((resolve) => {
      this.loader.load(
        `${this.basePath}/${rel}`,
        (tex) => {
          tex.colorSpace = isDataMap ? THREE.NoColorSpace : THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          if (repeat) {
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
          } else {
            tex.wrapS = THREE.ClampToEdgeWrapping;
            tex.wrapT = THREE.ClampToEdgeWrapping;
          }
          tex.needsUpdate = true;
          this.textures.set(rel, tex);
          resolve(tex);
        },
        undefined,
        () => resolve(null),
      );
    });
  }

  has(rel) {
    return this.available.has(rel);
  }

  getTexture(rel, { repeatX = 1, repeatY = 1 } = {}) {
    const base = this.textures.get(rel);
    if (!base) return null;
    if (repeatX === 1 && repeatY === 1) return base;
    const clone = base.clone();
    clone.wrapS = THREE.RepeatWrapping;
    clone.wrapT = THREE.RepeatWrapping;
    clone.repeat.set(repeatX, repeatY);
    clone.needsUpdate = true;
    return clone;
  }

  /**
   * Look up a full PBR channel set for any surface prefix (e.g. 'stone', 'wood', 'tile', 'obsidian').
   * Returns { map, normalMap, roughnessMap, aoMap } or null if no PBR assets exist for that prefix.
   */
  getPBRSet(prefix, { repeatX = 1, repeatY = 1 } = {}) {
    const find = (suffix) => {
      for (const ext of ['png', 'webp', 'jpg', 'jpeg']) {
        const key = `pbr/${prefix}_${suffix}.${ext}`;
        if (this.textures.has(key)) return this.getTexture(key, { repeatX, repeatY });
      }
      return null;
    };
    const map = find('albedo');
    const normalMap = find('normal');
    const roughnessMap = find('roughness');
    const aoMap = find('ao');
    if (!map && !normalMap && !roughnessMap && !aoMap) return null;
    return { map, normalMap, roughnessMap, aoMap };
  }

  getTrimSet(prefix = 'trim') {
    const find = (suffix) => {
      for (const ext of ['png', 'webp', 'jpg', 'jpeg']) {
        const key = `trim/${prefix}_${suffix}.${ext}`;
        if (this.textures.has(key)) return this.getTexture(key, { repeatX: 1, repeatY: 1 });
      }
      return null;
    };
    const map = find('albedo');
    const normalMap = find('normal');
    if (!map && !normalMap) return null;
    return { map, normalMap };
  }

  getDecal(name) {
    for (const ext of ['png', 'webp', 'jpg', 'jpeg']) {
      const key = `trim/${name}.${ext}`;
      if (this.textures.has(key)) return this.textures.get(key);
    }
    return null;
  }

  getSkyLayer(name) {
    for (const ext of ['png', 'webp', 'jpg', 'jpeg']) {
      const key = `sky/${name}.${ext}`;
      if (this.textures.has(key)) return this.textures.get(key);
    }
    return null;
  }

  getUIUrl(name) {
    for (const ext of ['svg', 'png', 'webp', 'jpg', 'jpeg']) {
      const key = `ui/${name}.${ext}`;
      if (this.available.has(key)) return `${this.basePath}/${key}`;
    }
    return null;
  }
}

export const Assets = new LowPolyAssetManager();
