import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {XiangYu, type Cue} from './xiang-yu';
import {XiangYuCutV002} from './xiang-yu-cut-v002';
import {XiangYuFullV001} from './xiang-yu-full-v001';
import {XiangYuMotionV002} from './xiang-yu-motion-v002';
import {XiangYuBowAnchorsV003, XiangYuHandsAnchorsV003, XiangYuMotionV003, XiangYuMotionV004, XiangYuMotionV005, XiangYuMotionV006, XiangYuMotionV007, XiangYuMotionV008, XiangYuMotionV009, XiangYuMotionV010, XiangYuMotionV011, XiangYuMotionV012, XiangYuMotionV013, XiangYuMotionV014, XiangYuMotionV015, XiangYuMotionV015StillReview, XiangYuMotionV016, XiangYuMotionV017} from './xiang-yu-motion-v003';
import storyboard from '../../../works/xiang-yu/storyboard.json';
import full from '../../../works/xiang-yu/full-v001.json';

const Root: React.FC = () => (
  <>
    <Composition
      id="XiangYuStudy"
      component={XiangYu}
      durationInFrames={storyboard.durationFrames}
      fps={storyboard.fps}
      width={storyboard.width}
      height={storyboard.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuCutV002"
      component={XiangYuCutV002}
      durationInFrames={storyboard.durationFrames}
      fps={storyboard.fps}
      width={storyboard.width}
      height={storyboard.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuFullV001"
      component={XiangYuFullV001}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV002"
      component={XiangYuMotionV002}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV003"
      component={XiangYuMotionV003}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV004"
      component={XiangYuMotionV004}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV005"
      component={XiangYuMotionV005}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV006"
      component={XiangYuMotionV006}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV007"
      component={XiangYuMotionV007}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV008"
      component={XiangYuMotionV008}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV009"
      component={XiangYuMotionV009}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV010"
      component={XiangYuMotionV010}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV011"
      component={XiangYuMotionV011}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV012"
      component={XiangYuMotionV012}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV013"
      component={XiangYuMotionV013}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV014"
      component={XiangYuMotionV014}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV015"
      component={XiangYuMotionV015}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV015StillReview"
      component={XiangYuMotionV015StillReview}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV016"
      component={XiangYuMotionV016}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuMotionV017"
      component={XiangYuMotionV017}
      durationInFrames={full.durationFrames}
      fps={full.fps}
      width={full.width}
      height={full.height}
      defaultProps={{cues: [] as Cue[]}}
    />
    <Composition
      id="XiangYuHandsAnchorsV003"
      component={XiangYuHandsAnchorsV003}
      durationInFrames={4}
      fps={full.fps}
      width={full.width}
      height={full.height}
    />
    <Composition
      id="XiangYuBowAnchorsV003"
      component={XiangYuBowAnchorsV003}
      durationInFrames={4}
      fps={full.fps}
      width={full.width}
      height={full.height}
    />
  </>
);

registerRoot(Root);
