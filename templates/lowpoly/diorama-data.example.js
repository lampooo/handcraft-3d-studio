// Mode A/C/D Low-Poly Floating Diorama Metadata & Presets
// Example: Ixkanil — The Ember Caldera (pure code Three.js low-poly diorama)

export const DIORAMA_META = {
  craftStyle: 'lowpoly',
  title: 'Ixkanil',
  subtitle: 'The Ember Caldera',
  description: 'A low-poly diorama of the caldera capital, lit by its sacred flame. Drag to look around, scroll or pinch to zoom.',
  eventLabel: 'Eruption',
  defaultNight: false,
  defaultOrbit: true,
};

export const CAMERA_VIEWS = [
  { id: 'overview', label: 'Caldera Overview', pos: [19.5, 14.5, 19.5], target: [0, 0.8, 0], fov: 35 },
  { id: 'arena',    label: 'Sacred Flame',     pos: [11.5, 9.8, 11.2],  target: [0, 1.8, 0], fov: 34 },
  { id: 'spring',   label: 'Thermal Spring',   pos: [-16.0, 11.8, 16.5], target: [0.5, 0.5, 0.5], fov: 35 },
];

export const ATMOSPHERE_PRESETS = {
  day: {
    skyTop: '#331447',
    skyMid: '#7d2f63',
    skyHorizon: '#f0a552',
    fogColor: '#8d435a',
    fogDensity: 0.0065,
    hemiSky: '#ffe0ba',
    hemiGround: '#43253b',
    hemiInt: 1.08,
    sunColor: '#ffe3b8',
    sunInt: 2.35,
    sunPos: [18, 24, 14],
    fillColor: '#b57fd1',
    fillInt: 0.68,
    exposure: 1.08,
  },
  night: {
    skyTop: '#0b091e',
    skyMid: '#1a1338',
    skyHorizon: '#321c44',
    fogColor: '#160f2c',
    fogDensity: 0.0078,
    hemiSky: '#6879c4',
    hemiGround: '#1e1228',
    hemiInt: 0.48,
    sunColor: '#889eed',
    sunInt: 0.56,
    sunPos: [-16, 22, -12],
    fillColor: '#563f82',
    fillInt: 0.36,
    exposure: 1.16,
  },
};
