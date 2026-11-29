import React, {useId} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FPS, HEIGHT, WIDTH, clamp} from './mobile-lover-overlays';

type Point = [number, number];
type Box = [number, number, number, number];

export type AnimatedRain = {
  mode: 'fall' | 'glass';
  count: number;
  opacity: number;
  speed: number;
  tilt: number;
  clips?: Point[][];
  ripples?: Box;
};
export type SceneMotion = {
  type: 'water' | 'train' | 'drip' | 'vehicle' | 'traffic' | 'glow';
  box: Box;
  opacity: number;
  speed?: number;
};

export type NaturalRainSettings = {count: number; opacity: number; wind: number; ground: boolean};

// Coordinates describe the visible panes, not the surrounding window frame.
export type WindowWeatherSettings = {
  mode: 'rain' | 'fog-rain';
  clips: Point[][];
  rainOpacity: number;
  fogOpacity?: number;
  phase: number;
  rainStyle?: 'layered';
  rainCount?: number;
};

// Rain belongs behind the glass. On misted panes the moving drops reveal the
// unblurred view underneath as they descend, leaving a fading, narrow trail.
export const WindowWeather: React.FC<{weather: WindowWeatherSettings; src: string}> = ({weather, src}) => {
  const time = useCurrentFrame() / FPS;
  const id = useId().replace(/:/g, '');
  const clipId = `window-pane-${id}`;
  const maskId = `window-mist-${id}`;
  const blurId = `window-blur-${id}`;
  const fog = weather.mode === 'fog-rain';
  const trailData = Array.from({length: 13}, (_, i) => {
    const n = i + weather.phase * 73;
    const x = (0.02 + .96 * seed(n + 11001)) * WIDTH;
    const length = 65 + 95 * seed(n + 11201);
    const speed = 44 + 71 * seed(n + 11401);
    const y = (seed(n + 11601) * (HEIGHT + 2 * length) + time * speed) % (HEIGHT + 2 * length) - length;
    const wobble = 1.5 + 2.5 * seed(n + 11801);
    const at = (py: number) => x + wobble * Math.sin(py / (38 + 26 * seed(n + 12001)) + n);
    const width = 7 + 6 * seed(n + 12201);
    return {x: at(y), y, width, length, d: `M ${at(y - length)} ${y - length} Q ${at(y - length * .52)} ${y - length * .52} ${at(y)} ${y}`};
  });
  return <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} aria-hidden>
    <defs>
      <clipPath id={clipId}>{weather.clips.map((polygon, index) => <polygon key={index}
        points={polygon.map(([x, y]) => `${x * WIDTH},${y * HEIGHT}`).join(' ')}/>)}</clipPath>
      {weather.rainStyle === 'layered' ? <linearGradient id={`window-rain-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c4d3d4" stopOpacity="0"/>
        <stop offset=".65" stopColor="#c8d8d9" stopOpacity=".52"/>
        <stop offset="1" stopColor="#d1dedc" stopOpacity=".84"/>
      </linearGradient> : null}
      {fog ? <>
        <filter id={blurId} x="-2%" y="-2%" width="104%" height="104%"><feGaussianBlur stdDeviation="5"/></filter>
        <filter id={`trail-soft-${id}`} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2"/></filter>
        {trailData.map(({y, length}, i) => <linearGradient key={i} id={`trail-${id}-${i}`}
          gradientUnits="userSpaceOnUse" x1="0" y1={y - length} x2="0" y2={y}>
          <stop offset="0" stopColor="white"/><stop offset=".45" stopColor="#eeeeee"/>
          <stop offset="1" stopColor="#555"/>
        </linearGradient>)}
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={WIDTH} height={HEIGHT}>
          <rect width={WIDTH} height={HEIGHT} fill="white"/>
          <g filter={`url(#trail-soft-${id})`}>
            {trailData.map(({d, width}, i) => <path key={i} d={d} fill="none" stroke={`url(#trail-${id}-${i})`}
              strokeWidth={width} strokeLinecap="round" opacity=".72"/>)}
          </g>
        </mask>
      </> : null}
    </defs>
    <g clipPath={`url(#${clipId})`}>
      {fog ? <g mask={`url(#${maskId})`} opacity={weather.fogOpacity}>
        <image href={src} width={WIDTH} height={HEIGHT} preserveAspectRatio="xMidYMid slice" filter={`url(#${blurId})`}/>
        <rect width={WIDTH} height={HEIGHT} fill="#d7e2de" opacity=".24"/>
      </g> : null}
      {weather.rainStyle === 'layered' ? Array.from({length: weather.rainCount ?? 80}, (_, i) => {
        const n = i + weather.phase * 197;
        const depth = seed(n + 12401);
        const shape = seed(n + 13001);
        const length = 7 + 36 * depth + 8 * seed(n + 13201);
        const speed = 290 + 440 * depth + 80 * seed(n + 13401);
        const x = seed(n + 12601) * WIDTH;
        const y = (seed(n + 12801) * (HEIGHT + 90) + time * speed) % (HEIGHT + 90) - 45;
        const alpha = weather.rainOpacity * (.25 + .8 * depth);
        const width = .75 + 1.4 * depth;
        if (shape < .17) return <ellipse key={i} cx={x} cy={y} rx={width * .48}
          ry={1.4 + depth * 1.8} fill="#c8d8d9" opacity={alpha * .45}/>;
        const drift = .25 + depth * .8;
        return <path key={i} opacity={alpha} fill={`url(#window-rain-${id})`}
          d={`M ${x - width * .12} ${y - length} Q ${x + drift * .2} ${y - length * .42} ${x + drift + width * .4} ${y - width} Q ${x + drift + width * .7} ${y + width * .45} ${x + drift} ${y + width * .65} Q ${x + drift - width * .65} ${y + width * .4} ${x + drift - width * .4} ${y - width} Z`}/>;
      }) : Array.from({length: 200}, (_, i) => {
        const n = i + weather.phase * 197;
        const depth = seed(n + 12401);
        const length = 9 + 28 * depth;
        const speed = 360 + 420 * depth;
        const x = seed(n + 12601) * WIDTH;
        const y = (seed(n + 12801) * (HEIGHT + 80) + time * speed) % (HEIGHT + 80) - 40;
        return <path key={i} d={`M ${x} ${y - length} l ${depth * 1.2} ${length}`}
          stroke="#cadcdd" strokeWidth={.6 + .7 * depth} strokeLinecap="round"
          opacity={weather.rainOpacity * (.18 + .42 * depth)}/>;
      })}
      {fog ? trailData.map(({width, x, y}, i) => <g key={i} opacity=".12">
        <ellipse cx={x} cy={y} rx={width * .18} ry={width * .3} fill="#dbe7e6"/>
      </g>) : null}
    </g>
  </svg>;
};

// Each particle has its own shape and speed. A small subset reaches a visible
// ground impact and then produces a brief, irregular ballistic spray.
export const NaturalRain: React.FC<NaturalRainSettings> = ({count, opacity, wind, ground}) => {
  const time = useCurrentFrame() / FPS;
  const id = useId().replace(/:/g, '');
  return <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} aria-hidden>
    <defs><linearGradient id={`natural-drop-${id}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#c0d5da" stopOpacity="0"/>
      <stop offset=".63" stopColor="#c5d9dd" stopOpacity=".32"/>
      <stop offset="1" stopColor="#e1ebea" stopOpacity=".72"/>
    </linearGradient></defs>
    {Array.from({length: count}, (_, i) => {
      const depth = seed(i + 7100);
      const shape = Math.floor(seed(i + 7300) * 4);
      const width = .55 + 1.75 * depth + .45 * seed(i + 7500);
      const tail = 11 + depth * 36 + seed(i + 7700) * 16;
      const speed = 520 + depth * 610 + seed(i + 7900) * 100;
      const impact = ground ? HEIGHT * (.69 + .29 * seed(i + 8100)) : HEIGHT + 50;
      const fall = (impact + tail + 50) / speed;
      const splashTime = .18 + .13 * seed(i + 8300);
      const cycle = fall + splashTime;
      const age = (time + seed(i + 8500) * cycle) % cycle;
      const x = seed(i + 8700) * WIDTH;
      const y = -tail - 45 + age * speed;
      const tiltedX = x + Math.max(0, y) * wind;
      const alpha = opacity * (.25 + depth * .50);
      if (age < fall) {
        const fill = `url(#natural-drop-${id})`;
        if (shape === 0) return <ellipse key={i} cx={tiltedX} cy={y} rx={width * .72} ry={width * 1.45}
          fill="#d5e3e4" fillOpacity={alpha * .64}/>;
        const w = shape === 1 ? width * 1.08 : width * .72;
        const len = tail * (shape === 1 ? .48 : shape === 2 ? .78 : 1.05);
        return <path key={i} opacity={alpha} fill={fill}
          d={`M ${tiltedX - w * .15} ${y - len} Q ${tiltedX + w * .2} ${y - len * .38} ${tiltedX + w * .45} ${y - w} Q ${tiltedX + w} ${y + w * .4} ${tiltedX} ${y + w * .7} Q ${tiltedX - w} ${y + w * .35} ${tiltedX - w * .45} ${y - w} Z`}/>;
      }
      if (!ground || seed(i + 8900) > .23 || (tiltedX > WIDTH * .42 && tiltedX < WIDTH * .66)) return null;
      const p = (age - fall) / splashTime;
      const size = (5 + 15 * seed(i + 9100)) * (.55 + .45 * (impact / HEIGHT));
      const rise = 4 * p * (1 - p);
      const fade = Math.sin(Math.PI * p) * opacity * (.35 + .22 * depth);
      const arms = 3 + Math.floor(seed(i + 9300) * 4);
      return <g key={i} opacity={fade} stroke="#c7dadd" fill="#d5e4e4" strokeWidth="1.1">
        {shape !== 0 ? <ellipse cx={tiltedX} cy={impact} rx={size * (.14 + p * .8)}
          ry={size * (.035 + p * .11)} fill="none" strokeOpacity={.65}/> : null}
        {Array.from({length: arms}, (_, j) => {
          const variation = seed(i * 13 + j * 97 + 9500);
          const vx = (j / Math.max(1, arms - 1) - .5) * 2 * size * (.55 + .6 * variation);
          const px = tiltedX + vx * p;
          const py = impact - size * rise * (.35 + .5 * variation);
          return <g key={j}>
            {shape === 3 ? <path d={`M ${tiltedX} ${impact} Q ${tiltedX + vx * p * .45} ${impact - size * rise * .55} ${px} ${py}`}
              fill="none" strokeOpacity={(1 - p) * .55}/> : null}
            <ellipse cx={px} cy={py} rx={.6 + variation * .8} ry={1 + variation * 1.2} stroke="none"/>
          </g>;
        })}
      </g>;
    })}
  </svg>;
};

