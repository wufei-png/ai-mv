import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Audio, cancelRender, continueRender, delayRender, Easing, Freeze, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame,
} from 'remotion';
import edit from '../../../works/xiang-yu/full-v001.json';
import motion from '../../../works/xiang-yu/motion-v002.json';
import cut from '../../../works/xiang-yu/motion-v003.json';
import v004 from '../../../works/xiang-yu/motion-v004.json';
import v005 from '../../../works/xiang-yu/motion-v005.json';
import v006 from '../../../works/xiang-yu/motion-v006.json';
import v010 from '../../../works/xiang-yu/motion-v010.json';
import v011 from '../../../works/xiang-yu/motion-v011.json';
import v014 from '../../../works/xiang-yu/motion-v014.json';
import v016 from '../../../works/xiang-yu/motion-v016.json';
import type {Cue} from './xiang-yu';
import {CampActors} from './xiang-yu-cut-v002';
import {EnhancedAtmosphere} from './xiang-yu-atmosphere-v007';
import {UmbrellaDripsV011} from './xiang-yu-umbrella-drips-v011';
import {XiangYuScarV012} from './xiang-yu-scar-v012';
import {XiangYuTitleV015} from './xiang-yu-title-v015';
import {XiangYuTitleV017} from './xiang-yu-title-v017';

type Shot = {id: string; at: number; asset: string; stage?: string; motion: string; tone: string; beat: string};
type StyledCue = Cue & {emphasis?: {start: number; end: number}[]};
type PoseKey = {frame: number; pose: number};
type SpriteScene = {shotId: string; kind: 'washing-cycle' | 'riding-cycle' | 'hair-cycle' | 'willow-cycle' | 'ribbon-cycle' | 'hands-cycle';
  plate: string; atlas: string; columns: number; rows: number;
  frameHold: number; playback?: string; video?: string; videoDir?: string; videoDurationSeconds?: number; keyframes?: PoseKey[];
  placement: {left: number; top: number; width: number; height: number}};
type VideoScene = {shotId: string; kind: 'video'; video: string; videoDir?: string; videoDurationSeconds: number; freezeAtFrame?: number};
type BowScene = {shotId: string; kind: 'bow-couple'; plate: string; atlas: string; keyframes: PoseKey[];
  video?: string; videoDir?: string; videoDurationSeconds?: number};
