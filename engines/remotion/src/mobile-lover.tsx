import React, {useEffect, useId, useState} from 'react';
import {
  AbsoluteFill, Composition, Easing, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender,
  interpolate, registerRoot, staticFile, useCurrentFrame,
} from 'remotion';
import {
  type Calendar, type PhoneLight, type ScreenGlow, type PicturePlane, type LocalEffect, type Rain,
  CalendarPage, PhoneLightOnPlate, ScreenGlowOnPlate, LocalMotion, FallingRain,
  FPS, HEIGHT, WIDTH, clamp, planeStyle,
} from './mobile-lover-overlays';
import {type PictureTransition, transitionAppearance} from './mobile-lover-transitions';
import {SoftWindPeel, WindPeel} from './mobile-lover-wind';
import {type AnimatedRain, type SceneMotion, type NaturalRainSettings, type WindowWeatherSettings, AnimatedWeather, Atmosphere, WindowWeather,
  ShapedRain, GroundSprays, NaturalRain} from './mobile-lover-atmosphere';

const serif = '"Noto Serif SC Variable", "Songti SC", serif';
const sans = '"PingFang SC", "Noto Serif SC Variable", sans-serif';

type Screen = ({box: [number, number, number, number]; plane?: never} | {plane: PicturePlane; box?: never}) & {
  type: 'missed' | 'calling' | 'unanswered' | 'anniversary' | 'ended' | 'draft';
  rise?: [number, number];
  contact?: string;
  ringing?: boolean;
  changeAt?: number;
  fade?: [number, number];
};
type Chat = {plane: PicturePlane; contact: string; incoming: string; incomingAt: number;
  echo?: {box: [number, number, number, number]; opacity: number}} & (
  | {mode: 'receive-only'; secondIncoming: string; secondAt: number; outgoing?: never; typingAt?: never; sendAt?: never}
  | {mode?: 'typing'; outgoing: string; typingAt: number; sendAt: number; secondIncoming?: never; secondAt?: never}
);
type WindowDim = {
  polygon: [number, number][];
  from: number;
  to: number;
  offImage?: string;
};
type MediaLayer = {file: string; opacity: number; offset: number; box?: [number, number, number, number];
  clips?: [number, number][][]; softMask?: 'pavement' | 'pavement-left'};
type Shot = {
  id: string;
  start: number;
  end: number;
  kind: 'image' | 'clip';
  file: string;
  poster?: string;
  motionStart?: number;
  motionFrames?: number;
  motionMask?: 'train-window';
  trainParallax?: {x: number; y: number};
  screen?: Screen;
  chat?: Chat;
  vignette?: boolean;
  windowDim?: WindowDim;
  calendar?: Calendar;
  phoneLight?: PhoneLight;
  screenGlow?: ScreenGlow;
  transition?: PictureTransition;
  outgoingFrames?: number;
  effects?: LocalEffect[];
  rain?: Rain | AnimatedRain;
  atmosphere?: SceneMotion[];
  windowWeather?: WindowWeatherSettings;
  mediaLayers?: MediaLayer[];
  shapedRain?: {count: number; opacity: number};
  groundSprays?: boolean;
  naturalRain?: NaturalRainSettings;
};
type Cue = {start: number; end: number; text: string};
type Props = {durationFrames: number; showCredits: boolean; shots: Shot[]; cues: Cue[]; credits: string[];
  captionStyle?: 'soft-ink'; captionSize?: number};

const status = {
  missed: {time: '23:18', heading: '未接来电', detail: '视频通话', color: '#c18980'},
  calling: {time: '23:17', heading: '正在呼叫…', detail: '视频通话', color: '#dfd4c5'},
  unanswered: {time: '23:17', heading: '正在呼叫…', detail: '视频通话', color: '#dfd4c5'},
  anniversary: {time: '07:42', heading: '纪念日提醒', detail: '第 300 天', color: '#e4c39c'},
  ended: {time: '00:28', heading: '通话已结束', detail: '视频通话', color: '#cbbcb4'},
  draft: {time: '00:04', heading: '你', detail: '', color: '#e3d8cc'},
} as const;