// The v009 foreground uses falling drops with a rounded leading edge and a
// short translucent tail. Positions advance continuously in the same vertical
// direction as the cleaned rain plates and the photographed glass layer.
export const ShapedRain: React.FC<{count: number; opacity: number}> = ({count, opacity}) => {
  const time = useCurrentFrame() / FPS;
  const id = useId().replace(/:/g, '');
  return <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} aria-hidden>
    <defs><linearGradient id={`drop-${id}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#b8ced8" stopOpacity="0"/>
      <stop offset=".7" stopColor="#c7d9de" stopOpacity=".38"/>
      <stop offset="1" stopColor="#d9e5e5" stopOpacity=".8"/>
    </linearGradient></defs>
    {Array.from({length: count}, (_, i) => {
      const depth = seed(i + 700);
      const width = .8 + depth * 2.1;
      const length = 15 + depth * 40;
      const speed = 490 + depth * 630;
      const y = (seed(i + 1200) * (HEIGHT + 100) + time * speed) % (HEIGHT + 100) - 65;
      const x = seed(i + 1500) * WIDTH;
      const alpha = opacity * (.35 + depth * .55);
      return <path key={i} opacity={alpha} fill={`url(#drop-${id})`}
        d={`M ${x - width * .18} ${y - length} Q ${x + width * .16} ${y - length * .45} ${x + width * .42} ${y - width} Q ${x + width} ${y + width * .55} ${x} ${y + width * .8} Q ${x - width} ${y + width * .55} ${x - width * .42} ${y - width} Z`}/>;
    })}
  </svg>;
};

