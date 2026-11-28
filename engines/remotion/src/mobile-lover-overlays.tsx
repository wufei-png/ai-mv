import React from 'react';
import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';

export const FPS = 24;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
type Point = [number, number];
export type PicturePlane = [Point, Point, Point, Point];

export type Calendar = {
  plane: PicturePlane;
  year: number;
  month: number;
  day: number;
  draw: [number, number];
};

export type PhoneLight = {
  center: Point;
  radii: Point;
  rise: [number, number];
  pulse?: {period: number; depth: number};
};

export type ScreenGlow = {
  center: Point;
  radii: Point;
  rise: [number, number];
  opacity: number;
};

export type LocalEffect = {
  asset: 'steam' | 'raindrop' | 'rain-impact-v011';
  box: [number, number, number, number];
  opacity: number;
  start: number;
  end: number;
  speed: number;
  phase: number;
  frames: {file: string; durationMs: number}[];
};

export type Rain = {count: number; opacity: number; speed: number};

// Long, soft streaks fall independently; no movement is applied to the person.
export const FallingRain: React.FC<{rain: Rain}> = ({rain}) => {
  const seconds = useCurrentFrame() / FPS;
  const seed = (n: number) => {
    const value = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return value - Math.floor(value);
  };
  return <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} aria-hidden>
    {Array.from({length: rain.count}, (_, i) => {
      const length = 38 + seed(i + 37) * 36;
      const speed = rain.speed * (.75 + seed(i + 77) * .5);
      const y = ((seed(i + 121) * (HEIGHT + 2 * length) + seconds * speed) % (HEIGHT + 2 * length)) - length;
      const x = (seed(i + 1) * (WIDTH + 200) - 100 + y * .105 + WIDTH) % WIDTH;
      return <line key={i} x1={x} y1={y} x2={x + length * .105} y2={y + length}
        stroke="#c3d8dc" strokeWidth={1.2 + seed(i + 11) * .8} strokeOpacity={rain.opacity * (.55 + seed(i + 31) * .45)}
        strokeLinecap="round"/>;
    })}
  </svg>;
};

export const LocalMotion: React.FC<{effect: LocalEffect}> = ({effect}) => {
  const time = useCurrentFrame() / FPS;
  if (time < effect.start || time >= effect.end) return null;
  const duration = effect.frames.reduce((total, frame) => total + frame.durationMs, 0);
  const position = (((time - effect.start) * effect.speed * 1000 + effect.phase * duration) % duration);
  let start = 0;
  let index = 0;
  while (index < effect.frames.length - 1 && position >= start + effect.frames[index].durationMs) {
    start += effect.frames[index].durationMs;
    index += 1;
  }
  const current = effect.frames[index];
  const next = effect.frames[(index + 1) % effect.frames.length];
  const mix = (position - start) / current.durationMs;
  const envelope = Math.min(
    interpolate(time - effect.start, [0, .45], [0, 1], clamp),
    interpolate(effect.end - time, [0, .45], [0, 1], clamp),
  );
  const [x, y, w, h] = effect.box;
  const placement: React.CSSProperties = {position: 'absolute', left: x * WIDTH, top: y * HEIGHT,
    width: w * WIDTH, height: h * HEIGHT, objectFit: 'contain'};
  return <>
    <Img src={staticFile(current.file)} style={{...placement, opacity: effect.opacity * envelope * (1 - mix)}}/>
    <Img src={staticFile(next.file)} style={{...placement, opacity: effect.opacity * envelope * mix}}/>
  </>;
};

// The four corners are clockwise from top-left. Project the flat printed or
// display layer into the picture while leaving the original art registered.
export const planeStyle = (plane: PicturePlane, width: number, height: number): React.CSSProperties => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = plane.map(([x, y]) => [x * WIDTH, y * HEIGHT]);
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  const determinant = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - sy * dx2) / determinant;
  const h = (sy * dx1 - sx * dy1) / determinant;
  const a = (x1 - x0 + g * x1) / width;
  const b = (x3 - x0 + h * x3) / height;
  const d = (y1 - y0 + g * y1) / width;
  const e = (y3 - y0 + h * y3) / height;
  return {
    position: 'absolute', left: 0, top: 0, width, height, transformOrigin: '0 0',
    transform: `matrix3d(${a},${d},0,${g / width},${b},${e},0,${h / height},0,0,1,0,${x0},${y0},0,1)`,
  };
};

const penMarks = [
  'M -23 -3 C -21 -16 17 -17 25 -3 C 31 12 -6 19 -22 9 C -27 5 -27 -1 -23 -4',
  'M -26 10 Q -5 15 26 8',
  'M -25 0 C -27 -8 -12 -17 9 -14 C 29 -12 31 6 17 12 C 6 19 -21 14 -25 5',
  'M -14 8 Q -7 6 -4 13 Q 8 -2 17 -5',
];
const weekdays = ['一','二','三','四','五','六','日'];
const columns = 7;
const margin = 34;
const cellWidth = 92;
const cellHeight = 78;
const gridTop = 202;
const finalLoop = 'M -38 9 C -47 -7 -34 -24 -9 -27 C 18 -31 41 -27 45 -8 C 53 10 29 26 -3 28 C -25 30 -44 22 -43 9 C -42 3 -38 -4 -34 -7';