type MotionScene = SpriteScene | VideoScene | BowScene;
type TransitionKind = 'crossfade' | 'mist-left' | 'mist-right' | 'warm' | 'dream' | 'rain' | 'ink' | 'ribbon' | 'cut';
type Transition = {type: TransitionKind; frames: number};
const changes = cut.shotOverrides as Record<string, Partial<Shot>>;
const shots: Shot[] = edit.shots.map((shot) => ({...shot, ...changes[shot.id]}));
const additions = cut.scenes as MotionScene[];
const removed = new Set<string>(cut.removeMotionFor);
const animatedScenes: MotionScene[] = [
  ...(motion.scenes as MotionScene[]).filter((scene) => !removed.has(scene.shotId) && !additions.some((item) => item.shotId === scene.shotId)),
  ...additions,
];
const transitions = cut.transitions as Record<string, Transition>;
const starts = shots.map((shot) => Math.ceil(shot.at * edit.fps - 1e-7));
type Timeline = {shots: Shot[]; starts: number[]; scenes: MotionScene[]; transitions: Record<string, Transition>; waterStyle: 'legacy' | 'calm-glints'; weatherMasks?: Record<string, string>; enhancedAtmosphere?: boolean; richerAtmosphere?: boolean; calligraphyLyrics?: boolean; softenDeepParticles?: boolean; unaccentedLyrics?: boolean; umbrellaDrips?: boolean; consistentScar?: boolean; squareParticles?: {countFactor: number; opacityFactor: number}; coverTitle?: boolean; correctedTitle?: boolean};
const baseline: Timeline = {shots, starts, scenes: animatedScenes, transitions, waterStyle: 'legacy'};
const v004Overrides = v004.shotOverrides as Record<string, Partial<Shot>>;
const v004Insertions = v004.insertAfter as Record<string, Shot[]>;
const v004Shots: Shot[] = shots.flatMap((shot) => [
  {...shot, ...v004Overrides[shot.id]},
  ...(v004Insertions[shot.id] ?? []),
]);
const v004Scenes = v004.scenes as MotionScene[];
const seedance: Timeline = {
  shots: v004Shots,
  starts: v004Shots.map((shot) => Math.ceil(shot.at * edit.fps - 1e-7)),
  scenes: [...animatedScenes.filter((scene) => !v004Scenes.some((item) => item.shotId === scene.shotId)), ...v004Scenes],
  transitions: {...transitions, ...(v004.transitions as Record<string, Transition>)},
  waterStyle: 'legacy',
};
const v005Static = new Set<string>(v005.staticShots);
const v005Overrides = v005.shotOverrides as Record<string, Partial<Shot>>;
const v005Insertions = v005.insertAfter as Record<string, Shot[]>;
const v005Shots = seedance.shots.flatMap((shot) => [
  {...shot, ...v005Overrides[shot.id], ...(v005Static.has(shot.id) ? {motion: 'still'} : {})},
  ...(v005Insertions[shot.id] ?? []),
]);
const v005Scenes = v005.sceneOverrides as MotionScene[];
const clearEdit: Timeline = {
  shots: v005Shots,
  starts: v005Shots.map((shot) => Math.ceil(shot.at * edit.fps - 1e-7)),
  scenes: [...seedance.scenes.filter((scene) => !v005Static.has(scene.shotId) && !v005Scenes.some((item) => item.shotId === scene.shotId)), ...v005Scenes],
  transitions: {...seedance.transitions, ...(v005.transitions as Record<string, Transition>)},
  waterStyle: 'calm-glints',
};
const v006Overrides = v006.shotOverrides as Record<string, Partial<Shot>>;
const shelteredEdit: Timeline = {
  ...clearEdit,
  shots: clearEdit.shots.map((shot) => ({...shot, ...v006Overrides[shot.id]})),
  weatherMasks: v006.weatherMasks,
};
const atmosphereEdit: Timeline = {...shelteredEdit, enhancedAtmosphere: true};
const artisticEdit: Timeline = {...atmosphereEdit, richerAtmosphere: true, calligraphyLyrics: true};
const subtleEdit: Timeline = {...artisticEdit, softenDeepParticles: true, unaccentedLyrics: true};
const v010Overrides = v010.shotOverrides as Record<string, Partial<Shot>>;
const umbrellaEdit: Timeline = {
  ...subtleEdit,
  shots: subtleEdit.shots.map((shot) => ({...shot, ...v010Overrides[shot.id]})),
  weatherMasks: {...subtleEdit.weatherMasks, ...v010.weatherMasks},
};
const v011Overrides = v011.shotOverrides as Record<string, Partial<Shot>>;
const umbrellaRainEdit: Timeline = {
  ...umbrellaEdit,
  shots: umbrellaEdit.shots.map((shot) => ({...shot, ...v011Overrides[shot.id]})),
  umbrellaDrips: true,
};
const scarEdit: Timeline = {...umbrellaRainEdit, consistentScar: true};
const softerSquaresEdit: Timeline = {...umbrellaRainEdit, squareParticles: v014.squareParticles};
const coverTitleEdit: Timeline = {...softerSquaresEdit, coverTitle: true};
const v016VideoByShot = new Map(v016.scenes.map((scene) => [scene.shotId, scene.file]));
const restoredMotionEdit: Timeline = {
  ...coverTitleEdit,
  scenes: coverTitleEdit.scenes.map((scene) => {
    const file = v016VideoByShot.get(scene.shotId);
    return file && scene.kind === 'video' ? {...scene, video: file, videoDir: 'seedance-v016'} : scene;
  }),
};
const bookendedTitleEdit: Timeline = {...restoredMotionEdit, correctedTitle: true};
const seedanceFreeReviewAssets: Record<string, string> = {
  'refrain-one-farewell': 'seedance-free-review/farewell.png',
  'bind-hair': 'seedance-free-review/hair-binding.png',
  'refrain-two-camp': 'seedance-free-review/camp-bow.png',
};
// Optional comparison only: user-approved input stills, not the provider's generated video frames.
const seedanceFreeReview: Timeline = {
  ...coverTitleEdit,
  shots: coverTitleEdit.shots.map((shot) => seedanceFreeReviewAssets[shot.id]
    ? {...shot, asset: seedanceFreeReviewAssets[shot.id], motion: 'still'} : shot),
  scenes: coverTitleEdit.scenes.filter((scene) => !(scene.kind === 'video' && scene.videoDir === 'seedance-v004')),
};
const transitionFor = (timeline: Timeline, shot: Shot): Transition =>
  timeline.transitions[shot.id] ?? {type: 'crossfade', frames: edit.transitionFrames};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const smooth = {...clamp, easing: Easing.inOut(Easing.sin)};