// Short ballistic sprays complement the filmed water texture at impact points;
// they rise and fall, while the underlying photographed ripples keep moving.
export const GroundSprays: React.FC = () => {
  const time = useCurrentFrame() / FPS;
  return <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} aria-hidden>
    {Array.from({length: 26}, (_, i) => {
      const phase = (time * .9 + seed(i + 2100)) % 1;
      const side = seed(i + 2400) < .5;
      const x = (side ? .04 + seed(i + 2700) * .35 : .66 + seed(i + 2700) * .30) * WIDTH;
      const y = (.72 + seed(i + 3000) * .24) * HEIGHT;
      const radius = 7 + seed(i + 3300) * 13;
      const alpha = Math.sin(Math.PI * phase) * .36;
      return <g key={i} opacity={alpha} stroke="#c7dbe0" fill="#d6e2e4" strokeWidth="1.1">
        <ellipse cx={x} cy={y} rx={radius * (.25 + phase)} ry={radius * (.05 + phase * .13)} fill="none"/>
        {Array.from({length: 5}, (_, j) => {
          const dx = (j - 2) * radius * .3 * phase;
          const dy = -radius * (1 - Math.abs(j - 2) * .15) * 2.2 * phase * (1 - phase);
          return <g key={j}>
            <path d={`M ${x + dx * .3} ${y - 1} Q ${x + dx * .7} ${y + dy * .65} ${x + dx} ${y + dy}`}
              fill="none" strokeOpacity={1 - phase}/>
            <ellipse cx={x + dx} cy={y + dy} rx="1.3" ry="2" stroke="none"/>
          </g>;
        })}
      </g>;
    })}
  </svg>;
};