const PhoneScreen: React.FC<{screen: Screen}> = ({screen}) => {
  const frame = useCurrentFrame();
  const text = status[screen.type];
  const entrance = screen.rise
    ? interpolate(frame / FPS, screen.rise, [0, .96], clamp)
    : interpolate(frame, [0, 7], [.41, .94], clamp);
  const bright = entrance * (screen.fade ? interpolate(frame / FPS, screen.fade, [1, .08], clamp) : 1);
  let placement: React.CSSProperties;
  if (screen.plane) {
    placement = planeStyle(screen.plane, 350, 690);
  } else {
    const [x, y, w, h] = screen.box;
    placement = {position: 'absolute', left: x * WIDTH, top: y * HEIGHT, width: w * WIDTH, height: h * HEIGHT};
  }
  const draft = screen.type === 'draft';
  const reminder = screen.type === 'anniversary' && screen.plane;
  const ringProgress = (frame % 60) / 60;
  const changed = screen.type === 'unanswered' && frame >= (screen.changeAt ?? 0) * FPS;
  const heading = changed ? '无人接通' : text.heading;
  const headingOpacity = screen.type === 'unanswered' && screen.changeAt !== undefined
    ? interpolate(Math.abs(frame / FPS - screen.changeAt), [0, .16], [.15, 1], clamp) : 1;
  return <div style={{
    ...placement,
    borderRadius: '12% / 6%', overflow: 'hidden', opacity: bright, color: '#e8ded3',
    background: 'linear-gradient(148deg,#465966 0%,#26313a 46%,#171e24 95%)', fontFamily: sans,
    boxShadow: 'inset 0 0 26px #192027',
  }}>
    <div style={{position: 'absolute', left: '13%', right: '13%', top: '8%', fontSize: 22, letterSpacing: 1.6,
      display: 'flex', justifyContent: 'space-between', opacity: .80}}>
      <span>{text.time}</span><span>▰</span>
    </div>
    {reminder ? <div style={{position: 'absolute', left: '8%', right: '8%', top: '32%', padding: '25px 16px 28px',
      borderRadius: 20, background: '#c3d9e121', border: '1px solid #d5e4e63e', boxShadow: '0 8px 20px #10222c48'}}>
      <div style={{fontSize: 29, letterSpacing: 1.4, color: '#e6d5bd'}}>{text.heading}</div>
      <div style={{fontSize: 53, fontWeight: 650, whiteSpace: 'nowrap', marginTop: 9}}>{text.detail}</div>
    </div> : <div style={{position: 'absolute', left: '9%', right: '9%', top: draft ? '19%' : '26%', textAlign: 'center'}}>
      {draft ? null : <div style={{margin: '0 auto 9%', width: 66, height: 66, borderRadius: '50%',
        background: '#bbc2bc22', display: 'grid', placeItems: 'center',
        boxShadow: screen.ringing && !changed ? `0 0 0 ${ringProgress * 15}px rgba(215,225,225,${.22 * (1 - ringProgress)})` : undefined}}>
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke={text.color} strokeWidth="1.5">
          <rect x="2.5" y="6" width="12" height="12" rx="2.4"/>
          <path d="m14.5 10 6-3v10l-6-3"/>
        </svg>
      </div>}
      <div style={{letterSpacing: 3, fontSize: screen.contact ? 44 : draft ? 33 : 38,
        color: screen.contact ? '#f3e7d8' : text.color, fontWeight: 550}}>{screen.contact ?? text.heading}</div>
      {draft && screen.contact ? null : <div style={{fontSize: 24, marginTop: '7%', opacity: (screen.contact ? .9 : .7) * headingOpacity,
        color: screen.contact ? text.color : undefined}}>{screen.contact ? heading : text.detail}</div>}
    </div>}
    {draft ? <div style={{position: 'absolute', left: '9%', right: '9%', bottom: '24%', display: 'flex', gap: 12}}>
      <div style={{height: 58, borderRadius: 20, flexGrow: 1, background: '#e0d8cb19', border: '1px solid #d4d0ce22'}}>
        <div style={{width: 2, height: 26, marginLeft: 23, marginTop: 16, background: '#dbc3a6',
          opacity: Math.floor(frame / 13) % 2 === 0 ? .85 : .15}}/>
      </div>
      <div style={{height: 58, width: 60, display: 'grid', placeItems: 'center', borderRadius: 20,
        background: '#ab966340', color: '#e0cdaf', fontSize: 28}}>↑</div>
    </div> : null}
    <div style={{position: 'absolute', width: '31%', height: 4, borderRadius: 3, opacity: .6,
      background: '#cec8bf', left: '34.5%', bottom: '4%'}}/>
  </div>;
};

