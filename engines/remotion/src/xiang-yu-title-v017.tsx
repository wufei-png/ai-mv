import React from 'react';
import {Easing, interpolate, staticFile} from 'remotion';

// Each path reveals existing cover pixels. Small exclusions keep two detached
// fragments of later strokes from appearing beside the long left stroke of 虞.
const strokes = [
  {d: 'M 54 94 C 65 91 88 82 106 78', w: 23, n: 10},
  {d: 'M 88 84 C 83 105 71 130 64 143', w: 23, n: 11},
  {d: 'M 32 140 C 45 149 51 151 62 145 C 73 139 84 130 96 120', w: 25, n: 13},
  {d: 'M 120 69 C 138 64 156 55 173 56', w: 26, n: 10},
  {d: 'M 146 65 L 137 81', w: 15, n: 6},
  {d: 'M 121 96 L 128 133', w: 20, n: 8},
  {d: 'M 130 97 C 146 90 159 83 170 87 C 176 90 171 112 168 136', w: 26, n: 13},
  {d: 'M 150 103 C 151 123 146 145 130 158 C 116 170 99 177 80 183', w: 24, n: 17},
  {d: 'M 151 137 C 163 145 176 157 182 169', w: 25, n: 11},
  {d: 'M 283 46 C 288 53 288 62 286 72', w: 23, n: 8},
  {d: 'M 266 82 C 281 79 305 74 320 74', w: 28, n: 11},
  {d: 'M 267 83 C 266 109 262 129 252 148 C 240 171 225 181 211 191', w: 23, n: 16},
  {d: 'M 279 100 C 290 100 301 96 309 94', w: 20, n: 7},
  {d: 'M 276 116 C 286 115 300 111 311 110', w: 19, n: 7},
  {d: 'M 276 132 C 286 129 305 126 315 125', w: 20, n: 8},
  {d: 'M 268 151 C 284 148 306 142 322 138', w: 23, n: 10},
  {d: 'M 299 140 C 291 153 281 166 270 173 C 262 178 254 180 247 181', w: 23, n: 12},
  {d: 'M 302 143 C 313 154 324 164 338 172 C 353 181 372 174 397 160', w: 25, n: 18},
] as const;

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const cover = staticFile('runtime/title-v015/cover-v007-no-scar.jpg');

export const XiangYuTitleV017: React.FC<{frame: number; instance: 'opening' | 'closing'}> = ({frame, instance}) => {
  if (frame < 25 || frame > 254) return null;
  const closing = instance === 'closing';
  const opacity = interpolate(frame, closing ? [30, 39, 210, 253] : [30, 39, 226, 252], [0, 1, 1, 0], clamp);
  const id = (name: string) => `title-${name}-v017-${instance}`;
  let start = 34;
  const progress = strokes.map((stroke, i) => {
    const begin = start;
    const duration = stroke.n * 0.7;
    start += duration + (i === 8 ? 5 : 0.5);
    return interpolate(frame, [begin, begin + duration], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  });
  return <svg viewBox="0 0 450 230" style={{position: 'absolute', left: 696, top: 661, width: 545, height: 278,
    opacity, overflow: 'visible', pointerEvents: 'none', filter: 'drop-shadow(1px 3px 3px rgba(5,8,15,.82))'}}>
    <defs>
      <filter id={id('ink')} colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.2 3.6 1.2 0 -4.08"/>
      </filter>
      <clipPath id={id('before-inner-strokes')} clipPathUnits="userSpaceOnUse">
        <path fillRule="evenodd" clipRule="evenodd" d="M 0 0 H 450 V 230 H 0 Z M 268 109 H 278 V 120 H 268 Z M 253 148 H 265 V 162 H 253 Z"/>
      </clipPath>
      <clipPath id={id('before-lower-stroke')} clipPathUnits="userSpaceOnUse">
        <path fillRule="evenodd" clipRule="evenodd" d="M 0 0 H 450 V 230 H 0 Z M 253 148 H 265 V 162 H 253 Z"/>
      </clipPath>
      <mask id={id('shape')} style={{maskType: 'alpha'}} maskUnits="userSpaceOnUse" x="0" y="0" width="450" height="230">
        <image href={cover} x="-575" y="-620" width="1586" height="992" filter={`url(#${id('ink')})`}/>
      </mask>
      <mask id={id('writing')} style={{maskType: 'alpha'}} maskUnits="userSpaceOnUse" x="0" y="0" width="450" height="230">
        {strokes.map((stroke, i) => {
          const clip = i >= 9 && i <= 12 ? id('before-inner-strokes')
            : i === 13 || i === 14 ? id('before-lower-stroke') : undefined;
          return <path key={stroke.d} d={stroke.d} fill="none" stroke="white" strokeWidth={stroke.w}
            opacity={progress[i] > 0 ? 1 : 0} clipPath={clip ? `url(#${clip})` : undefined}
            strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress[i]}/>;
        })}
        {/* Restore the thin edge at the beginning of the lower stroke, only as that stroke is written. */}
        <path d="M 256 151 C 256 154 258 157 259 158" fill="none" stroke="white" strokeWidth={3}
          opacity={progress[15] > 0 ? 1 : 0} strokeLinecap="round" strokeLinejoin="round"
          pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress[15]}/>
      </mask>
    </defs>
    <g mask={`url(#${id('shape')})`}>
      <g mask={`url(#${id('writing')})`}>
        <image href={cover} x="-575" y="-620" width="1586" height="992"/>
      </g>
    </g>
  </svg>;
};