const seed = (n: number) => {
  const value = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

// A clean plate is used for every new rain shot. These are the only falling
// streaks: their position and direction come from the same velocity vector.
export const AnimatedWeather: React.FC<{rain: AnimatedRain}> = ({rain}) => {
  const frame = useCurrentFrame();
  const time = frame / FPS;
  const id = useId().replace(/:/g, '');
  const glass = rain.mode === 'glass';
  const clipId = `rain-clip-${id}`;
  const fadeId = `rain-fade-${id}`;
  return <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} aria-hidden>
    <defs>
      <linearGradient id={fadeId} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c0d8dc" stopOpacity="0"/>
        <stop offset=".26" stopColor="#c0d8dc" stopOpacity=".38"/>
        <stop offset=".72" stopColor="#c0d8dc" stopOpacity=".85"/>
        <stop offset="1" stopColor="#c0d8dc" stopOpacity=".08"/>
      </linearGradient>
      {rain.clips ? <clipPath id={clipId}>{rain.clips.map((polygon, index) => <polygon key={index}
        points={polygon.map(([x,y]) => `${x * WIDTH},${y * HEIGHT}`).join(' ')}/>)}</clipPath> : null}
    </defs>
    <g clipPath={rain.clips ? `url(#${clipId})` : undefined} style={{filter: glass ? undefined : 'blur(.35px)'}}>
      {Array.from({length: rain.count}, (_, i) => {
        const length = glass ? 35 + seed(i + 37) * 56 : 28 + seed(i + 37) * 70;
        const speed = rain.speed * (.73 + seed(i + 77) * .54);
        const y = (seed(i + 121) * (HEIGHT + 2 * length) + time * speed) % (HEIGHT + 2 * length) - length;
        const x = (seed(i + 1) * (WIDTH + 160) - 80 + y * rain.tilt + WIDTH) % WIDTH;
        const alpha = rain.opacity * (.55 + seed(i + 31) * .45);
        const width = glass ? 1.1 : .7 + seed(i + 11) * 1.4;
        const skew = Math.atan(rain.tilt) * 180 / Math.PI;
        return <g key={i} transform={`translate(${x} ${y}) skewX(${skew})`}>
          <rect x={-width / 2} y="0" width={width} height={length} fill={`url(#${fadeId})`} opacity={alpha}/>
          {glass ? <ellipse cx="0" cy={length} rx="2.1" ry="3.5"
            fill="#bfd6db" fillOpacity={alpha * .48}/> : null}
        </g>;
      })}
    </g>
    {rain.ripples ? <RippleField box={rain.ripples} opacity={Math.min(.11, rain.opacity * .32)} time={time}/> : null}
  </svg>;
};

const RippleField: React.FC<{box: Box; opacity: number; time: number}> = ({box, opacity, time}) => {
  const [x,y,w,h] = box;
  return <g>{Array.from({length: 10}, (_, i) => {
    const cycle = (time * .55 + seed(i + 221)) % 1;
    const side = seed(i + 23);
    // Leave the central character silhouette clear.
    const rx = side < .5 ? seed(i + 67) * .36 : .64 + seed(i + 67) * .36;
    const px = (x + rx * w) * WIDTH;
    const py = (y + seed(i + 81) * h) * HEIGHT;
    const radius = 4 + cycle * (15 + seed(i + 18) * 12);
    return <ellipse key={i} cx={px} cy={py} rx={radius} ry={radius * .22} fill="none"
      stroke="#b6cad0" strokeWidth="1.4" opacity={opacity * Math.sin(cycle * Math.PI)}/>;
  })}</g>;
};

