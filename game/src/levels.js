// levels.js — the three festival scenes and every hidden difference.
// Scene coordinates live in one panel's space: 580 wide, 560 tall.
// Each difference names a variant key the painter understands (scene.js),
// the spot a player must click, and a fair-but-sneaky description.

export const PANEL_W = 580;
export const PANEL_H = 560;

export const DIFFS = {
  moonShape:     { x: 492, y: 74,  r: 40, label: 'the moon changed shape' },
  brightStar:    { x: 96,  y: 66,  r: 30, label: 'a bright star vanished' },
  bigLantern:    { x: 128, y: 196, r: 42, label: 'the big lantern changed colour' },
  lanternGone:   { x: 452, y: 178, r: 36, label: 'a hanging lantern is missing' },
  catOnRoof:     { x: 356, y: 150, r: 40, label: 'the roof cat slipped away' },
  signGlyph:     { x: 252, y: 238, r: 38, label: 'the shop sign reads differently' },
  awningStripe:  { x: 196, y: 292, r: 40, label: 'an awning stripe changed colour' },
  balloonExtra:  { x: 520, y: 300, r: 36, label: 'an extra balloon appeared' },
  windowDark:    { x: 66,  y: 330, r: 34, label: 'a window went dark' },
  fishCount:     { x: 330, y: 352, r: 38, label: 'one dried fish is gone' },
  jarColour:     { x: 150, y: 428, r: 34, label: 'a pickle jar changed colour' },
  steamSwirl:    { x: 262, y: 392, r: 34, label: 'the soup steam stopped curling' },
  crateStack:    { x: 470, y: 470, r: 40, label: 'a crate left the stack' },
  bulbColour:    { x: 300, y: 116, r: 32, label: 'one string bulb changed colour' },
  birdPair:      { x: 180, y: 96,  r: 32, label: 'a rooftop bird flew off' },
  puddleMoon:    { x: 392, y: 522, r: 38, label: 'the puddle lost its moon' },
};

export const LEVELS = [
  {
    id: 1,
    name: 'Lantern Market',
    subtitle: 'Night one · the noodle stall opens',
    seconds: 180,
    hints: 3,
    clickRadius: 1.0,
    seed: 11,
    theme: {
      skyTop: '#101736', skyMid: '#232a5e', skyLow: '#4a2c5e',
      roofFar: '#1a1f45', roofNear: '#141838', ground: '#241b3d', groundLine: '#372a58',
      stallWood: '#5a3a26', stallDark: '#3c2617', counter: '#6e472c',
      awningA: '#c63b3b', awningB: '#f2e3c6', signBg: '#7a1f1f', signInk: '#ffd98a',
      lantern: '#e8492f', lanternGlow: 'rgba(255,150,60,.55)',
      accent: '#ffb84d', snow: false, harbour: false,
    },
    diffs: ['moonShape', 'bigLantern', 'catOnRoof', 'signGlyph',
            'fishCount', 'jarColour', 'crateStack', 'brightStar'],
  },
  {
    id: 2,
    name: 'Harbour Festival',
    subtitle: 'Night two · boats dress in lights',
    seconds: 170,
    hints: 3,
    clickRadius: 0.92,
    seed: 47,
    theme: {
      skyTop: '#0d2b3d', skyMid: '#155263', skyLow: '#7a4a56',
      roofFar: '#123240', roofNear: '#0d2733', ground: '#17303a', groundLine: '#24505e',
      stallWood: '#4e3a2a', stallDark: '#33241a', counter: '#5f4630',
      awningA: '#1f7a7a', awningB: '#f6ead2', signBg: '#0f4c4c', signInk: '#ffe9a8',
      lantern: '#f28c28', lanternGlow: 'rgba(255,180,80,.55)',
      accent: '#ffd166', snow: false, harbour: true,
    },
    diffs: ['lanternGone', 'awningStripe', 'balloonExtra', 'windowDark',
            'steamSwirl', 'bulbColour', 'birdPair', 'puddleMoon', 'bigLantern'],
  },
  {
    id: 3,
    name: 'Snow Lantern Fair',
    subtitle: 'Night three · first snow, last hunt',
    seconds: 160,
    hints: 2,
    clickRadius: 0.85,
    seed: 83,
    theme: {
      skyTop: '#0a1430', skyMid: '#1c2f5e', skyLow: '#3d4a7a',
      roofFar: '#16224a', roofNear: '#101a3c', ground: '#2a3560', groundLine: '#42508a',
      stallWood: '#54382a', stallDark: '#38241a', counter: '#66452f',
      awningA: '#8e2f4f', awningB: '#f4ecdc', signBg: '#5e1f38', signInk: '#ffd9a0',
      lantern: '#e8492f', lanternGlow: 'rgba(255,140,70,.6)',
      accent: '#ffc46b', snow: true, harbour: false,
    },
    diffs: ['moonShape', 'brightStar', 'lanternGone', 'catOnRoof', 'signGlyph',
            'windowDark', 'fishCount', 'steamSwirl', 'bulbColour', 'puddleMoon'],
  },
];

export function levelDiffs(level) {
  return level.diffs.map((key) => ({ key, ...DIFFS[key] }));
}
