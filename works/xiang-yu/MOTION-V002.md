# Xiang Yu: motion cut v002

This local cut retains the full-song v001 edit and its 57-shot timeline. Twelve
locally generated silent image-to-video takes, one also used as a shortened
repeat, are used across 21 shots. They depict stream washing, wiping a fingertip,
mending, concern over armor, a shared farewell ribbon, rain shelter, hair
binding, turning away, riding, willow, a winter hairpin and the imagined
Jiangnan. Three river shots use a hand-positioned ribbon sprite cycle. Rain,
petals, embers, fog, snow, water ripples, camera moves and dissolves continue
across the edit. The other shots remain still-image based; this is not a fully
animated film.

[`motion-v002.json`](motion-v002.json) specifies the shot overrides and clip
durations. [`wan-motion-v002.json`](wan-motion-v002.json) records source-image
names, prompts, seeds, the generation profile, trims and temporal filtering.
The two prompt records linked from [asset provenance](../../assets/xiang-yu/PROVENANCE.md)
describe the generated animation plates and sprite sheets. Sprite alternatives
for washing, hair binding, riding and the willow shot are retained in the edit;
the selected local video takes precedence when present.

The source clips were generated locally on Apple Silicon with the Q4 version of
[Wan 2.2 TI2V 5B Turbo](https://huggingface.co/hum-ma/Wan2.2-TI2V-5B-Turbo-GGUF),
the [UMT5 Q4 encoder](https://huggingface.co/city96/umt5-xxl-encoder-gguf),
and the [TAEHV Wan 2.2 decoder](https://github.com/madebyollin/taehv), using
[`stable-diffusion.cpp`](https://github.com/leejet/stable-diffusion.cpp).
Generation was 832×480 at 24 fps, with 97 frames and four diffusion steps.
Selected clips were cut short to remove faulty tails or fit a brief shot, and
several were lightly smoothed to reduce flicker. The clips are retimed to their
shots in the 30 fps composition, without changing the original song. Some
facial, color and detail variation remains and needs visual review. Recreating
the same prompts and seed is not a guarantee of identical frames.

## Local generation inputs

Generated clips, model weights, recordings, lyrics, manifests containing
private inputs and rendered videos are ignored by Git. For another machine,
install FFmpeg/FFprobe, CMake and the Apple developer command-line tools, build
the Metal CLI at revision `77b72a2efed78f55de26892c7e909cee001e8b83`, and place
the following files relative to the repository root:

| File | Source used in this cut |
| --- | --- |
| `.local/toolchains/wan-i2v/vendor/stable-diffusion.cpp/build/bin/sd-cli` | stable-diffusion.cpp revision above, Metal enabled |
| `.local/toolchains/wan-i2v/models/turbo/Wan2_2-TI2V-5B-Turbo-Q4_K_S.gguf` | hum-ma/Wan2.2-TI2V-5B-Turbo-GGUF, revision `9873ba175b4b204a81f4a43c9644e6c385ee4459` |
| `.local/toolchains/wan-i2v/models/Wan2.2-TI2V-5B-GGUF/umt5-xxl-encoder-Q4_K_M.gguf` | city96/umt5-xxl-encoder-gguf, revision `b535255bee98c2b0a59ea7c0ae2dcd0c6657b3b7` |
| `.local/toolchains/wan-i2v/models/taew2_2.safetensors` | TAEHV `safetensors/taew2_2.safetensors`, SHA-256 `b84609b2a133d48434bd9636bfcb44bf05168dc436e2d3cecf26256faa1f5325` |

For example, the CLI can be built in a fresh toolchain directory with:

```bash
mkdir -p .local/toolchains/wan-i2v/vendor
git clone https://github.com/leejet/stable-diffusion.cpp.git .local/toolchains/wan-i2v/vendor/stable-diffusion.cpp
git -C .local/toolchains/wan-i2v/vendor/stable-diffusion.cpp checkout 77b72a2efed78f55de26892c7e909cee001e8b83
git -C .local/toolchains/wan-i2v/vendor/stable-diffusion.cpp submodule update --init ggml
cmake -S .local/toolchains/wan-i2v/vendor/stable-diffusion.cpp \
  -B .local/toolchains/wan-i2v/vendor/stable-diffusion.cpp/build \
  -DSD_METAL=ON -DSD_WEBP=OFF -DSD_WEBM=OFF -DCMAKE_BUILD_TYPE=Release
cmake --build .local/toolchains/wan-i2v/vendor/stable-diffusion.cpp/build --target sd-cli -j 4
```

For a fresh installation, the two GGUF weights can be downloaded at the
recorded revisions with the Hugging Face CLI; the decoder comes from its
author's repository. These downloads occupy several gigabytes:

```bash
python3 -m venv .local/toolchains/wan-i2v/hf-venv
.local/toolchains/wan-i2v/hf-venv/bin/pip install 'huggingface_hub==0.36.2'
.local/toolchains/wan-i2v/hf-venv/bin/hf download hum-ma/Wan2.2-TI2V-5B-Turbo-GGUF \
  Wan2_2-TI2V-5B-Turbo-Q4_K_S.gguf --revision 9873ba175b4b204a81f4a43c9644e6c385ee4459 \
  --local-dir .local/toolchains/wan-i2v/models/turbo
.local/toolchains/wan-i2v/hf-venv/bin/hf download city96/umt5-xxl-encoder-gguf \
  umt5-xxl-encoder-Q4_K_M.gguf --revision b535255bee98c2b0a59ea7c0ae2dcd0c6657b3b7 \
  --local-dir .local/toolchains/wan-i2v/models/Wan2.2-TI2V-5B-GGUF
curl -fL https://raw.githubusercontent.com/madebyollin/taehv/main/safetensors/taew2_2.safetensors \
  -o .local/toolchains/wan-i2v/models/taew2_2.safetensors
shasum -a 256 .local/toolchains/wan-i2v/models/taew2_2.safetensors
```

Compare the decoder hash to the value in the table above. After placing the
listed weights and the artwork, generate each shot locally:

```bash
for shot in spring-creek mending bind-hair willow-farewell morning-ride shelter-one \
  spring-hands concern refrain-one-farewell turn-away snow-hairpin jiangnan-one; do
  python3 scripts/generate-wan-motion.py "$shot" || break
done
```

The generator refuses to overwrite any existing output. It saves silent clips
and generation logs under `.local/xiang-yu/motion-v002/clips/`. Review each
take, including its tail, before using it: the selected trims are editorial
choices, and a regenerated take can require different ones. The local setup
used for this version occupies approximately 11 GB, including unused test
weights, and may need substantial unified memory during generation.

## Render

First prepare the original full-song inputs as described in the root README.
Then copy the selected local clips into the ignored runtime directory and render:

```bash
npm run check:full-inputs
npm run prepare:xiang-yu-motion
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuMotionV002 \
  .local/xiang-yu/renders/remotion-motion-v002-enhanced.mp4 \
  --props=.local/xiang-yu/full-v001/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=4 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```

The preparation step checks the selected clips' stream profile and duration
and verifies each runtime copy. It does not assess motion quality, verify lyric
timing by listening, or grant publication rights.