// A fictional conversation, animated deterministically on the photographed screen.
const ChatScreen: React.FC<{chat: Chat}> = ({chat}) => {
  const frame = useCurrentFrame();
  const time = frame / FPS;
  const incomingAlpha = interpolate(time, [chat.incomingAt, chat.incomingAt + .22], [0, 1], clamp);
  const receiving = chat.mode === 'receive-only';
  const secondAt = receiving ? chat.secondAt : chat.sendAt;
  const secondAlpha = interpolate(time, [secondAt, secondAt + .22], [0, 1], clamp);
  const typed = receiving ? 0 : Math.floor(interpolate(time, [chat.typingAt, chat.sendAt - .08],
    [0, chat.outgoing.length + 1], clamp));
  const input = !receiving && time >= chat.typingAt && time < chat.sendAt ? chat.outgoing.slice(0, typed) : '';
  return <div style={{...planeStyle(chat.plane, 350, 790), overflow: 'hidden', borderRadius: 32,
    background: '#202527', color: '#eef0ed', fontFamily: sans, boxShadow: 'inset 0 0 12px #09101188'}}>
    <div style={{position: 'absolute', left: 23, right: 23, top: 14, display: 'flex', justifyContent: 'space-between',
      fontSize: 19, letterSpacing: .5, opacity: .8}}><span>22:18</span><span>▰</span></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 43, height: 70, borderBottom: '1px solid #ffffff12',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 31, fontWeight: 550}}>
      <span style={{position: 'absolute', left: 20, fontSize: 38, fontWeight: 300}}>‹</span>{chat.contact}
      <span style={{position: 'absolute', right: 18, fontSize: 26, letterSpacing: 2}}>···</span>
    </div>
    <div style={{position: 'absolute', top: 134, left: 17, right: 17, display: 'flex', alignItems: 'flex-start', gap: 10,
      opacity: incomingAlpha, transform: `translateY(${(1 - incomingAlpha) * 5}px)`}}>
      <div style={{width: 42, height: 42, borderRadius: 8, background: '#728d87', color: '#e5ede7',
        display: 'grid', placeItems: 'center', fontSize: 25, flexShrink: 0}}>舟</div>
      <div style={{borderRadius: 9, background: '#394142', padding: '11px 12px', fontSize: 46, lineHeight: 1.2,
        letterSpacing: .4, whiteSpace: 'nowrap'}}>{chat.incoming}</div>
    </div>
    <div style={{position: 'absolute', top: 249, left: 17, right: 17, display: 'flex',
      justifyContent: receiving ? 'flex-start' : 'flex-end', alignItems: 'flex-start', gap: 10,
      opacity: secondAlpha, transform: `translateY(${(1 - secondAlpha) * 5}px)`}}>
      {receiving ? <div style={{width: 42, height: 42, borderRadius: 8, background: '#728d87', color: '#e5ede7',
        display: 'grid', placeItems: 'center', fontSize: 25, flexShrink: 0}}>舟</div> : null}
      <div style={{borderRadius: 9, background: receiving ? '#394142' : '#347a61', padding: '11px 12px', fontSize: 46,
        lineHeight: 1.2, letterSpacing: .4, whiteSpace: 'nowrap'}}>{receiving ? chat.secondIncoming : chat.outgoing}</div>
      {!receiving ? <div style={{width: 42, height: 42, borderRadius: 8, background: '#a18a70', color: '#f5eee4',
        display: 'grid', placeItems: 'center', fontSize: 25, flexShrink: 0}}>晚</div> : null}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 27, height: 77, background: '#262b2c',
      display: 'flex', alignItems: 'center', gap: 9, padding: '0 12px', borderTop: '1px solid #ffffff0c'}}>
      <div style={{fontSize: 27, opacity: .75}}>◉</div>
      <div style={{height: 48, flexGrow: 1, borderRadius: 8, background: '#414748', display: 'flex', alignItems: 'center',
        padding: '0 8px', fontSize: 28, overflow: 'hidden', whiteSpace: 'nowrap'}}>{input}
        {!receiving && time >= chat.typingAt && time < chat.sendAt ? <span style={{opacity: Math.floor(frame / 8) % 2 ? .3 : .9}}>|</span> : null}
      </div>
      <div style={{fontSize: input ? 20 : 31, padding: input ? '7px 8px' : 0, borderRadius: 6,
        background: input ? '#347a61' : 'transparent', opacity: .9}}>{input ? '发送' : '＋'}</div>
    </div>
    <div style={{position: 'absolute', left: '35%', bottom: 8, width: '30%', height: 4, borderRadius: 4,
      background: '#d9dedb', opacity: .55}}/>
  </div>;
};

