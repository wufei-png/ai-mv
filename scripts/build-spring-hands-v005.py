#!/usr/bin/env python3
"""Rebuild the reviewed local hands clip into a separate, non-overwriting directory.

The review applies to the recorded clip hash. A different reconstruction must
not silently replace it, even if the same source images and model were used.
"""

import argparse
import hashlib
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "assets/xiang-yu/spring-hands-motion-prompts-v005.json"


def sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def run(*args):
    subprocess.run(args, check=True, cwd=ROOT)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, help="New directory for the reconstruction candidate")
    args = parser.parse_args()
    output = Path(args.output).resolve()
    record = json.loads(MANIFEST.read_text())
    generation = record["keyframeGeneration"]
    interpolation = record["localInterpolation"]
    original = ROOT / generation["inputs"][0]["path"]
    generated = ROOT / generation["output"]["path"]
    model = ROOT / ".local/toolchains/rife-ncnn/rife-ncnn-vulkan-20221029-macos/rife-v4.6"
    rife = model.parent / "rife-ncnn-vulkan"
    for path, expected in ((original, generation["inputs"][0]["sha256"]),
                           (generated, generation["output"]["sha256"]),
                           (model / "flownet.bin", interpolation["modelSha256"])):
        if not path.is_file() or sha256(path) != expected:
            raise SystemExit(f"Missing or changed input: {path}")
    if not rife.is_file():
        raise SystemExit("Local RIFE executable missing; see works/xiang-yu/MOTION-V003.md.")
    output.mkdir(parents=True, exist_ok=False)
    anchors = output / "anchors"
    frames = output / "interpolated"
    fullframes = output / "fullframes"
    for folder in (anchors, frames, fullframes):
        folder.mkdir()

    base = Image.open(original).convert("RGB")
    candidate = Image.open(generated).convert("RGB")
    if base.size != (1672, 941) or candidate.size != base.size:
        raise SystemExit("Unexpected input dimensions")
    mask = Image.new("L", base.size)
    ImageDraw.Draw(mask).polygon(interpolation["polygon"], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(interpolation["featherRadiusPixels"]))
    edited = Image.composite(candidate, base, mask)
    crop = tuple(interpolation["crop"])
    for index, frame in enumerate((base, edited), start=1):
        frame.crop(crop).save(anchors / f"{index:08}.png")

    run(str(rife), "-i", str(anchors), "-o", str(frames), "-n", "13", "-m", str(model),
        "-g", "0", "-j", "1:1:1", "-f", "%08d.png")
    face_crops = ((400, 90, 810, 410), (1120, 80, 1530, 400))
    for index in range(13):
        patch = Image.open(frames / f"{index + 1:08}.png").convert("RGB")
        full = base.copy()
        full.paste(patch, crop[:2])
        result = Image.composite(full, base, mask)
        if any(ImageChops.difference(base.crop(box), result.crop(box)).getbbox() for box in face_crops):
            raise SystemExit("Face region changed during compositing")
        result.save(fullframes / f"{index:03}.png")

    sequence = fullframes / "sequence.txt"
    with sequence.open("x") as playlist:
        for index in range(13):
            duration = 0.45 if index == 0 else 1.0 if index == 12 else 0.15
            playlist.write(f"file '{index:03}.png'\nduration {duration}\n")
        playlist.write("file '012.png'\n")
    encoded = output / "spring-hands-local-v005-encoded.mp4"
    run("ffmpeg", "-v", "error", "-n", "-f", "concat", "-safe", "0", "-i", str(sequence),
        "-t", "3.1", "-filter:v", "scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p",
        "-r", "30", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-an",
        "-movflags", "+faststart", str(encoded))
    # The reviewed artifact was remuxed to remove its preview audio. Repeat the
    # same metadata-only remux so the rebuilt container can match its hash.
    clip = output / "spring-hands-local-v005-rebuilt.mp4"
    run("ffmpeg", "-v", "error", "-n", "-i", str(encoded), "-map", "0:v:0", "-c:v", "copy", "-an",
        "-movflags", "+faststart", str(clip))
    actual = sha256(clip)
    expected = record["approvedSilentClip"]["sha256"]
    print(json.dumps({"clip": str(clip), "sha256": actual, "matchesApprovedClip": actual == expected}, indent=2))
    if actual != expected:
        raise SystemExit("Rebuilt candidate differs from the reviewed clip; keep it separate for review.")


if __name__ == "__main__":
    main()
