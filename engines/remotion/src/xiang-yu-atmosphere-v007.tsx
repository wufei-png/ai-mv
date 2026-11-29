import React from 'react';

type AtmosphereShot = {id: string; asset: string; tone: string};
type ParticleKind = 'mote' | 'petal' | 'leaf' | 'snow';
type ParticleSet = {
  kind: ParticleKind;
  count: number;
  colors: string[];
  x: [number, number];
  y: [number, number];
  speed: [number, number];
  size: [number, number];
  opacity: [number, number];
  protectFaces: boolean;
};
type ProtectedArea = {x: number; y: number; rx: number; ry: number};

// Keep the open landscapes spacious while protecting the central portrait area
// in other shots, including footage whose subjects move slightly within a shot.
const openLandscapes = new Set([
  'intro-river', 'refrain-one-river', 'interlude-river', 'interlude-ribbon',
  'interlude-camp', 'battle-one', 'battle-two', 'refrain-two-river',
  'bind-hair-ribbon', 'outro-ribbon', 'outro-river', 'outro-last',
]);

const unit = (n: number) => {
  const value = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return value - Math.floor(value);
};
const lerp = ([a, b]: [number, number], t: number) => a + (b - a) * t;
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const wrap = (n: number, length: number) => ((n % length) + length) % length;
const shotSeed = (id: string) => Array.from(id).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 100003, 17);

const singlePortraitShots = new Set(['intro-wait', 'spring-creek', 'spring-pause', 'refrain-one-yuji', 'refrain-two-yuji']);
const closeHandsShots = new Set(['spring-hands', 'bind-hair', 'refrain-one-ribbon', 'refrain-two-ribbon']);
const protectionAreas = (shot: AtmosphereShot): ProtectedArea[] => {
  const faces = singlePortraitShots.has(shot.id)
    ? [{x: 0.63, y: 0.29, rx: 0.18, ry: 0.20}]
    : [{x: 0.31, y: 0.29, rx: 0.18, ry: 0.19}, {x: 0.68, y: 0.31, rx: 0.19, ry: 0.20}];
  return closeHandsShots.has(shot.id) ? [...faces, {x: 0.50, y: 0.60, rx: 0.18, ry: 0.16}] : faces;
};
// Feather the edge so a slowly drifting particle does not pop as it approaches
// a protected face or the close-up hand action.
const portraitVisibility = (x: number, y: number, areas: ProtectedArea[]) => areas.reduce((visible, area) => {
  const distance = Math.hypot((x - area.x) / area.rx, (y - area.y) / area.ry);
  return visible * clamp01((distance - 0.8) / 0.35);
}, 1);

const lamplitShots = new Set([
  'intro-camp', 'before-parting', 'refrain-one-camp', 'mending', 'concern',
  'interlude-camp', 'snow-hairpin', 'snow-hairpin-detail', 'winter-two',
]);
// These are the three darkest particle pigments in the current edit; they all
// belong to the autumn-leaf layer, not the paler motes, petals or snow.
const deepLeafColors = new Set(['#ba6858', '#d98970', '#d9a27e']);

const sceneSets = (shot: AtmosphereShot, richer: boolean): ParticleSet[] => {
  const protectFaces = !openLandscapes.has(shot.id);
  const quietEnding = shot.id.startsWith('outro-');
  const isSnow = shot.asset === 'snow-hairpin-v001.png' || shot.asset === 'hairpin-close-v003.png';
  const isSpringOutdoors = shot.tone === 'spring' && shot.id !== 'willow-farewell';
  const warm = shot.tone === 'warm' || shot.id === 'willow-farewell' || isSnow;
  const motes: ParticleSet = {
    kind: 'mote', count: quietEnding ? 30 : isSpringOutdoors ? 30 : 42,
    colors: warm ? ['#f5d6a1', '#f1c995', '#ffe5bd'] : ['#e8dfc8', '#d3e2e6', '#f4e5ce'],
    x: [0.015, 0.985], y: [0.10, 0.76], speed: [-0.48, -0.16],
    size: [3, 6], opacity: warm ? [0.19, 0.45] : [0.17, 0.38], protectFaces,
  };
  const sets: ParticleSet[] = [motes];
  if (isSpringOutdoors) {
    sets.push({
      kind: 'petal', count: 34, colors: ['#f5d9cb', '#eebfba', '#fff0d4'],
      x: [0.02, 0.98], y: [0.09, 0.76], speed: [0.38, 0.88],
      size: [8, 16], opacity: [0.40, 0.72], protectFaces,
    });
  }
  if (shot.id === 'battle-one') {
    sets.push({
      kind: 'leaf', count: 10, colors: ['#ba6858', '#d98970', '#d9a27e'],
      x: [0.04, 0.82], y: [0.10, 0.74], speed: [0.5, 1.0],
      size: [7, 13], opacity: [0.31, 0.56], protectFaces: false,
    });
  }
  if (isSnow) {
    // The figures are inside: falling snow belongs to the visible window, not
    // the foreground. The two framings expose different amounts of outdoors.
    sets.push({
      kind: 'snow', count: shot.asset === 'snow-hairpin-v001.png' ? 28 : 18,
      colors: ['#e9f1f4', '#d6e4ec', '#ffffff'],
      x: shot.asset === 'snow-hairpin-v001.png' ? [0.73, 0.985] : [0.86, 0.985],
      y: [0.09, 0.64], speed: [0.42, 0.82], size: [3, 6],
      opacity: [0.24, 0.53], protectFaces: false,
    });
  }
  if (richer) {
    motes.count = quietEnding ? 44 : isSpringOutdoors ? 42 : 60;
    motes.size = [4, 8];
    motes.opacity = warm ? [0.25, 0.55] : [0.23, 0.48];
    for (const set of sets) {
      if (set.kind === 'petal') set.count = 44;
      if (set.kind === 'leaf') {
        set.count = 20;
        set.size = [10, 18];
        set.opacity = [0.4, 0.7];
      }
      if (set.kind === 'snow') set.count = Math.round(set.count * 1.3);
    }
    if (lamplitShots.has(shot.id)) {
      sets.push({
        kind: 'mote', count: 16, colors: ['#f7d49e', '#ffe6bc', '#e9bb7b'],
        x: [0.025, 0.28], y: [0.28, 0.72], speed: [-0.55, -0.22],
        size: [4, 8], opacity: [0.24, 0.58], protectFaces,
      });
    }
  }
  return sets;
};