const poseAt = (keys: PoseKey[], frame: number) => {
  const nextIndex = keys.findIndex((key) => key.frame > frame);
  if (nextIndex <= 0) {
    const pose = nextIndex === 0 ? keys[0].pose : keys[keys.length - 1].pose;
    return {from: pose, to: pose, mix: 0};
  }
  const a = keys[nextIndex - 1];
  const b = keys[nextIndex];
  return {from: a.pose, to: b.pose, mix: a.pose === b.pose ? 0 : interpolate(frame, [a.frame, b.frame], [0, 1], smooth)};
};

const SpriteCycle: React.FC<{scene: SpriteScene; frame: number; progress: number}> = ({scene, frame, progress}) => {
  const rawIndex = Math.floor(frame / scene.frameHold);
  const count = scene.columns * scene.rows;
  const index = scene.playback === 'once' ? Math.min(rawIndex, count - 1) : rawIndex % count;
  const blend = scene.keyframes ? poseAt(scene.keyframes, frame) : {from: index, to: index, mix: 0};
  const {placement} = scene;
  const riding = scene.kind === 'riding-cycle';
  const scale = riding ? 1 - 0.23 * progress : 1;
  const left = placement.left + (riding ? progress * 130 : 0);
  const top = placement.top - (riding ? progress * 45 : 0);
  const layer = (pose: number, opacity: number, key: string) => {
    const column = pose % scene.columns;
    const row = Math.floor(pose / scene.columns);
    return <div key={key} style={{position: 'absolute', left, top, width: placement.width, height: placement.height,
      opacity, transform: `scale(${scale})`, transformOrigin: 'center bottom',
      backgroundImage: `url(${staticFile(`runtime/${scene.atlas}`)})`,
      backgroundSize: `${scene.columns * 100}% ${scene.rows * 100}%`,
      backgroundPosition: `${column * 100 / (scene.columns - 1)}% ${row * 100 / (scene.rows - 1)}%`,
      backgroundRepeat: 'no-repeat', imageRendering: 'pixelated'}}/>;
  };
  return <>
    {riding && <div style={{position: 'absolute', left: left + placement.width * 0.31,
      top: top + placement.height * 0.9, width: placement.width * 0.4 * scale, height: 15,
      borderRadius: '50%', background: 'rgba(19,24,34,.3)', filter: 'blur(5px)'}}/>}
    {layer(blend.from, 1 - blend.mix, 'from')}
    {blend.mix > 0 && layer(blend.to, blend.mix, 'to')}
  </>;
};

const BowActors: React.FC<{scene: BowScene; frame: number}> = ({scene, frame}) => {
  const blend = poseAt(scene.keyframes, frame);
  const layer = (pose: number, opacity: number, person: number, key: string) => {
    const column = (pose % 2) * 2 + person;
    const row = Math.floor(pose / 2);
    return <div key={key} style={{position: 'absolute', left: person === 0 ? 495 : 1055, top: 313,
      width: 372, height: 496, opacity, backgroundImage: `url(${staticFile(`runtime/${scene.atlas}`)})`,
      backgroundSize: '400% 200%', backgroundPosition: `${column * 100 / 3}% ${row * 100}%`,
      backgroundRepeat: 'no-repeat', imageRendering: 'pixelated'}}/>;
  };
  return <>{[0, 1].map((person) => <React.Fragment key={person}>
    {layer(blend.from, 1 - blend.mix, person, 'from')}
    {blend.mix > 0 && layer(blend.to, blend.mix, person, 'to')}
  </React.Fragment>)}</>;
};

