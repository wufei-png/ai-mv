import React from 'react';
import {Img, staticFile} from 'remotion';
import edit from '../../../works/xiang-yu/motion-v012.json';
import motion from '../../../works/xiang-yu/scar-track-v012.json';

type TrackPlacement = {track: keyof typeof motion.tracks; freezeAtFrame: number};
const statics = edit.staticShots as Record<string, number[]>;
const tracked = edit.trackedShots as Record<string, TrackPlacement>;
const [referenceWidth, referenceHeight] = edit.inputImageDimensions;
const [cropX, cropY, cropWidth, cropHeight] = edit.crop;
const [sourceWidth, sourceHeight] = edit.sourceDimensions;
const [red, green, blue, alpha] = edit.colorMatrix;
const filterId = 'xiang-yu-v012-scar-tone';

/**
 * Composites one AI-created scar on existing shots. Video positions follow
 * measured source-frame tracks; clips and all unrelated pixels stay untouched
 * before video rendering. The component is only enabled for the v012 draft.
 */
export const XiangYuScarV012: React.FC<{shotId: string; localFrame: number}> = ({shotId, localFrame}) => {
  const staticPlacement = statics[shotId];
  const trackPlacement = tracked[shotId];
  if (!staticPlacement && !trackPlacement) return null;

  let left: number;
  let top: number;
  let width: number;
  let height: number;
  let angle = 0;
  if (staticPlacement) {
    const [x, y, w, h] = staticPlacement;
    left = x * 1920 / referenceWidth;
    top = y * 1080 / referenceHeight;
    width = w * 1920 / referenceWidth;
    height = h * 1080 / referenceHeight;
  } else {
    const track = motion.tracks[trackPlacement.track];
    const frame = Math.max(0, Math.min(localFrame, trackPlacement.freezeAtFrame));
    const sourceFrame = Math.min(Math.round(frame * track.fps / 30), track.frames.length - 1);
    const [x, y, rotation] = track.frames[sourceFrame];
    [width, height] = track.size;
    left = x - width / 2;
    top = y - height / 2;
    angle = rotation;
  }
  return (
    <>
      <svg width="0" height="0" style={{position: 'absolute'}} aria-hidden="true">
        <filter id={filterId} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={`${red} 0 0 0 0  0 ${green} 0 0 0  0 0 ${blue} 0 0  0 0 0 ${alpha} 0`}/>
        </filter>
      </svg>
      <div style={{position: 'absolute', left, top, width, height, overflow: 'hidden', pointerEvents: 'none',
        transform: `rotate(${angle}deg)`, transformOrigin: 'center'}}>
        <Img src={staticFile(`runtime/${edit.scarAsset}`)} style={{
          position: 'absolute',
          left: `${-100 * cropX / cropWidth}%`,
          top: `${-100 * cropY / cropHeight}%`,
          width: `${100 * sourceWidth / cropWidth}%`,
          height: `${100 * sourceHeight / cropHeight}%`,
          maxWidth: 'none',
          imageRendering: 'pixelated',
          filter: `url(#${filterId})`,
        }}/>
      </div>
    </>
  );
};
