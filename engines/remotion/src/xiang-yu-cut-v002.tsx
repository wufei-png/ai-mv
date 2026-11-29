import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, staticFile, useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import edit from '../../../works/xiang-yu/remotion-cut-v002.json';
import type {Cue} from './xiang-yu';

type Shot = {
  id: string;
  startFrame: number;
  asset: string;
  stage: string;
  light: string;
  camera: {scaleFrom: number; scaleTo: number; xFrom: number; xTo: number; yFrom: number; yTo: number};
};

const shots: Shot[] = edit.shots;
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const smooth = {...clamp, easing: Easing.inOut(Easing.sin)};

const Actor: React.FC<{row: number; pose: number; x: number; y: number; opacity: number; flip?: boolean}> =
  ({row, pose, x, y, opacity, flip = false}) => (
    <div style={{
      position: 'absolute', left: x, top: y, width: 372, height: 496, opacity,
      transform: flip ? 'scaleX(-1)' : undefined,
      backgroundImage: `url(${staticFile('runtime/characters-v001.png')})`,
      backgroundSize: '400% 200%', backgroundPosition: `${pose * 100 / 3}% ${row * 100}%`,
      backgroundRepeat: 'no-repeat', imageRendering: 'pixelated',
    }}/>
  );

export const CampActors: React.FC<{frame: number}> = ({frame}) => {
  const bow = interpolate(frame, [62, 86], [0, 1], smooth);
  const y = 313 + Math.sin(frame / 25) * 1.5;
  return <>
    <Actor row={0} pose={1} x={555} y={y} opacity={1 - bow}/>
    <Actor row={0} pose={2} x={555} y={y} opacity={bow}/>
    <Actor row={1} pose={1} x={995} y={y} opacity={1 - bow} flip/>
    <Actor row={1} pose={2} x={995} y={y} opacity={bow} flip/>
  </>;
};

const ShotLayer: React.FC<{shot: Shot; nextStart: number; frame: number; index: number}> =
  ({shot, nextStart, frame, index}) => {
    const transition = edit.transitionFrames;
    if (frame < shot.startFrame || (index < shots.length - 1 && frame >= nextStart + transition)) return null;
    const end = nextStart + (index < shots.length - 1 ? transition : 0);
    const opacity = index === 0 ? 1 : interpolate(frame, [shot.startFrame, shot.startFrame + transition], [0, 1], clamp);
    const move = (from: number, to: number) => interpolate(frame, [shot.startFrame, end], [from, to], smooth);
    const {camera} = shot;
    const scale = move(camera.scaleFrom, camera.scaleTo);
    const x = move(camera.xFrom, camera.xTo);
    const y = move(camera.yFrom, camera.yTo);
    const glow = (shot.light === 'warm' ? 0.11 : 0.055) + Math.sin(frame / 17) * 0.012;
    return (
      <AbsoluteFill style={{opacity, overflow: 'hidden'}}>
        <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${scale})`}}>
          <Img src={staticFile(`runtime/${shot.asset}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}}/>
          {shot.stage === 'camp' && <CampActors frame={frame}/>}
        </AbsoluteFill>
        <AbsoluteFill style={{background: shot.light === 'warm'
          ? `radial-gradient(ellipse at 15% 68%, rgba(255,172,81,${glow}), transparent 53%)`
          : `radial-gradient(ellipse at 76% 28%, rgba(138,177,225,${glow}), transparent 48%)`}}/>
      </AbsoluteFill>
    );
  };

export const XiangYuCutV002: React.FC<{cues: Cue[]}> = ({cues}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const [fontGate] = useState(() => delayRender('Wait for local Chinese font'));
  useEffect(() => {
    document.fonts.ready.then(() => continueRender(fontGate)).catch(() => continueRender(fontGate));
  }, [fontGate]);

  const active = cues.find((cue) => frame >= cue.startFrame && frame < cue.endFrame);
  const captionOpacity = active ? Math.min(
    interpolate(frame, [active.startFrame, active.startFrame + 8], [0, 1], clamp),
    interpolate(frame, [active.endFrame - 8, active.endFrame], [1, 0], clamp),
  ) : 0;
  const titleOpacity = interpolate(frame, [0, 15, 65, 83], [0, 1, 1, 0], clamp);
  const ending = interpolate(frame, [durationInFrames - 36, durationInFrames - 1], [0, 0.62], clamp);

  return (
    <AbsoluteFill style={{backgroundColor: '#101522', overflow: 'hidden', color: '#f3e8d2'}}>
      <link rel="stylesheet" href={staticFile('runtime/font/index.css')}/>
      <Audio src={staticFile('runtime/excerpt.wav')}/>
      {shots.map((shot, index) => <ShotLayer key={shot.id} shot={shot}
        nextStart={shots[index + 1]?.startFrame ?? durationInFrames} frame={frame} index={index}/>)}
      <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(8,12,22,.12),transparent 28%,transparent 62%,rgba(8,12,22,.7))'}}/>
      {Array.from({length: 16}, (_, i) => {
        const x = 90 + ((i * 379) % 1750);
        const y = 840 - ((i * 137 + frame * (0.24 + (i % 3) * 0.08)) % 700);
        const opacity = (0.11 + ((i * 7) % 10) / 100) * (0.8 + 0.2 * Math.sin(frame / 16 + i));
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 2 + i % 3,
          height: 2 + i % 3, backgroundColor: '#e0ab73', opacity}}/>;
      })}
      <div style={{position: 'absolute', top: 105, left: 155, opacity: titleOpacity,
        fontFamily: '"Noto Serif SC Variable", serif', letterSpacing: 12, fontSize: 42,
        color: '#e2c9a3', textShadow: '0 2px 12px #101522'}}>
        项 虞 <span style={{fontSize: 30, letterSpacing: 4, marginLeft: 18}}>· 夜别</span>
      </div>
      <div style={{position: 'absolute', left: '10%', width: '80%', bottom: 110, textAlign: 'center',
        fontFamily: '"Noto Serif SC Variable", serif', fontSize: 58, fontWeight: 600,
        letterSpacing: 3, lineHeight: 1.35, opacity: captionOpacity,
        color: '#f4eddd', textShadow: '0 3px 8px #080a10, 0 1px 2px #080a10'}}>
        {active?.text ?? ''}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 24, background: '#090d16'}}/>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 24, background: '#090d16'}}/>
      <AbsoluteFill style={{backgroundColor: '#090d16', opacity: ending, pointerEvents: 'none'}}/>
    </AbsoluteFill>
  );
};
