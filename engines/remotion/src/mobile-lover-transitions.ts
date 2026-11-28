import type {CSSProperties} from 'react';
import {Easing, interpolate} from 'remotion';

export type PictureTransition = {
  type: 'reveal' | 'dissolve' | 'warm' | 'shade' | 'page' | 'match' | 'dip' | 'wind' | 'glass' | 'drawer-cover' | 'object-cover';
  frames: number;
  angle?: number;
  feather?: number;
  focus?: [number, number];
  fragmentStyle?: 'keepsake';
  object?: 'album-page' | 'ticket' | 'old-ticket';
  treatment?: 'paper-window';
};

export const transitionAppearance = (cue: PictureTransition | undefined, frame: number): {
  picture: CSSProperties;
  overlay?: CSSProperties;
} => {
  if (!cue || cue.type === 'wind' || cue.type === 'drawer-cover' || cue.type === 'object-cover' || frame >= cue.frames - 1) return {picture: {}};
  const progress = interpolate(frame, [0, cue.frames - 1], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin),
  });
  if (cue.type === 'dissolve') return {picture: {opacity: progress}};
  if (cue.type === 'warm') {
    const warmth = Math.sin(progress * Math.PI);
    return {picture: {opacity: progress, filter: `brightness(${1 + .08 * warmth}) sepia(${.16 * warmth})`}};
  }
  if (cue.type === 'shade') {
    return {picture: {opacity: progress, filter: `brightness(${.78 + .22 * progress})`}};
  }
  if (cue.type === 'dip') {
    return {
      picture: {opacity: progress < .5 ? 0 : 1},
      overlay: {backgroundColor: '#293239', opacity: .98 * Math.sin(progress * Math.PI)},
    };
  }
  const axis = `${cue.angle ?? 90}deg`;
  if (cue.type === 'glass') {
    const edge = 120 * progress - 10;
    return {
      picture: {maskImage: `linear-gradient(${axis}, black ${edge - 1}%, transparent ${edge + 1}%)`},
      overlay: {
        opacity: Math.sin(Math.PI * progress),
        background: `linear-gradient(${axis}, transparent ${edge - 10}%, #8da4af45 ${edge - 5}%, #3c515ad9 ${edge - 1}%, #cbd6d880 ${edge + 1}%, #839ca35c ${edge + 4}%, transparent ${edge + 9}%)`,
      },
    };
  }
  const feather = cue.feather ?? 18;
  const boundary = (100 + feather) * progress;
  const stops = `black ${boundary - feather}%, transparent ${boundary}%`;
  if (cue.type === 'match') {
    const [x, y] = cue.focus ?? [.5, .5];
    return {picture: {maskImage: `radial-gradient(circle farthest-corner at ${x * 100}% ${y * 100}%, ${stops})`}};
  }
  const picture = {maskImage: `linear-gradient(${axis}, ${stops})`};
  if (cue.type === 'reveal') return {picture};
  const lip = boundary - feather;
  return {
    picture,
    overlay: {
      opacity: Math.sin(progress * Math.PI),
      background: `linear-gradient(${axis}, transparent ${lip - 2}%, #6a4c3130 ${lip - .5}%, #f1dfb94a ${lip + .5}%, transparent ${lip + 2.4}%)`,
    },
  };
};
