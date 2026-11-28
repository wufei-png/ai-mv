"""Generate one local, silent motion clip; model installation is separate."""

import argparse
import hashlib
import json
from pathlib import Path
import subprocess


ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SPEC = ROOT / 'works/xiang-yu/wan-motion-v002.json'
TOOL = ROOT / '.local/toolchains/wan-i2v'
MODELS = TOOL / 'models/Wan2.2-TI2V-5B-GGUF'
OUTPUT = ROOT / '.local/xiang-yu/motion-v002/clips'


def filename(value):
    if not value or Path(value).name != value:
        raise ValueError('Expected a plain filename in the motion manifest.')
    return value


def encode(source, target, frames=None, video_filter=None):
    command = ['ffmpeg', '-v', 'error', '-n', '-i', str(source)]
    if frames is not None:
        command += ['-frames:v', str(frames)]
    if video_filter is not None:
        command += ['-vf', video_filter]
    command += ['-an', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p',
                '-movflags', '+faststart', str(target)]
    subprocess.run(command, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--spec', type=Path, default=DEFAULT_SPEC, help='Generation manifest JSON.')
    parser.add_argument('--asset-dir', type=Path, default=ROOT / 'assets/xiang-yu', help='Directory containing source artwork.')
    parser.add_argument('--output-dir', type=Path, default=OUTPUT, help='Directory for generated clips.')
    parser.add_argument('shot_id', help='Shot id from the selected manifest.')
    args = parser.parse_args()
    spec = json.loads(args.spec.read_text())
    clip = next((item for item in spec['clips'] if item['shotId'] == args.shot_id), None)
    if clip is None:
        parser.error('Unknown shot id for the selected manifest.')
    settings = {**spec, **clip.get('settings', {})}
    args.output_dir.mkdir(parents=True, exist_ok=True)
    mp4 = args.output_dir / filename(clip['file'])
    avi = args.output_dir / (mp4.stem + '.avi')
    log_path = args.output_dir / (mp4.stem + '.log')
    trim = clip.get('trim')
    trimmed = args.output_dir / filename(trim['file']) if trim else None
    post_process = clip.get('postProcess')
    processed = args.output_dir / filename(post_process['file']) if post_process else None
    if any(path.exists() for path in (mp4, avi, log_path, trimmed, processed) if path is not None):
        raise SystemExit('An output already exists; inspect it or choose a new version.')
    cli = TOOL / 'vendor/stable-diffusion.cpp/build/bin/sd-cli'
    transformer = TOOL / 'models/turbo/Wan2_2-TI2V-5B-Turbo-Q4_K_S.gguf'
    encoder = MODELS / 'umt5-xxl-encoder-Q4_K_M.gguf'
    decoder = TOOL / 'models/taew2_2.safetensors'
    image = args.asset_dir / filename(clip['source'])
    if not all(path.is_file() for path in (cli, transformer, encoder, decoder, image)):
        raise SystemExit('Local runtime, model weights or source artwork are missing.')
    command = [str(cli), '-M', 'vid_gen', '--diffusion-model', str(transformer),
               '--t5xxl', str(encoder), '--taesd', str(decoder), '-i', str(image),
               '-p', clip['prompt'], '-n', spec['negativePrompt'], '-W', str(settings['width']),
               '-H', str(settings['height']), '--video-frames', str(settings['frames']), '--fps', str(settings['fps']),
               '--steps', str(settings['steps']), '--cfg-scale', str(settings['cfgScale']), '--sampling-method', 'euler',
               '--flow-shift', str(settings['flowShift']), '--seed', str(clip['seed']), '--offload-to-cpu',
               '--mmap', '--backend', 'diffusion=metal,vae=metal,te=cpu', '--flash-attn', 'on', '-o', str(avi)]
    with log_path.open('x') as log:
        result = subprocess.run(command, stdout=log, stderr=subprocess.STDOUT)
    if result.returncode or not avi.is_file():
        raise SystemExit(f'Generation failed; inspect {log_path}.')
    encode(avi, mp4)
    probe = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0',
                       '-show_entries', 'stream=width,height,nb_frames,r_frame_rate', '-of', 'json', str(mp4)]))['streams'][0]
    if (int(probe['nb_frames']) != settings['frames'] or probe['width'] != settings['width'] or
            probe['height'] != settings['height'] or probe['r_frame_rate'] != f"{settings['fps']}/1"):
        raise SystemExit('Generated video profile does not match the request.')
    if trim:
        encode(mp4, trimmed, trim['frames'])
    if post_process:
        encode(trimmed or mp4, processed, video_filter=post_process['filter'])
    digest = hashlib.sha256(mp4.read_bytes()).hexdigest()
    print(json.dumps({'ok': True, 'shotId': clip['shotId'], 'file': str(mp4), 'sha256': digest,
                      'trimmedFile': str(trimmed) if trimmed else None,
                      'processedFile': str(processed) if processed else None}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
