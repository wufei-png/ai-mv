import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame,
} from 'remotion';
import edit from '../../../works/xiang-yu/full-v001.json';
import motion from '../../../works/xiang-yu/motion-v002.json';
import type {Cue} from './xiang-yu';
import {CampActors} from './xiang-yu-cut-v002';

type Shot = {id: string; at: number; asset: string; stage?: string; motion: string; tone: string; beat: string};
type SpriteScene = {shotId: string; kind: 'washing-cycle' | 'riding-cycle' | 'hair-cycle' | 'willow-cycle' | 'ribbon-cycle';
  plate: string; atlas: string; columns: number; rows: number;
  frameHold: number; playback?: string; video?: string; videoDurationSeconds?: number;
  placement: {left: number; top: number; width: number; height: number}};
type VideoScene = {shotId: string; kind: 'video'; video: string; videoDurationSeconds: number};
type MotionScene = SpriteScene | VideoScene;
const shots: Shot[] = edit.shots;
const animatedScenes = motion.scenes as MotionScene[];
const starts = shots.map((shot) => Math.ceil(shot.at * edit.fps - 1e-7));
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const smooth = {...clamp, easing: Easing.inOut(Easing.sin)};

const SpriteCycle: React.FC<{scene: SpriteScene; frame: number; progress: number}> = ({scene, frame, progress}) => {
  const rawIndex = Math.floor(frame / scene.frameHold);
  const count = scene.columns * scene.rows;
  const index = scene.playback === 'once' ? Math.min(rawIndex, count - 1) : rawIndex % count;
  const column = index % scene.columns;
  const row = Math.floor(index / scene.columns);
  const {placement} = scene;
  const riding = scene.kind === 'riding-cycle';
  const scale = riding ? 1 - 0.23 * progress : 1;
  const left = placement.left + (riding ? progress * 130 : 0);
  const top = placement.top - (riding ? progress * 45 : 0);
  return <>
    {riding && <div style={{position: 'absolute', left: left + placement.width * 0.31,
      top: top + placement.height * 0.9, width: placement.width * 0.4 * scale, height: 15,
      borderRadius: '50%', background: 'rgba(19,24,34,.3)', filter: 'blur(5px)'}}/>}
    <div style={{position: 'absolute', left, top, width: placement.width, height: placement.height,
      transform: `scale(${scale})`, transformOrigin: 'center bottom',
      backgroundImage: `url(${staticFile(`runtime/${scene.atlas}`)})`,
      backgroundSize: `${scene.columns * 100}% ${scene.rows * 100}%`,
      backgroundPosition: `${column * 100 / (scene.columns - 1)}% ${row * 100 / (scene.rows - 1)}%`,
      backgroundRepeat: 'no-repeat', imageRendering: 'pixelated'}}/>
  </>;
};

const Water: React.FC<{frame: number; washing: boolean; asset: string}> = ({frame, washing, asset}) => (
  <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    {Array.from({length: washing ? 6 : 16}, (_, i) => {
      const p = ((frame + i * 17) % 90) / 90;
      const x = washing ? 1060 + (i % 3) * 45
        : asset === 'jiangnan-dream-v001.png' ? 1000 + (i * 139) % 600 : 520 + (i * 139) % 1080;
      const y = washing ? 720 + (i % 2) * 12 : 610 + (i * 41) % 170;
      return <ellipse key={i} cx={x} cy={y} rx={10 + p * (washing ? 80 : 40)} ry={2 + p * 6}
        fill="none" stroke="#f5e6c9" strokeWidth={washing ? 2.5 : 1.5} opacity={(1 - p) * (washing ? 0.42 : 0.2)}/>;
    })}
  </svg>
);

const Atmosphere: React.FC<{tone: string; asset: string; frame: number}> = ({tone, asset, frame}) => {
  const isRain = tone === 'rain' || asset === 'jiangnan-dream-v001.png';
  const isSnow = asset === 'snow-hairpin-v001.png';
  const isPetal = tone === 'spring';
  const count = isRain ? 35 : isSnow ? 28 : isPetal ? 22 : 18;
  return <>
    {isRain && <AbsoluteFill style={{opacity: 0.26, transform: `translateY(${(frame * 11) % 64 - 64}px)`,
      height: '120%', backgroundImage: 'repeating-linear-gradient(102deg, transparent 0px, transparent 58px, rgba(222,235,247,.28) 59px, transparent 61px)',
      backgroundSize: '84px 64px', pointerEvents: 'none'}}/>}
    {(tone === 'cool' || tone === 'dream') && <AbsoluteFill style={{opacity: 0.23,
      transform: `translateX(${Math.sin(frame / 80) * 45}px)`, pointerEvents: 'none',
      background: 'radial-gradient(ellipse 650px 100px at 40% 68%,rgba(208,222,233,.26),transparent 72%)'}}/>}
    {Array.from({length: count}, (_, i) => {
      const speed = isRain ? 7 + (i % 4) : isSnow ? 0.8 + (i % 4) * 0.14 : isPetal ? 0.6 + (i % 3) * 0.12 : -0.3 - (i % 3) * 0.08;
      const x = (105 + i * 379 + Math.sin(frame / 45 + i) * (isRain ? 2 : 35)) % 1830;
      const y = ((i * 197 + frame * speed) % 1100 + 1100) % 1100;
      const size = isRain ? 2 : isSnow ? 4 + i % 4 : isPetal ? 4 + i % 4 : 2 + i % 4;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: size,
        height: isRain ? 25 + (i % 4) * 7 : size, borderRadius: isRain ? 0 : '50%',
        transform: isRain ? 'rotate(11deg)' : undefined,
        background: isRain || isSnow ? '#e0e9f2' : isPetal ? '#f0d3b0' : '#e4b780',
        opacity: isRain ? 0.2 : isSnow ? 0.42 : isPetal ? 0.38 : 0.26}}/>;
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
  const scene = animatedScenes.find((candidate) => candidate.shotId === shot.id);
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
        {scene?.video ? <Sequence from={start} durationInFrames={end - start} layout="none">
          <OffthreadVideo src={staticFile(`runtime/motion-v002/${scene.video}`)} muted
            playbackRate={(scene.videoDurationSeconds ?? 1) / ((end - start) / edit.fps)}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}/>
        </Sequence> : <Img src={staticFile(`runtime/${scene && scene.kind !== 'video' ? scene.plate : shot.asset}`)}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}/>}
        {!scene?.video && (scene?.kind === 'washing-cycle' || ['river-v001.png', 'ribbon-river-v001.png', 'sea-dream-v001.png', 'jiangnan-dream-v001.png'].includes(shot.asset)) &&
          <Water frame={frame - start} washing={scene?.kind === 'washing-cycle'} asset={shot.asset}/>}
        {scene && scene.kind !== 'video' && !scene.video && <SpriteCycle scene={scene} frame={frame - start} progress={progress}/>}
        {shot.stage === 'camp' && <CampActors frame={frame - start}/>}
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 16% 68%, ${glow}, transparent 55%)`}}/>
      <Atmosphere tone={shot.tone} asset={shot.asset} frame={frame - start}/>
    </AbsoluteFill>
  );
};

export const XiangYuMotionV002: React.FC<{cues: Cue[]}> = ({cues}) => {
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