// Four full-frame anchors are rendered separately for optional motion interpolation.
export const XiangYuHandsAnchorsV003: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = additions.find((item) => item.kind === 'hands-cycle') as SpriteScene;
  const anchorFrames = [0, 27, 44, 59];
  return <AbsoluteFill style={{backgroundColor: '#101522', overflow: 'hidden'}}>
    <Img src={staticFile(`runtime/${scene.plate}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}}/>
    <SpriteCycle scene={scene} frame={anchorFrames[Math.min(frame, anchorFrames.length - 1)]} progress={0}/>
  </AbsoluteFill>;
};

export const XiangYuBowAnchorsV003: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = additions.find((item) => item.kind === 'bow-couple') as BowScene;
  const anchorFrames = [0, 26, 41, 52];
  return <AbsoluteFill style={{backgroundColor: '#101522', overflow: 'hidden'}}>
    <Img src={staticFile(`runtime/${scene.plate}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}}/>
    <BowActors scene={scene} frame={anchorFrames[Math.min(frame, anchorFrames.length - 1)]}/>
  </AbsoluteFill>;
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

// Conservative regions sit inside the visible water of each background; no glints reach the bank.
const calmWaterRegions: Record<string, {x: number; y: number; width: number; height: number; color: string}> = {
  'river-v001.png': {x: 970, y: 540, width: 720, height: 70, color: '#c7dbe5'},
  'ribbon-river-v001.png': {x: 970, y: 540, width: 720, height: 70, color: '#c7dbe5'},
  'river-reflection-v003.png': {x: 1080, y: 505, width: 680, height: 95, color: '#d1e0e9'},
  'sea-dream-v001.png': {x: 1040, y: 395, width: 760, height: 155, color: '#ffe0bf'},
};
const CalmWater: React.FC<{frame: number; asset: string}> = ({frame, asset}) => {
  const region = calmWaterRegions[asset];
  if (!region) return null;
  return <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}} shapeRendering="crispEdges">
    {Array.from({length: 9}, (_, i) => {
      const width = 10 + (i * 13) % 25;
      const x = region.x + 8 + (i * 173) % (region.width - width - 16);
      const y = region.y + 4 + (i * 37) % (region.height - 8);
      const phase = frame / (36 + i * 3) + i * 1.7;
      return <rect key={i} x={x + Math.sin(phase) * 2} y={y} width={width} height={2}
        fill={region.color} opacity={0.04 + 0.10 * (0.5 + 0.5 * Math.sin(phase))}/>;
    })}
  </svg>;
};