export const EnhancedAtmosphere: React.FC<{shot: AtmosphereShot; frame: number; richer?: boolean; softenDeep?: boolean;
  squareParticles?: {countFactor: number; opacityFactor: number}}> =
  ({shot, frame, richer = false, softenDeep = false, squareParticles}) => {
  const seed = shotSeed(shot.id);
  const protectedAreas = protectionAreas(shot);
  return <>
    {(shot.tone === 'cool' || shot.tone === 'dream') && <div style={{position: 'absolute', inset: 0, opacity: 0.23,
      transform: `translateX(${Math.sin(frame / 80) * 45}px)`, pointerEvents: 'none',
      background: 'radial-gradient(ellipse 650px 100px at 40% 68%,rgba(208,222,233,.26),transparent 72%)'}}/>}
    <svg viewBox="0 0 1920 1080" aria-hidden="true" shapeRendering="geometricPrecision"
    style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    {sceneSets(shot, richer).flatMap((set, layer) => {
      const square = set.kind === 'mote' || set.kind === 'snow';
      const count = square ? Math.round(set.count * (squareParticles?.countFactor ?? 1)) : set.count;
      return Array.from({length: count}, (_, i) => {
        const k = seed + layer * 1103 + i * 13;
        const xStart = lerp(set.x, unit(k + 1));
        const yMin = set.y[0] * 1080;
        const height = (set.y[1] - set.y[0]) * 1080;
        const phase = wrap(unit(k + 2) * height + frame * lerp(set.speed, unit(k + 3)), height) / height;
        const y = yMin + phase * height;
        const sway = Math.sin(frame / (55 + unit(k + 4) * 35) + unit(k + 5) * Math.PI * 2)
          * (set.kind === 'petal' || set.kind === 'leaf' ? 20 : 8);
        const x = clamp01(xStart + sway / 1920) * 1920;
        const edge = Math.min(1, phase / 0.08, (1 - phase) / 0.08);
        const visibility = set.protectFaces ? portraitVisibility(x / 1920, y / 1080, protectedAreas) : 1;
        const twinkle = 0.76 + 0.24 * Math.sin(frame / (25 + unit(k + 6) * 35) + unit(k + 7) * Math.PI * 2);
        const opacity = lerp(set.opacity, unit(k + 8)) * edge * visibility * twinkle;
        const size = lerp(set.size, unit(k + 9));
        const color = set.colors[Math.floor(unit(k + 10) * set.colors.length)];
        const visibleOpacity = (softenDeep && set.kind === 'leaf' && deepLeafColors.has(color) ? opacity * 0.7 : opacity)
          * (square ? (squareParticles?.opacityFactor ?? 1) : 1);
        const angle = (unit(k + 11) - 0.5) * 75 + Math.sin(frame / 45 + unit(k + 12) * 6) * 18;
        const key = `${layer}-${i}`;
        if (set.kind === 'petal' || set.kind === 'leaf') {
          return <g key={key} transform={`translate(${x} ${y}) rotate(${angle})`} opacity={visibleOpacity}>
            <path d={`M ${-size * 0.5} 0 L ${-size * 0.28} ${-size * 0.28} L ${size * 0.32} ${-size * 0.28} L ${size * 0.5} 0 L ${size * 0.28} ${size * 0.25} L ${-size * 0.3} ${size * 0.25} Z`} fill={color}/>
          </g>;
        }
        return <rect key={key} x={x - size / 2} y={y - size / 2} width={size} height={size}
          fill={color} opacity={visibleOpacity}/>;
      });
    })}
    </svg>
  </>;
};
