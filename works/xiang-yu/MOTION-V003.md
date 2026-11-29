# Xiang Yu: motion and edit v003

This version retains the full-song timing and private audio from v001. It
replaces ten repeated shot selections with alternate spring, camp, farewell,
river, rain, winter and Jiangnan viewpoints; the larger narrative motifs still
return where they serve the ending. [`motion-v003.json`](motion-v003.json)
records each replacement, the selected clips, transition type and duration.

The second camp bow uses four identity-locked poses and a held final pose. A
separate four-pose close-up shows the shared ribbon gently loosening. Their
composited anchors are interpolated locally with [RIFE ncnn Vulkan](https://github.com/nihui/rife-ncnn-vulkan)
and then reviewed as encoded video. The local `hatch-pet` skill and
[`animated-sticker-maker`](https://github.com/wufei-png/animated-sticker-maker)
were references for identity locks, coherent pose sequences, explicit timing,
and visual review; the sticker workflow is designed for a single subject and
is not itself a multi-character MV renderer. The alternate-image prompts and
references are in [`motion-asset-prompts-v003.json`](../../assets/xiang-yu/motion-asset-prompts-v003.json).

Transitions are selected by shot: soft mist reveals, rain or ribbon wipes,
warm light, a blurred dream dissolve, darkened fades and occasional hard cuts.
They are implemented as frame-driven Remotion styles, without CSS animations.
This is inspired by the available transition families in
[Remotion's transition documentation](https://www.remotion.dev/docs/transitions/);
the composition does not depend on `@remotion/transitions`.

Two new image-to-video clips animate the rainy eaves and cloak. Local trials of
the banner and spring meeting introduced an extra figure, so those generated
clips were rejected and their stills remain in the edit. Other parts of the MV
still use the earlier clips, layered sprite animation, atmosphere or still
images. Review the encoded output for pose, hand and texture artifacts;
interpolation improves continuity but cannot guarantee correct anatomy.

## Recreate local media

Prepare the full-song and v002 inputs first, following
[`MOTION-V002.md`](MOTION-V002.md). This includes the earlier local clips.
To regenerate the selected new silent image-to-video takes after provisioning
the same local model and runtime, run:

```bash
for shot in jiangnan-eaves rain-cloak-detail; do
  python3 scripts/generate-wan-motion.py --spec works/xiang-yu/wan-motion-v003.json \
    --output-dir .local/xiang-yu/motion-v003/clips "$shot" || break
done
```

The generator refuses to overwrite prior files. Review any regenerated take
before adopting it: the trim and temporal filter record this cut's choices,
not a guarantee that another run is visually identical.

The interpolated bow and ribbon need the RIFE 20221029 macOS release with
`rife-v4.6`. The archive used for this cut is about 416 MB and has SHA-256
`4a63a1f3c9c715773c57d2ee51df1b315ed20cd6c63103e45c483ecc4400b595`.
For a fresh local installation:

```bash
mkdir -p .local/toolchains/rife-ncnn
curl -fL https://github.com/nihui/rife-ncnn-vulkan/releases/download/20221029/rife-ncnn-vulkan-20221029-macos.zip \
  -o .local/toolchains/rife-ncnn/rife-macos-20221029.zip
shasum -a 256 .local/toolchains/rife-ncnn/rife-macos-20221029.zip
unzip -q -n .local/toolchains/rife-ncnn/rife-macos-20221029.zip \
  'rife-ncnn-vulkan-20221029-macos/rife-ncnn-vulkan' \
  'rife-ncnn-vulkan-20221029-macos/LICENSE' \
  'rife-ncnn-vulkan-20221029-macos/rife-v4.6/*' -d .local/toolchains/rife-ncnn
```

Compare the printed hash before extracting. Set `AI_MV_BROWSER` to the local
Chrome executable, then render and interpolate the four anchors for each
action. These commands refuse to overwrite an existing final clip and retain
their intermediate frames under `.local/` for inspection:

```bash
node scripts/render-rife-v003.mjs hands
node scripts/render-rife-v003.mjs bow
```

The interpolation script renders 960×540 anchors, requests 25 ordered frames,
adds the authored initial and final holds, and validates the encoded stream.
The source keyframes and timing remain in the repository; derived clips and
all private audio, lyrics and output movies remain ignored in `.local/`.

## Render

```bash
npm run check:full-inputs
npm run prepare:xiang-yu-motion-v003
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuMotionV003 \
  .local/xiang-yu/renders/remotion-motion-v003.mp4 \
  --props=.local/xiang-yu/full-v001/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=4 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```

Preparation validates the local clip profiles and copy hashes. It is not a
substitute for visual playback review or checking lyric timing against audio.
