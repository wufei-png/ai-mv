import React from 'react';

type DripPoint = {x: number; y: number; phase: number; period: number};

// Image-space points sit on the two exposed ends of each umbrella rim. The
// center is deliberately left clear of the characters and their faces.
const points: Record<string, DripPoint[]> = {
  'shelter-one': [
    {x: 345, y: 174, phase: 0, period: 67},
    {x: 394, y: 202, phase: 25, period: 79},
    {x: 447, y: 217, phase: 49, period: 73},
    {x: 1173, y: 203, phase: 19, period: 71},
    {x: 1220, y: 188, phase: 43, period: 83},
    {x: 1248, y: 174, phase: 61, period: 77},
  ],
  'shelter-two': [
    {x: 232, y: 176, phase: 12, period: 73},
    {x: 300, y: 223, phase: 38, period: 81},
    {x: 390, y: 255, phase: 60, period: 69},
    {x: 1300, y: 245, phase: 20, period: 77},
    {x: 1382, y: 214, phase: 47, period: 71},
    {x: 1428, y: 177, phase: 4, period: 83},
  ],
};

export const UmbrellaDripsV011: React.FC<{shotId: string; frame: number}> = ({shotId, frame}) => {
  const anchors = points[shotId];
  if (!anchors) return null;
  return <svg viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true"
    style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    {anchors.map((point, i) => {
      const age = (frame + point.phase) % point.period;
      const beadFrames = 13;
      if (age < beadFrames) {
        const radius = 0.7 + age / beadFrames * 0.9;
        return <ellipse key={i} cx={point.x} cy={point.y + radius * 0.8}
          rx={radius * 0.74} ry={radius} fill="#d7e3ed" opacity={0.45}/>;
      }
      const t = age - beadFrames;
      if (t >= 22) return null;
      const y = point.y + 2 + 0.37 * t * t;
      const x = point.x + 0.10 * t;
      const fade = t > 17 ? (22 - t) / 5 : 1;
      const trail = Math.min(5, Math.max(0, (t - 6) * 0.35));
      return <g key={i} opacity={0.52 * fade}>
        {trail > 0 && <line x1={x} y1={y - trail} x2={x} y2={y}
          stroke="#b9cedc" strokeWidth={0.8} strokeLinecap="round" opacity={0.32}/>}
        <ellipse cx={x} cy={y} rx={1.1} ry={1.6} fill="#e5eef3"/>
      </g>;
    })}
  </svg>;
};