export const CalendarPage: React.FC<{calendar: Calendar}> = ({calendar}) => {
  const frame = useCurrentFrame();
  const {year, month, day, draw, plane} = calendar;
  const written = interpolate(frame / FPS, draw, [0, 1], clamp);
  const dayCount = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % columns;
  const rowCount = Math.ceil((dayCount + offset) / columns);
  const gridBottom = gridTop + rowCount * cellHeight;
  return <div style={planeStyle(plane, 712, 760)}>
    <svg width="100%" height="100%" viewBox="0 0 712 760" style={{overflow: 'hidden'}}>
      <g fill="#635345" fontFamily='"Noto Serif SC Variable", "Songti SC", serif'>
        <text x={margin} y="63" fontSize="31" letterSpacing="5" opacity=".8">{year}</text>
        <text x={margin} y="126" fontSize="57" fontWeight="650">{month} 月</text>
        <path d="M34 148 H678" stroke="#82664c" strokeOpacity=".53"/>
        {weekdays.map((label, column) => <text key={label} x={margin + (column + .5) * cellWidth} y="181"
          fontSize="21" textAnchor="middle" opacity=".82">{label}</text>)}
        <g stroke="#856e59" strokeOpacity=".32" strokeWidth="1.5">
          {Array.from({length: rowCount + 1}, (_, row) => <path key={row}
            d={`M${margin} ${gridTop + row * cellHeight} H${margin + columns * cellWidth}`}/>)}
          {Array.from({length: columns + 1}, (_, column) => <path key={column}
            d={`M${margin + column * cellWidth} ${gridTop} V${gridBottom}`}/>)}
        </g>
        {Array.from({length: dayCount}, (_, index) => {
          const date = index + 1;
          const column = (index + offset) % columns;
          const row = Math.floor((index + offset) / columns);
          const x = margin + (column + .5) * cellWidth;
          const y = gridTop + (row + .50) * cellHeight;
          return <g key={date} transform={`translate(${x} ${y})`}>
            <text y="9" fill={column >= 5 ? '#835f55' : '#514739'} fontSize="28"
              textAnchor="middle" opacity={date > day ? .81 : .95}>{date}</text>
            {date < day ? <path d={penMarks[(date + row) % penMarks.length]} fill="none" stroke="#976c60"
              strokeWidth={date % 3 === 0 ? '2.6' : '1.9'} strokeLinecap="round" opacity={date % 4 === 0 ? .72 : .55}
              transform={`translate(${date % 3 - 1} ${(date + column) % 5 - 2}) rotate(${date % 5 * 3 - 6})`}/> : null}
            {date === day && written > 0 ? <path d={finalLoop} fill="none" stroke="#9a4035" strokeWidth="4.2"
              pathLength="1" strokeDasharray="1" strokeDashoffset={1 - written} strokeLinecap="round" opacity=".94"/> : null}
          </g>;
        })}
        <text x="649" y="706" textAnchor="end" fill="#8b5d4d" fontSize="28" letterSpacing="3"
          transform="rotate(-3 649 706)" opacity=".87">第 300 天</text>
      </g>
    </svg>
  </div>;
};

export const PhoneLightOnPlate: React.FC<{src: string; light: PhoneLight}> = ({src, light}) => {
  const frame = useCurrentFrame();
  const time = frame / FPS;
  const pulse = light.pulse ? 1 - light.pulse.depth * .5 *
    (1 - Math.cos(2 * Math.PI * Math.max(0, time - light.rise[1]) / light.pulse.period)) : 1;
  const opacity = interpolate(time, light.rise, [0, .68], clamp) * pulse;
  const [x, y] = light.center;
  const [rx, ry] = light.radii;
  return <Img src={src} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
    filter: 'brightness(1.24) saturate(.82)', opacity,
    maskImage: `radial-gradient(ellipse ${rx * WIDTH}px ${ry * HEIGHT}px at ${x * 100}% ${y * 100}%, #000 8%, transparent 100%)`,
  }}/>;
};

// A quiet cool spill from the phone, positioned per shot rather than pulsing
// across the entire frame. The original face and screen are never animated.
export const ScreenGlowOnPlate: React.FC<{glow: ScreenGlow}> = ({glow}) => {
  const time = useCurrentFrame() / FPS;
  const amount = interpolate(time, glow.rise, [0, glow.opacity], clamp);
  const [x, y] = glow.center;
  const [rx, ry] = glow.radii;
  return <div style={{position: 'absolute', inset: 0, opacity: amount, pointerEvents: 'none',
    mixBlendMode: 'screen', background: `radial-gradient(ellipse ${rx * WIDTH}px ${ry * HEIGHT}px at ${x * 100}% ${y * 100}%, #c4dbe9 0%, #8caebd66 38%, transparent 100%)`}}/>;
};