// These are independently animated scene objects, not transforms of the
// picture or of a person's body. Each is restricted to an authored region.
export const Atmosphere: React.FC<{effect: SceneMotion}> = ({effect}) => {
  const time = useCurrentFrame() / FPS;
  const [x,y,w,h] = effect.box;
  const id = useId().replace(/:/g, '');
  const rate = effect.speed ?? 1;
  const style: React.CSSProperties = {position: 'absolute', left: x * WIDTH, top: y * HEIGHT,
    width: w * WIDTH, height: h * HEIGHT, overflow: 'hidden', pointerEvents: 'none', opacity: effect.opacity};
  if (effect.type === 'glow') {
    const strength = .62 + .18 * Math.sin(time * .55 * rate);
    return <div style={{...style, borderRadius: '50%', opacity: effect.opacity * strength,
      background: 'radial-gradient(ellipse, #ffd99a99 0%, #f2ab5633 38%, transparent 72%)'}}/>;
  }
  return <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style={style} aria-hidden>
    <defs>
      <linearGradient id={`soft-${id}`} x1="0" x2="1" y1="0" y2="0">
        <stop stopColor="#b4c4b8" stopOpacity="0"/><stop offset=".5" stopColor="#a2b5ab" stopOpacity=".75"/>
        <stop offset="1" stopColor="#b4c4b8" stopOpacity="0"/>
      </linearGradient>
    </defs>
    {effect.type === 'water' ? Array.from({length: 10}, (_, i) => {
      const p = (time * .12 * rate + seed(i + 161)) % 1;
      const px = seed(i + 180) * 1000, py = 100 + seed(i + 198) * 800;
      return <path key={i} d={`M ${px - 35 - p * 30} ${py} q ${35 + p * 30} -5 ${70 + p * 60} 0`}
        fill="none" stroke="#f6c585" strokeWidth="8" strokeLinecap="round" opacity={.45 * Math.sin(p * Math.PI)}/>;
    }) : null}
    {effect.type === 'train' ? Array.from({length: 3}, (_, i) => {
      const px = 1300 - ((time * 380 * rate + i * 430) % 1600);
      return <g key={i} opacity=".6"><rect x={px} y="180" width="75" height="820" fill={`url(#soft-${id})`}/>
        <rect x={px + 26} y="120" width="17" height="880" fill="#829a91" opacity=".34"/></g>;
    }) : null}
    {effect.type === 'drip' ? (() => {
      const cycle = (time * .42 * rate) % 1;
      const travel = Math.min(1, Math.max(0, (cycle - .23) / .52));
      const py = 30 + 900 * travel * travel;
      const alpha = interpolate(cycle, [0,.06,.2,.25,.7,.8,1], [0,.75,.75,1,1,0,0], clamp);
      return <path d={`M500 ${py-17} C 490 ${py+1},486 ${py+8},486 ${py+15} C 486 ${py+34},514 ${py+34},514 ${py+15} C 514 ${py+8},510 ${py+1},500 ${py-17} Z`}
        fill="#c8d9d7" stroke="#708f99" strokeWidth="4" opacity={alpha}/>;
    })() : null}
    {effect.type === 'vehicle' ? (() => {
      const px = -230 + ((time * 105 * rate) % 1500);
      // Compensate for the wide, shallow runway viewport so the cart keeps
      // believable vehicle proportions instead of stretching into a band.
      return <g transform={`translate(${px} 420) scale(.44 1)`}>
        <rect x="0" y="120" width="185" height="200" rx="28" fill="#768b8d"/>
        <path d="M30 120 L55 35 H128 L155 120" fill="#71878d"/>
        <rect x="61" y="55" width="56" height="51" rx="5" fill="#bdd3d4"/>
        <circle cx="35" cy="325" r="32" fill="#273a40"/><circle cx="150" cy="325" r="32" fill="#273a40"/>
        <rect x="172" y="175" width="20" height="30" rx="4" fill="#ffdd9b"/>
      </g>;
    })() : null}
    {effect.type === 'traffic' ? Array.from({length: 2}, (_, i) => {
      const px = -120 + ((time * (150 + i * 28) * rate + i * 520) % 1280);
      const py = 310 + i * 300;
      return <g key={i} transform={`translate(${px} ${py})`}>
        <path d="M0 0 H75" stroke="#f5cc85" strokeWidth="44" strokeLinecap="round" opacity=".2"/>
        <path d="M20 0 H50" stroke="#ffdfa9" strokeWidth="14" strokeLinecap="round" opacity=".7"/>
      </g>;
    }) : null}
  </svg>;
};