// An editorial echo of received messages keeps them legible in a wider shot.
// It is separate from the physical screen and never implies typing or hand motion.
const ChatEcho: React.FC<{chat: Chat}> = ({chat}) => {
  const time = useCurrentFrame() / FPS;
  if (chat.mode !== 'receive-only' || !chat.echo) return null;
  const {box: [x, y, width, height], opacity} = chat.echo;
  const first = interpolate(time, [chat.incomingAt, chat.incomingAt + .35], [0, 1], clamp);
  const second = interpolate(time, [chat.secondAt, chat.secondAt + .35], [0, 1], clamp);
  const bubble = (text: string, alpha: number) => <div style={{alignSelf: 'flex-start',
    padding: '10px 19px', borderRadius: 13, background: '#17282ecc', border: '1px solid #bed2d342',
    color: '#f1f1e9', fontSize: 54, fontWeight: 500, letterSpacing: 2,
    opacity: alpha, transform: `translateY(${(1 - alpha) * 5}px)`, boxShadow: '0 3px 18px #12242a2e'}}>{text}</div>;
  return <div style={{position: 'absolute', left: x * WIDTH, top: y * HEIGHT, width: width * WIDTH, height: height * HEIGHT,
    display: 'flex', flexDirection: 'column', gap: 12, fontFamily: sans, opacity, pointerEvents: 'none'}}>
    <div style={{color: '#d7e2df', fontSize: 26, letterSpacing: 3, opacity: first * .88}}>{chat.contact}</div>
    {bubble(chat.incoming, first)}
    {bubble(chat.secondIncoming, second)}
  </div>;
};

const WindowDimming: React.FC<{src: string; window: WindowDim}> = ({src, window}) => {
  const time = useCurrentFrame() / FPS;
  const opacity = interpolate(time, [window.from, window.to], [0, window.offImage ? 1 : .82], clamp);
  const polygon = window.polygon.map(([x, y]) => `${x * 100}% ${y * 100}%`).join(', ');
  return <Img src={window.offImage ? staticFile(`images/${window.offImage}`) : src}
    style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
      opacity, clipPath: `polygon(${polygon})`, filter: window.offImage ? undefined : 'brightness(.48) saturate(.87)'}}/>;
};

const PhotographedLayer: React.FC<{layer: MediaLayer; length: number}> = ({layer, length}) => {
  const frame = useCurrentFrame();
  const id = `photo-mask-${useId().replace(/:/g, '')}`;
  const [x, y, w, h] = layer.box ?? [0, 0, 1, 1];
  const mask = layer.softMask === 'pavement'
    ? 'radial-gradient(ellipse 35% 18% at 22% 86%, black 8%, transparent 85%), radial-gradient(ellipse 28% 16% at 81% 87%, black 5%, transparent 85%)'
    : layer.softMask === 'pavement-left'
      ? 'radial-gradient(ellipse 29% 12% at 20% 91%, black 5%, transparent 90%)' : undefined;
  return <>
    {layer.clips ? <svg width="0" height="0" style={{position: 'absolute'}} aria-hidden><defs>
      <clipPath id={id} clipPathUnits="objectBoundingBox">{layer.clips.map((points, index) =>
        <polygon key={index} points={points.map(([px, py]) => `${px},${py}`).join(' ')}/>)}</clipPath>
    </defs></svg> : null}
    <div style={{position: 'absolute', inset: 0, opacity: layer.opacity, mixBlendMode: 'screen', maskImage: mask,
      clipPath: layer.clips ? `url(#${id})` : undefined, pointerEvents: 'none'}}>
      <Freeze frame={length - 1} active={frame >= length}>
        <OffthreadVideo muted src={staticFile(`clips/${layer.file}`)} startFrom={layer.offset}
          style={{position: 'absolute', left: x * WIDTH, top: y * HEIGHT, width: w * WIDTH, height: h * HEIGHT,
            objectFit: 'cover'}}/>
      </Freeze>
    </div>
  </>;
};

