# AI MV

An independent portfolio and production workspace for AI-assisted music videos.
Each work keeps its creative direction and reproducible production instructions;
released works can link to an authorized public viewing location.

## Works

- [Xiang Yu — pixel narrative study](works/xiang-yu/README.md): a local,
  same-song Remotion / HyperFrames comparison followed by a full-length edit.
  Version v017 was published on 2026-11-13: [watch on Bilibili](https://www.bilibili.com/video/BV1mUWa6AEdd/).
- [Remotion cut v002](works/xiang-yu/REMOTION-CUT-V002.md): the first creative
  editing pass after choosing Remotion as the primary engine.
- [Full-song cut v001](works/xiang-yu/FULL-STORYBOARD-V001.md): the narrative
  edit for the complete recording, rendered locally.
- [Motion cut v002](works/xiang-yu/MOTION-V002.md): the full edit with selected
  locally generated character motion and atmospheric effects.
- [Motion and edit v003](works/xiang-yu/MOTION-V003.md): alternate shots,
  context-specific transitions and interpolated keyframe actions.
- [Seedance trial edit v004](works/xiang-yu/MOTION-V004.md): three locally
  stored generated clips, approved image choices, and revised transitions.
- [Clear-still edit v005](works/xiang-yu/MOTION-V005.md): selected stills for
  blurry facial motion, reviewed local hand action, mounted departure, and corrected water effects.
- [Shelter edit v006](works/xiang-yu/MOTION-V006.md): a reviewed canopy image and scene-specific rain masking.
- [Atmosphere edit v007](works/xiang-yu/MOTION-V007.md): scene-specific petals, motes, leaves and window snow.
- [Calligraphy edit v008](works/xiang-yu/MOTION-V008.md): translucent brush-style lyrics and more visible scene-specific particles.
- [Subtle edit v009](works/xiang-yu/MOTION-V009.md): unaccented lyrics and softened dark leaves.

## Reproduce the study

Node.js 22+, FFmpeg, FFprobe, and a compatible local Chrome are required.
Install the pinned dependencies and check the source:

```bash
npm ci
npm run check
```

`npm run check:ci` runs TypeScript, Node syntax, tracked synthetic tests, and
tests using repository fixtures. It does not depend on private or untracked
media. Name CI tests `*.synthetic.test.mjs` or `*.repo.test.mjs`, and tests that
require local-only inputs `*.local.test.mjs`. An unclassified tracked test fails
the gate instead of being omitted silently. `npm run check` also picks up any
local test files under `tests/`, regardless of that classification.

Provide your own recording and timed LRC file. The preparation step writes
only ignored local media and runtime copies, records the source hashes locally,
and refuses to replace a different existing study:

```bash
npm run prepare:xiang-yu -- /path/to/source.flac /path/to/lyrics.lrc
npm run check:inputs
```

Render the two implementations using the same input and output profile. Set
`AI_MV_BROWSER` to your Chrome executable. The recordings and output MP4s remain
local. The commands intentionally disable HyperFrames telemetry for this
comparison.

```bash
mkdir -p .local/xiang-yu/renders
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuStudy \
  .local/xiang-yu/renders/remotion.mp4 \
  --props=.local/xiang-yu/study-v001/remotion-props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=2 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
HYPERFRAMES_NO_TELEMETRY=1 HYPERFRAMES_BROWSER_PATH="$AI_MV_BROWSER" \
  ./node_modules/.bin/hyperframes render engines/hyperframes \
  --output="$PWD/.local/xiang-yu/renders/hyperframes.mp4" --fps=30 --quality=looks --workers=2
npm run compare:xiang-yu -- .local/xiang-yu/renders/remotion.mp4 \
  .local/xiang-yu/renders/hyperframes.mp4 .local/xiang-yu/comparison
```

These commands render the fixed study interval, not a general-purpose song
converter. Review the supplied LRC against the actual recording; automatic or
imported timestamps are not evidence of listening accuracy.
The comparison step copies both video streams, replaces their audio with one
shared AAC encode, validates the output profiles and audio packet hashes, and
writes a local side-by-side review page.

To render the follow-up cut after the same preparation step, use the existing
Remotion command with composition `XiangYuCutV002` and a new output filename.
Its shot timing and camera settings live in
[`works/xiang-yu/remotion-cut-v002.json`](works/xiang-yu/remotion-cut-v002.json).

For the complete song, supply the same source files and render the separate
composition. This cut is fixed to the specified 250.67-second recording and
requires a substantially longer render:

```bash
npm run prepare:xiang-yu-full -- /path/to/source.flac /path/to/lyrics.lrc
npm run check:full-inputs
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuFullV001 \
  .local/xiang-yu/renders/remotion-full-v001.mp4 \
  --props=.local/xiang-yu/full-v001/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=2 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```

For the motion cut, prepare the same full-song inputs and the selected local
video clips, then follow the [motion production and render notes](works/xiang-yu/MOTION-V002.md).

## Repository boundaries

The repository contains code, production notes, and specifically included
visual assets. Audio, source lyrics, private inputs, rendered videos, caches,
and generated local manifests stay in `.local/` or another private location.
They are not included in a clone; a user must supply their own authorized
source media. See [media provenance](assets/xiang-yu/PROVENANCE.md).

The MIT license applies to the code in this repository. Music, lyrics, artwork,
and finished videos have their own rights and are not relicensed by the code
license. See the relevant work and asset records before reuse or publication.
