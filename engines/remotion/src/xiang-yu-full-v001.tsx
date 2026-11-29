import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, staticFile, useCurrentFrame,
} from 'remotion';
import edit from '../../../works/xiang-yu/full-v001.json';
import type {Cue} from './xiang-yu';
import {CampActors} from './xiang-yu-cut-v002';

type Shot = {id: string; at: number; asset: string; stage?: string; motion: string; tone: string; beat: string};
const shots: Shot[] = edit.shots;
const starts = shots.map((shot) => Math.ceil(shot.at * edit.fps - 1e-7));
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const smooth = {...clamp, easing: Easing.inOut(Easing.sin)};

const Atmosphere: React.FC<{tone: string; asset: string; frame: number}> = ({tone, asset, frame}) => {
  const isRain = tone === 'rain';
  const isSnow = asset === 'snow-hairpin-v001.png';
  const isPetal = tone === 'spring';
  const count = isRain ? 25 : isSnow ? 20 : isPetal ? 12 : 10;
  return <>
    {Array.from({length: count}, (_, i) => {
      const speed = isRain ? 7 + (i % 4) : isSnow ? 0.8 + (i % 4) * 0.14 : isPetal ? 0.6 + (i % 3) * 0.12 : -0.3 - (i % 3) * 0.08;
      const x = (105 + i * 379 + Math.sin(frame / 65 + i) * (isRain ? 2 : 14)) % 1830;
      const y = ((i * 197 + frame * speed) % 1100 + 1100) % 1100;
      const size = isRain ? 2 : isSnow ? 3 + i % 3 : 2 + i % 3;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: size,
        height: isRain ? 25 + (i % 4) * 7 : size, borderRadius: isRain ? 0 : '50%',
        transform: isRain ? 'rotate(11deg)' : undefined,
        background: isRain || isSnow ? '#e0e9f2' : isPetal ? '#f0d3b0' : '#e4b780',
        opacity: isRain ? 0.12 : isSnow ? 0.28 : 0.16}}/>;
    })}
  </>;
};

const ShotLayer: React.FC<{shot: Shot; index: number; frame: number}> = ({shot, index, frame}) => {
  const start = starts[index];
  const next = starts[index + 1] ?? edit.durationFrames;
  const hasNext = index < shots.length - 1;
  if (frame < start || (hasNext && frame >= next + edit.transitionFrames)) return null;
  const end = next + (hasNext ? edit.transitionFrames : 0);
  const progress = interpolate(frame, [start, end], [0, 1], smooth);
  const opacity = index === 0 ? 1 : interpolate(frame, [start, start + edit.transitionFrames], [0, 1], clamp);
  const scale = shot.motion === 'push' ? 1.045 + progress * 0.07
    : shot.motion === 'pull' ? 1.115 - progress * 0.07 : 1.08;
  const x = shot.motion === 'left' ? 24 - progress * 48 : shot.motion === 'right' ? -24 + progress * 48 : 0;
  const y = shot.motion === 'push' ? -progress * 5 : 0;
  const glow = shot.tone === 'warm' ? 'rgba(255,172,81,.09)'
    : shot.tone === 'spring' ? 'rgba(255,222,163,.055)'
      : shot.tone === 'dream' ? 'rgba(245,232,211,.055)' : 'rgba(136,172,220,.05)';
  return (
    <AbsoluteFill style={{opacity, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${scale})`}}>
        <Img src={staticFile(`runtime/${shot.asset}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}}/>
        {shot.stage === 'camp' && <CampActors frame={frame - start}/>}
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 16% 68%, ${glow}, transparent 55%)`}}/>
      <Atmosphere tone={shot.tone} asset={shot.asset} frame={frame - start}/>
    </AbsoluteFill>
  );
};

export const XiangYuFullV001: React.FC<{cues: Cue[]}> = ({cues}) => {
  const frame = useCurrentFrame();
  const [fontGate] = useState(() => delayRender('Wait for local Chinese font'));
  useEffect(() => {
    document.fonts.ready.then(() => continueRender(fontGate)).catch(() => continueRender(fontGate));
  }, [fontGate]);

  const active = cues.find((cue) => frame >= cue.startFrame && frame < cue.endFrame);
  const captionOpacity = active ? Math.min(
    interpolate(frame, [active.startFrame, active.startFrame + 8], [0, 1], clamp),
    interpolate(frame, [active.endFrame - 8, active.endFrame], [1, 0], clamp),
  ) : 0;
  const titleOpacity = interpolate(frame, [30, 60, 435, 490], [0, 1, 1, 0], clamp);
  const entrance = interpolate(frame, [0, 30], [1, 0], clamp);
  const ending = interpolate(frame, [edit.durationFrames - 80, edit.durationFrames - 1], [0, 0.97], clamp);

  return (
    <AbsoluteFill style={{backgroundColor: '#101522', overflow: 'hidden', color: '#f3e8d2'}}>
      <link rel="stylesheet" href={staticFile('runtime/font/index.css')}/>
      <Audio src={staticFile('runtime/full-v001/source.wav')}/>
      {shots.map((shot, index) => <ShotLayer key={shot.id} shot={shot} index={index} frame={frame}/>)}
      <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(8,12,22,.10),transparent 28%,transparent 62%,rgba(8,12,22,.72))'}}/>
      <div style={{position: 'absolute', top: 120, left: 155, opacity: titleOpacity,
        fontFamily: '"Noto Serif SC Variable", serif', color: '#ead8b8', textShadow: '0 3px 16px #101522'}}>
        <div style={{fontSize: 78, letterSpacing: 20}}>项 虞</div>
        <div style={{fontSize: 27, letterSpacing: 5, marginTop: 20}}>陈默之 · 像素叙事 MV</div>
      </div>
      <div style={{position: 'absolute', left: '8%', width: '84%', bottom: 110, textAlign: 'center',
        fontFamily: '"Noto Serif SC Variable", serif', fontSize: 58, fontWeight: 600,
        letterSpacing: 3, lineHeight: 1.35, opacity: captionOpacity,
        color: '#f4eddd', textShadow: '0 3px 8px #080a10, 0 1px 2px #080a10'}}>
        {active?.text ?? ''}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 24, background: '#090d16'}}/>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 24, background: '#090d16'}}/>
      <AbsoluteFill style={{backgroundColor: '#090d16', opacity: Math.max(entrance, ending), pointerEvents: 'none'}}/>
    </AbsoluteFill>
  );
};