const ShotImage: React.FC<{shot: Shot}> = ({shot}) => {
  const frame = useCurrentFrame();
  const length = shot.end - shot.start;
  const fit = {width: '100%', height: '100%', objectFit: 'cover' as const};
  const source = staticFile(`${shot.kind === 'clip' ? 'clips' : 'images'}/${shot.file}`);
  const start = shot.motionStart ?? 0;
  const motionFrames = shot.motionFrames ?? length;
  const entrance = shot.poster && start > 0 ? interpolate(frame, [start, start + 8], [0, 1], clamp) : 1;
  return <AbsoluteFill>
    {shot.kind === 'clip'
      ? <>
        {shot.poster ? <Img src={staticFile(`images/${shot.poster}`)} style={fit}/> : null}
        <Sequence from={start} layout="none"><AbsoluteFill style={{opacity: entrance,
          clipPath: shot.motionMask === 'train-window'
            ? 'polygon(75.2% 0, 100% 0, 100% 83.8%, 86% 78.6%, 80.8% 76.3%, 78.2% 73.6%, 76.6% 68%, 75.8% 63%, 75.2% 58.5%)' : undefined}}>
          <Freeze frame={motionFrames - 1} active={frame >= start + motionFrames}>
            <OffthreadVideo muted src={source} style={fit}/>
          </Freeze>
        </AbsoluteFill></Sequence>
      </>
      : <Img src={source} style={fit}/>}
    {shot.trainParallax && shot.poster ? <Img src={staticFile(`images/${shot.poster}`)} style={{
      position: 'absolute', inset: 0, ...fit,
      clipPath: 'polygon(68.5% 0%,75.3% 0%,75.3% 58.5%,75.8% 63%,76.6% 68%,78.2% 73.6%,80.8% 76.3%,86% 78.6%,100% 83.8%,100% 94.5%,86% 86%,80% 83%,76% 80%,73.5% 76%,72% 70%,70% 64%,68.5% 58%)',
      transform: `translate(${shot.trainParallax.x * Math.sin(2 * Math.PI * frame / Math.max(1, length - 1))}px, ${shot.trainParallax.y * Math.sin(2 * Math.PI * frame / Math.max(1, length - 1))}px)`,
    }}/> : null}
    {shot.windowDim ? <WindowDimming src={source} window={shot.windowDim}/> : null}
    {shot.windowWeather ? <WindowWeather weather={shot.windowWeather} src={source}/> : null}
    {shot.phoneLight ? <PhoneLightOnPlate src={source} light={shot.phoneLight}/> : null}
    {shot.screenGlow ? <ScreenGlowOnPlate glow={shot.screenGlow}/> : null}
    {shot.effects?.map((effect, index) => <LocalMotion key={`${effect.asset}-${index}`} effect={effect}/>)}
    {shot.atmosphere?.map((effect, index) => <Atmosphere key={`${effect.type}-${index}`} effect={effect}/>)}
    {shot.rain ? 'mode' in shot.rain ? <AnimatedWeather rain={shot.rain}/> : <FallingRain rain={shot.rain}/> : null}
    {shot.mediaLayers?.map((layer, index) => <PhotographedLayer key={`${layer.file}-${index}`} layer={layer} length={length}/>)}
    {shot.shapedRain ? <ShapedRain {...shot.shapedRain}/> : null}
    {shot.groundSprays ? <GroundSprays/> : null}
    {shot.naturalRain ? <NaturalRain {...shot.naturalRain}/> : null}
    {shot.calendar ? <CalendarPage calendar={shot.calendar}/> : null}
    {shot.screen ? <PhoneScreen screen={shot.screen}/> : null}
    {shot.chat ? <ChatScreen chat={shot.chat}/> : null}
    {shot.chat?.echo ? <ChatEcho chat={shot.chat}/> : null}
    {shot.vignette ? <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, #15181d42)'}}/> : null}
  </AbsoluteFill>;
};

const ShotLayer: React.FC<{shot: Shot; outgoingStill?: Shot}> = ({shot, outgoingStill}) => {
  const frame = useCurrentFrame();
  const drawerMask = `drawer-mask-${useId().replace(/:/g, '')}`;
  const paperMask = `paper-mask-${useId().replace(/:/g, '')}`;
  if (shot.transition?.type === 'object-cover' && outgoingStill) {
    const progress = frame / (shot.transition.frames - 1);
    const ease = interpolate(progress, [.34, 1], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
    const reveal = interpolate(progress, [.08, .62], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
    const album = shot.transition.object === 'album-page';
    const oldTicket = shot.transition.object === 'old-ticket';
    const points = album ? [[.394,.137],[.913,.105],[.933,.765],[.395,.785]] : oldTicket
      ? [[.402,.410],[.414,.400],[.750,.650],[.760,.670],[.696,1],[.535,1],[.307,.765],[.300,.750]]
      : [[.116,.405],[.32,.388],[.4,.370],[.55,.335],[.622,.297],[.653,.317],[.682,.344],
        [.695,.455],[.714,.59],[.727,.66],[.709,.68],[.677,.69],[.647,.661],
        [.43,.728],[.25,.751],[.091,.768],[.084,.75],[.096,.60],[.106,.58]];
    const polygon = points.map(([x, y]) => `${x * 100}% ${y * 100}%`).join(', ');
    const transform = album ? `perspective(3000px) rotateY(${76 * ease}deg)` : oldTicket
      ? `translate(${-WIDTH * .95 * ease}px, ${-HEIGHT * .10 * ease}px) rotate(${-4 * ease}deg)`
      : `translate(${-WIDTH * .82 * ease}px, ${-HEIGHT * .07 * ease}px) rotate(${-3 * ease}deg)`;
    if (shot.transition.treatment === 'paper-window') {
      // Reveal the next scene under the paper's original silhouette first.
      // The surrounding outgoing scene stays in place while the paper moves;
      // this avoids suspending a fully isolated paper cutout over the new shot.
      const travel = interpolate(progress, [.06, .92], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
      const sceneFade = interpolate(progress, [.48, .96], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
      const paperFade = interpolate(progress, [.52, .90], [1, 0], clamp);
      const shadow = interpolate(progress, [0, .18, .65, .9], [0, .15, .15, 0], clamp);
      const paperTransform = album ? `perspective(3000px) rotateY(${76 * travel}deg)` : oldTicket
        ? `translate(${-WIDTH * .95 * travel}px, ${-HEIGHT * .10 * travel}px) rotate(${-4 * travel}deg)`
        : `translate(${-WIDTH * .82 * travel}px, ${-HEIGHT * .07 * travel}px) rotate(${-3 * travel}deg)`;
      return <AbsoluteFill>
        <svg width="0" height="0" style={{position: 'absolute'}} aria-hidden><defs>
          <mask id={paperMask} maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox">
            <rect width="1" height="1" fill="white"/>
            <polygon points={points.map(([x, y]) => `${x},${y}`).join(' ')} fill="black"/>
          </mask>
        </defs></svg>
        <ShotImage shot={shot}/>
        <Freeze frame={outgoingStill.end - outgoingStill.start - 1}>
          <AbsoluteFill style={{maskImage: `url(#${paperMask})`, opacity: 1 - sceneFade}}>
            <ShotImage shot={outgoingStill}/>
          </AbsoluteFill>
          <AbsoluteFill style={{transform: paperTransform, transformOrigin: album ? '39.4% 50%' : '40% 60%',
            opacity: paperFade, filter: `drop-shadow(0px 5px 7px rgba(30,25,22,${shadow}))`}}>
            <AbsoluteFill style={{clipPath: `polygon(${polygon})`}}><ShotImage shot={outgoingStill}/></AbsoluteFill>
          </AbsoluteFill>
        </Freeze>
      </AbsoluteFill>;
    }
    return <AbsoluteFill>
      <ShotImage shot={shot}/>
      <Freeze frame={outgoingStill.end - outgoingStill.start - 1}>
        <AbsoluteFill style={{opacity: 1 - reveal}}><ShotImage shot={outgoingStill}/></AbsoluteFill>
        <AbsoluteFill style={{clipPath: `polygon(${polygon})`, transform, transformOrigin: album ? '39.4% 50%' : '40% 60%',
          opacity: interpolate(progress, [.85, 1], [1, 0], clamp)}}><ShotImage shot={outgoingStill}/></AbsoluteFill>
      </Freeze>
    </AbsoluteFill>;
  }
  if (shot.transition?.type === 'drawer-cover' && outgoingStill) {
    const progress = frame / (shot.transition.frames - 1);
    const approach = interpolate(progress, [0, .4], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
    const depart = interpolate(progress, [.3, 1], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
    const reveal = interpolate(progress, [.3, .78], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
    const scale = 1 + .35 * approach;
    const x = (-.04 * approach + .15 * depart) * WIDTH;
    const y = (-.08 * approach + 1.6 * depart) * HEIGHT;
    return <AbsoluteFill>
      <svg width="0" height="0" style={{position: 'absolute'}} aria-hidden><defs>
        <mask id={drawerMask} maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox">
          <rect width="1" height="1" fill="white"/>
          <polygon points="0,.94 .945,.30 .945,1 0,1" fill="black"/>
        </mask>
      </defs></svg>
      <ShotImage shot={shot}/>
      <Freeze frame={outgoingStill.end - outgoingStill.start - 1}>
        <AbsoluteFill style={{maskImage: `url(#${drawerMask})`, opacity: 1 - reveal}}>
          <ShotImage shot={outgoingStill}/>
        </AbsoluteFill>
      </Freeze>
      <Img src={staticFile(`images/${outgoingStill.file}`)} style={{position: 'absolute', inset: 0,
        width: '100%', height: '100%', objectFit: 'cover', transformOrigin: '70% 75%',
        clipPath: 'polygon(0% 94%,94.5% 30%,94.5% 100%,0% 100%)',
        transform: `translate(${x}px, ${y}px) scale(${scale})`}}/>
    </AbsoluteFill>;
  }
  const {picture, overlay} = transitionAppearance(shot.transition, frame);
  const Peel = shot.transition?.fragmentStyle === 'keepsake' ? SoftWindPeel : WindPeel;
  return <AbsoluteFill>
    <AbsoluteFill style={picture}><ShotImage shot={shot}/></AbsoluteFill>
    {overlay ? <AbsoluteFill style={overlay}/> : null}
    {outgoingStill && shot.transition ? <Freeze frame={outgoingStill.end - outgoingStill.start - 1}>
      <Peel frame={frame} frames={shot.transition.frames} angle={shot.transition.angle ?? 90}>
        <ShotImage shot={outgoingStill}/>
      </Peel>
    </Freeze> : null}
  </AbsoluteFill>;
};

const OpeningCredits: React.FC<{credits: string[]}> = ({credits}) => {
  const frame = useCurrentFrame();
  const time = frame / FPS;
  if (time < 7.5) {
    const alpha = interpolate(time, [.45, 1.1, 6.3, 7.4], [0, 1, 1, 0], clamp);
    return <div style={{position: 'absolute', left: 151, top: 207, opacity: alpha, color: '#f9ead0',
      textShadow: '0 3px 22px #151a25a8', fontFamily: serif}}>
      <div style={{fontWeight: 650, fontSize: 104, letterSpacing: 16}}>手机恋人</div>
      <div style={{marginTop: 19, fontFamily: sans, fontSize: 30, letterSpacing: 12}}>潘业成</div>
    </div>;
  }
  const group = Math.floor((time - 8.2) / 4.65);
  const shown = credits.slice(group * 3, group * 3 + 3);
  if (group < 0 || !shown.length) return null;
  const portion = (time - 8.2) % 4.65;
  const alpha = interpolate(portion, [0, .26, 4.15, 4.62], [0, 1, 1, 0], clamp);
  return <div style={{position: 'absolute', left: 124, bottom: 90, width: 840, opacity: alpha,
    color: '#f6e8d7', fontFamily: sans, fontSize: 26, textShadow: '0 2px 8px #0f151ce8',
    lineHeight: 1.55, letterSpacing: 1.45}}>
    {shown.map((line) => <div key={line}>{line}</div>)}
  </div>;
};

const MobileLover: React.FC<Props> = ({durationFrames, showCredits, shots, cues, credits, captionStyle, captionSize}) => {
  const frame = useCurrentFrame();
  const [fontReady] = useState(() => delayRender('Prepare local Chinese typography'));
  useEffect(() => {
    let mounted = true;
    const sample = '手机恋人潘业成纪念日提醒一二三四五六月天' + cues.map(({text}) => text).join('') +
      shots.map(({screen, chat}) => [screen?.contact, chat?.contact, chat?.incoming, chat?.outgoing, chat?.secondIncoming].join('')).join('');
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = staticFile('font/index.css');
    let timeout: ReturnType<typeof setTimeout>;
    const done = () => {
      clearTimeout(timeout);
      if (mounted) continueRender(fontReady);
    };
    sheet.onload = () => void document.fonts.load(`600 46px ${serif}`, sample).then(done, done);
    sheet.onerror = done;
    timeout = setTimeout(done, 12000);
    document.head.append(sheet);
    return () => {
      mounted = false;
      clearTimeout(timeout);
      sheet.remove();
      continueRender(fontReady);
    };
  }, [fontReady, cues, shots]);

  const active = shots.filter(({start, end, outgoingFrames = 0}) => start <= frame && frame < end + outgoingFrames);
  const incoming = active[active.length - 1];
  const peeling = (incoming?.transition?.type === 'wind' || incoming?.transition?.type === 'drawer-cover' || incoming?.transition?.type === 'object-cover') && active.length === 2 &&
    frame - incoming.start < incoming.transition.frames - 1;
  const cue = cues.find(({start, end}) => start <= frame && frame < end);
  const captionAlpha = cue ? captionStyle === 'soft-ink' ? Math.min(
    interpolate(frame - cue.start, [0, 10], [.3, .9], clamp),
    interpolate(cue.end - frame, [0, 6], [0, .9], clamp),
  ) : interpolate(frame - cue.start, [0, 3], [.85, 1], clamp) : 0;
  const captionRise = cue && captionStyle === 'soft-ink'
    ? interpolate(frame - cue.start, [0, 10], [7, 0], clamp) : 0;
  const fade = showCredits ? Math.max(
    interpolate(frame, [0, 11], [.93, 0], clamp),
    interpolate(frame, [durationFrames - 21, durationFrames - 1], [0, 1], clamp),
  ) : 0;

  return <AbsoluteFill style={{background: '#141a1d', color: '#f4ebe2', overflow: 'hidden'}}>
    {(peeling ? [incoming] : active).map((shot) => <Sequence key={shot.id} from={shot.start}
      durationInFrames={shot.end - shot.start + (shot.outgoingFrames ?? 0)} layout="none">
      <ShotLayer shot={shot} outgoingStill={peeling ? active[0] : undefined}/>
    </Sequence>)}
    <AbsoluteFill style={{background: 'linear-gradient(180deg,transparent 68%,#12182111 77%,#0d141b8f 100%)'}}/>
    {showCredits ? <OpeningCredits credits={credits}/> : null}
    {cue ? <div style={{position: 'absolute', left: '9%', width: '82%', bottom: 47, textAlign: 'center',
      fontSize: captionStyle === 'soft-ink' ? captionSize ?? 46 : 44, fontWeight: captionStyle === 'soft-ink' ? 500 : 600,
      fontFamily: serif, lineHeight: 1.27, letterSpacing: captionStyle === 'soft-ink' ? 3.2 : 2.15,
      opacity: captionAlpha, transform: `translateY(${captionRise}px)`,
      color: captionStyle === 'soft-ink' ? '#f7eedf' : undefined,
      textShadow: '0 1px 3px #0c1118, 0 3px 13px #0c1118, 0 1px 16px #0c1118'}}>
      {cue.text}
    </div> : null}
    <AbsoluteFill style={{opacity: fade, background: '#12171b'}}/>
  </AbsoluteFill>;
};

registerRoot(() => <Composition
  id="MobileLover"
  component={MobileLover}
  fps={FPS}
  width={WIDTH}
  height={HEIGHT}
  durationInFrames={1}
  defaultProps={{durationFrames: 1, showCredits: false, shots: [], cues: [], credits: []}}
  calculateMetadata={({props}) => ({durationInFrames: props.durationFrames})}
/>);