const Atmosphere: React.FC<{tone: string; asset: string; frame: number}> = ({tone, asset, frame}) => {
  const isRain = tone === 'rain' || asset === 'jiangnan-dream-v001.png' || asset === 'jiangnan-eaves-v003.png';
  const isSnow = asset === 'snow-hairpin-v001.png' || asset === 'hairpin-close-v003.png';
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

const transitionStyle = (transition: Transition, frame: number, start: number): React.CSSProperties => {
  if (transition.frames === 0 || transition.type === 'cut') return {opacity: 1};
  const p = interpolate(frame, [start, start + transition.frames], [0, 1], smooth);
  const stop = p * 130;
  if (transition.type === 'mist-left' || transition.type === 'mist-right' || transition.type === 'rain' || transition.type === 'ribbon') {
    const direction = transition.type === 'mist-left' ? '90deg' : transition.type === 'mist-right' ? '270deg'
      : transition.type === 'rain' ? '165deg' : '115deg';
    return {opacity: Math.min(1, p * 4), maskImage: `linear-gradient(${direction}, #000 ${stop - 30}%, transparent ${stop}%)`};
  }
  if (transition.type === 'dream') return {opacity: p, filter: `blur(${(1 - p) * 8}px)`};
  if (transition.type === 'warm') return {opacity: p, filter: `brightness(${1 + 0.10 * Math.sin(Math.PI * p)})`};
  if (transition.type === 'ink') return {opacity: p, filter: `brightness(${0.72 + 0.28 * p})`};
  return {opacity: p};
};

const ShotLayer: React.FC<{shot: Shot; index: number; frame: number; timeline: Timeline}> = ({shot, index, frame, timeline}) => {
  const start = timeline.starts[index];
  const next = timeline.starts[index + 1] ?? edit.durationFrames;
  const hasNext = index < timeline.shots.length - 1;
  const outgoingFrames = hasNext ? transitionFor(timeline, timeline.shots[index + 1]).frames : 0;
  if (frame < start || (hasNext && frame >= next + outgoingFrames)) return null;
  const end = next + outgoingFrames;
  const progress = interpolate(frame, [start, end], [0, 1], smooth);
  const scene = timeline.scenes.find((candidate) => candidate.shotId === shot.id);
  const entranceStyle = index === 0 ? {opacity: 1} : transitionStyle(transitionFor(timeline, shot), frame, start);
  const weatherMask = timeline.weatherMasks?.[shot.id];
  const rainScene = shot.tone === 'rain' || shot.asset === 'jiangnan-dream-v001.png' || shot.asset === 'jiangnan-eaves-v003.png';
  const atmosphere = timeline.enhancedAtmosphere && !rainScene
    ? <EnhancedAtmosphere shot={shot} frame={frame - start} richer={timeline.richerAtmosphere}
      softenDeep={timeline.softenDeepParticles} squareParticles={timeline.squareParticles}/>
    : <Atmosphere tone={shot.tone} asset={shot.asset} frame={frame - start}/>;
  const seedanceVideo = scene?.kind === 'video' && (scene.videoDir === 'seedance-v004' || scene.videoDir === 'seedance-v016');
  const heldVideo = scene?.kind === 'video' && (seedanceVideo || scene.freezeAtFrame !== undefined) ? scene : undefined;
  const scale = shot.motion === 'still' ? 1 : shot.motion === 'push' ? 1.045 + progress * 0.07
    : shot.motion === 'pull' ? 1.115 - progress * 0.07 : 1.08;
  const x = shot.motion === 'left' ? 24 - progress * 48 : shot.motion === 'right' ? -24 + progress * 48 : 0;
  const y = shot.motion === 'push' ? -progress * 5 : 0;
  const glow = shot.tone === 'warm' ? 'rgba(255,172,81,.09)'
    : shot.tone === 'spring' ? 'rgba(255,222,163,.055)'
      : shot.tone === 'dream' ? 'rgba(245,232,211,.055)' : 'rgba(136,172,220,.05)';
  return (
    <AbsoluteFill style={{...entranceStyle, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: seedanceVideo ? undefined : `translate(${x}px, ${y}px) scale(${scale})`}}>
        {heldVideo ? <Sequence from={start} durationInFrames={end - start} layout="none">
          <Freeze frame={heldVideo.freezeAtFrame ?? 120} active={frame - start >= (heldVideo.freezeAtFrame ?? 120)}>
            <OffthreadVideo src={staticFile(`runtime/${heldVideo.videoDir ?? 'motion-v002'}/${heldVideo.video}`)} muted
              style={{width: '100%', height: '100%', objectFit: 'cover'}}/>
          </Freeze>
        </Sequence> : scene?.video ? <Sequence from={start} durationInFrames={end - start} layout="none">
          <OffthreadVideo src={staticFile(`runtime/${scene.videoDir ?? 'motion-v002'}/${scene.video}`)} muted
            playbackRate={(scene.videoDurationSeconds ?? 1) / ((end - start) / edit.fps)}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}/>
        </Sequence> : <Img src={staticFile(`runtime/${scene && scene.kind !== 'video' ? scene.plate : shot.asset}`)}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}/>}
        {timeline.consistentScar && <XiangYuScarV012 shotId={shot.id} localFrame={frame - start}/>}
        {!scene?.video && (scene?.kind === 'washing-cycle' || ['river-v001.png', 'river-reflection-v003.png', 'ribbon-river-v001.png', 'sea-dream-v001.png', 'jiangnan-dream-v001.png', 'jiangnan-eaves-v003.png'].includes(shot.asset)) &&
          (timeline.waterStyle === 'legacy' ? <Water frame={frame - start} washing={scene?.kind === 'washing-cycle'} asset={shot.asset}/>
            : <CalmWater frame={frame - start} asset={shot.asset}/>)}
        {scene && scene.kind !== 'video' && scene.kind !== 'bow-couple' && !scene.video && <SpriteCycle scene={scene} frame={frame - start} progress={progress}/>}
        {scene?.kind === 'bow-couple' && !scene.video && <BowActors scene={scene} frame={frame - start}/>}
        {shot.stage === 'camp' && scene?.kind !== 'bow-couple' && <CampActors frame={frame - start}/>}
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 16% 68%, ${glow}, transparent 55%)`}}/>
      {weatherMask ? <AbsoluteFill style={{maskImage: `url(${staticFile(`runtime/${weatherMask}`)})`, maskSize: '100% 100%', maskRepeat: 'no-repeat',
        WebkitMaskImage: `url(${staticFile(`runtime/${weatherMask}`)})`, WebkitMaskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat'}}>
        {atmosphere}
      </AbsoluteFill> : atmosphere}
      {timeline.umbrellaDrips && <UmbrellaDripsV011 shotId={shot.id} frame={frame - start}/>}
    </AbsoluteFill>
  );
};

const lyricSegments = (cue: StyledCue | undefined) => {
  if (!cue) return [];
  const chars = Array.from(cue.text);
  const parts: {text: string; accent: boolean}[] = [];
  let cursor = 0;
  for (const {start, end} of cue.emphasis ?? []) {
    if (start > cursor) parts.push({text: chars.slice(cursor, start).join(''), accent: false});
    parts.push({text: chars.slice(start, end).join(''), accent: true});
    cursor = end;
  }
  if (cursor < chars.length) parts.push({text: chars.slice(cursor).join(''), accent: false});
  return parts;
};

const XiangYuMotion: React.FC<{cues: Cue[]; timeline: Timeline}> = ({cues, timeline}) => {
  const frame = useCurrentFrame();
  const [fontGate] = useState(() => delayRender('Wait for local Chinese font'));
  useEffect(() => {
    const brush = timeline.calligraphyLyrics
      ? document.fonts.load('400 68px "XiangYuBrush"').then((faces) => {
        if (!faces.length) throw new Error('The local calligraphy font could not be loaded.');
      }) : Promise.resolve();
    brush.then(() => document.fonts.ready).then(() => continueRender(fontGate)).catch((error) => {
      if (timeline.calligraphyLyrics) cancelRender(error);
      else continueRender(fontGate);
    });
  }, [fontGate, timeline.calligraphyLyrics]);

  const active = (cues as StyledCue[]).find((cue) => frame >= cue.startFrame && frame < cue.endFrame);
  const captionOpacity = active ? Math.min(
    interpolate(frame, [active.startFrame, active.startFrame + 8], [0, 1], clamp),
    interpolate(frame, [active.endFrame - 8, active.endFrame], [1, 0], clamp),
  ) : 0;
  const titleOpacity = interpolate(frame, [30, 60, 435, 490], [0, 1, 1, 0], clamp);
  const entrance = interpolate(frame, [0, 30], [1, 0], clamp);
  const ending = interpolate(frame, [edit.durationFrames - 80, edit.durationFrames - 1], [0, 0.97], clamp);
  const showSeedanceMark = timeline.scenes.some((scene) => {
    if (scene.kind !== 'video' || scene.videoDir !== 'seedance-v004') return false;
    const index = timeline.shots.findIndex((shot) => shot.id === scene.shotId);
    if (index < 0) return false;
    const next = timeline.starts[index + 1] ?? edit.durationFrames;
    const tail = index < timeline.shots.length - 1 ? transitionFor(timeline, timeline.shots[index + 1]).frames : 0;
    return frame >= timeline.starts[index] && frame < next + tail;
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#101522', overflow: 'hidden', color: '#f3e8d2'}}>
      <link rel="stylesheet" href={staticFile('runtime/font/index.css')}/>
      {timeline.calligraphyLyrics && <style>{`@font-face { font-family: "XiangYuBrush"; src: url("${staticFile('runtime/font-mashanzheng/MaShanZheng-Regular.ttf')}") format("truetype"); font-style: normal; font-weight: 400; font-display: block; }`}</style>}
      <Audio src={staticFile('runtime/full-v001/source.wav')}/>
      {timeline.shots.map((shot, index) => <ShotLayer key={shot.id} shot={shot} index={index} frame={frame} timeline={timeline}/>)}
      <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(8,12,22,.10),transparent 28%,transparent 62%,rgba(8,12,22,.72))',
        maskImage: showSeedanceMark ? 'radial-gradient(ellipse 120px 50px at 1795px 1009px, transparent 78%, black 100%)' : undefined}}/>
      {timeline.correctedTitle ? <XiangYuTitleV017 frame={frame} instance="opening"/> : timeline.coverTitle ? <XiangYuTitleV015 frame={frame}/> : <div style={{position: 'absolute', top: 120, left: 155, opacity: titleOpacity,
        fontFamily: '"Noto Serif SC Variable", serif', color: '#ead8b8', textShadow: '0 3px 16px #101522'}}>
        <div style={{fontSize: 78, letterSpacing: 20}}>项 虞</div>
        <div style={{fontSize: 27, letterSpacing: 5, marginTop: 20}}>陈默之 · 像素叙事 MV</div>
      </div>}
      {timeline.calligraphyLyrics ? <div style={{position: 'absolute', left: '8%', width: '84%', bottom: 108,
        textAlign: 'center', fontFamily: '"XiangYuBrush", "Noto Serif SC Variable", serif', fontSize: 68,
        fontWeight: 400, letterSpacing: 3, lineHeight: 1.35, opacity: captionOpacity * 0.7,
        WebkitTextStroke: '1px rgba(25,20,19,.64)', filter: 'drop-shadow(0px 3px 5px rgba(8,8,12,.8))'}}>
        {lyricSegments(active).map((part, index) => part.accent && !timeline.unaccentedLyrics
          ? <span key={index} style={{color: '#f08071', WebkitTextFillColor: '#f08071'}}>{part.text}</span>
          : <span key={index} style={{backgroundImage: 'linear-gradient(180deg, #fff9ec 5%, #f5e6ca 48%, #dbbe94 100%)',
            backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>{part.text}</span>)}
      </div> : <div style={{position: 'absolute', left: '8%', width: '84%', bottom: 110, textAlign: 'center',
        fontFamily: '"Noto Serif SC Variable", serif', fontSize: 58, fontWeight: 600,
        letterSpacing: 3, lineHeight: 1.35, opacity: captionOpacity,
        color: '#f4eddd', textShadow: '0 3px 8px #080a10, 0 1px 2px #080a10'}}>
        {active?.text ?? ''}
      </div>}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 24, background: '#090d16'}}/>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 24, background: '#090d16'}}/>
      <AbsoluteFill style={{backgroundColor: '#090d16', opacity: Math.max(entrance, ending), pointerEvents: 'none'}}/>
      {timeline.correctedTitle && <XiangYuTitleV017 frame={frame - (edit.durationFrames - 255)} instance="closing"/>}
    </AbsoluteFill>
  );
};

export const XiangYuMotionV003: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={baseline}/>;
export const XiangYuMotionV004: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={seedance}/>;
export const XiangYuMotionV005: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={clearEdit}/>;
export const XiangYuMotionV006: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={shelteredEdit}/>;
export const XiangYuMotionV007: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={atmosphereEdit}/>;
export const XiangYuMotionV008: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={artisticEdit}/>;
export const XiangYuMotionV009: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={subtleEdit}/>;
export const XiangYuMotionV010: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={umbrellaEdit}/>;
export const XiangYuMotionV011: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={umbrellaRainEdit}/>;
export const XiangYuMotionV012: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={scarEdit}/>;
// V013 returns to the exact no-scar timeline after the V012 review.
export const XiangYuMotionV013 = XiangYuMotionV011;
export const XiangYuMotionV014: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={softerSquaresEdit}/>;
export const XiangYuMotionV015: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={coverTitleEdit}/>;
export const XiangYuMotionV015StillReview: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={seedanceFreeReview}/>;
export const XiangYuMotionV016: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={restoredMotionEdit}/>;
export const XiangYuMotionV017: React.FC<{cues: Cue[]}> = ({cues}) => <XiangYuMotion cues={cues} timeline={bookendedTitleEdit}/>;
