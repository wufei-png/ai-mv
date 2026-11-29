import React from 'react';
import {AbsoluteFill, interpolate, random} from 'remotion';
import {HEIGHT, WIDTH, clamp} from './mobile-lover-overlays';

type Point = [number, number];

const columns = 7;
const rows = 5;
const vertex = (column: number, row: number): Point => {
  const spread = (at: number, count: number, label: string) =>
    at === 0 || at === count ? at / count : (at + (random(label) - .5) * .56) / count;
  return [spread(column, columns, `paper-x-${column}-${row}`), spread(row, rows, `paper-y-${column}-${row}`)];
};

const pieces = Array.from({length: rows * columns}, (_, index) => {
  const row = Math.floor(index / columns);
  const column = index % columns;
  const tl = vertex(column, row);
  const tr = vertex(column + 1, row);
  const br = vertex(column + 1, row + 1);
  const bl = vertex(column, row + 1);
  return index % 5 === 1 || index % 5 === 3 ? [[tl, tr, bl], [tr, br, bl]] : [[tl, tr, br, bl]];
}).flat().map((polygon, index) => {
  const xs = polygon.map(([x]) => x);
  const ys = polygon.map(([, y]) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const width = Math.max(...xs) - left;
  const height = Math.max(...ys) - top;
  const shape = polygon.map(([x, y]) => `${(x - left) / width * 100}% ${(y - top) / height * 100}%`).join(', ');
  return {
    index, left, top, width, height, shape,
    stall: random(`paper-stall-${index}`),
    drift: random(`paper-drift-${index}`),
    spin: random(`paper-twist-${index}`),
  };
});

// A second fragment profile keeps the original pixels and releases each row
// in order. The smaller travel, rotation and early fade follow the visual
// rhythm of the Keepsake Quest loss dissolve.
const softColumns = 6;
const softRows = 4;
const softVertex = (column: number, row: number): Point => {
  const jitter = (position: number, count: number, label: string) =>
    position === 0 || position === count ? position / count : (position + (random(label) - .5) * .34) / count;
  return [jitter(column, softColumns, `soft-x-${column}-${row}`), jitter(row, softRows, `soft-y-${column}-${row}`)];
};
const softPieces = Array.from({length: softRows * softColumns}, (_, index) => {
  const row = Math.floor(index / softColumns);
  const column = index % softColumns;
  const tl = softVertex(column, row);
  const tr = softVertex(column + 1, row);
  const br = softVertex(column + 1, row + 1);
  const bl = softVertex(column, row + 1);
  return index % 7 === 1 ? [[tl, tr, bl], [tr, br, bl]] : [[tl, tr, br, bl]];
}).flat().map((polygon, index) => {
  const xs = polygon.map(([x]) => x);
  const ys = polygon.map(([, y]) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const width = Math.max(...xs) - left;
  const height = Math.max(...ys) - top;
  const shape = polygon.map(([x, y]) => `${(x - left) / width * 100}% ${(y - top) / height * 100}%`).join(', ');
  return {index, left, top, width, height, shape,
    delay: random(`soft-delay-${index}`), drift: random(`soft-drift-${index}`), spin: random(`soft-spin-${index}`)};
});

export const SoftWindPeel: React.FC<{frame: number; frames: number; angle: number; children: React.ReactNode}> =
  ({frame, frames, angle, children}) => {
    const progress = frame / (frames - 1);
    if (progress <= .07) return <AbsoluteFill>{children}</AbsoluteFill>;
    if (progress >= 1) return null;
    const radians = angle * Math.PI / 180;
    const windX = Math.sin(radians);
    const windY = -Math.cos(radians);
    return <AbsoluteFill>
      {softPieces.map(({index, left, top, width, height, shape, delay, drift, spin}) => {
        const release = .08 + (top + height / 2) * .34 + delay * .045;
        const movement = interpolate(progress, [release, 1], [0, 1], clamp);
        const eased = Math.sin(movement * Math.PI / 2);
        const travel = eased * (105 + 105 * drift);
        const opacity = interpolate(movement, [.38, 1], [1, 0], clamp);
        if (opacity === 0) return null;
        const rotation = (spin - .5) * 28 * eased;
        const scale = 1 - (.18 + .12 * drift) * eased;
        return <div key={index} style={{position: 'absolute', left: left * WIDTH, top: top * HEIGHT,
          width: width * WIDTH, height: height * HEIGHT, opacity,
          transform: `translate(${windX * travel}px, ${windY * travel - eased * 22}px) rotate(${rotation}deg) scale(${scale})`}}>
          <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${shape})`}}>
            <div style={{position: 'absolute', width: WIDTH, height: HEIGHT, left: -left * WIDTH, top: -top * HEIGHT}}>
              {children}
            </div>
          </div>
        </div>;
      })}
    </AbsoluteFill>;
  };

export const WindPeel: React.FC<{frame: number; frames: number; angle: number; children: React.ReactNode}> =
  ({frame, frames, angle, children}) => {
    const progress = frame / (frames - 1);
    if (progress <= .08) return <AbsoluteFill>{children}</AbsoluteFill>;
    if (progress >= 1) return null;
    const radians = angle * Math.PI / 180;
    const windX = Math.sin(radians);
    const windY = -Math.cos(radians);
    return <AbsoluteFill>
      {pieces.map((piece) => {
        const {index, left, top, width, height, shape, stall, drift, spin} = piece;
        const leading = (left + width / 2 - .5) * windX + (top + height / 2 - .5) * windY;
        const releaseAt = .12 + (.59 - leading) * .40 + (stall - .5) * .16;
        const lifted = interpolate(progress, [releaseAt, .98], [0, 1], clamp);
        const travel = lifted * (.32 + .68 * lifted);
        const sweep = travel * (880 + drift * 530);
        const flutter = Math.sin(lifted * Math.PI * 2) * 34 * lifted;
        const x = sweep * windX - flutter * windY;
        const y = sweep * windY + flutter * windX - travel * 42;
        const opacity = interpolate(lifted, [.73, 1], [1, 0], clamp);
        if (opacity === 0) return null;
        return <div key={index} style={{position: 'absolute', left: left * WIDTH, top: top * HEIGHT,
          width: width * WIDTH, height: height * HEIGHT, opacity,
          transform: `perspective(850px) translate(${x}px, ${y}px) rotate(${travel * (spin - .5) * 105}deg) rotateX(${travel * (36 + drift * 37)}deg) rotateY(${travel * (spin - .5) * 125}deg)`,
          filter: lifted > 0 ? `drop-shadow(0 3px 6px rgba(10,19,25,${.3 * Math.sin(lifted * Math.PI)}))` : undefined,
        }}>
          <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${shape})`}}>
            <div style={{position: 'absolute', width: WIDTH, height: HEIGHT, left: -left * WIDTH, top: -top * HEIGHT}}>
              {children}
            </div>
          </div>
        </div>;
      })}
    </AbsoluteFill>;
  };
