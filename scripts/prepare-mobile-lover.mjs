import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseLrcEntries} from './lrc.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const work = join(root, 'works/mobile-lover');
const version = process.env.AI_MV_VERSION || 'v003';
if (!/^v\d{3}$/.test(version)) throw new Error('Invalid AI_MV_VERSION.');
const local = join(root, '.local/mobile-lover', version);
const bundled = join(root, 'assets/mobile-lover');
const publicDir = join(local, 'public');
const sourceDir = join(local, 'source');
const fps = 24;
const sourceSeconds = 277.947;
const lyricStart = 39.18;
const [mode, originalDir, part] = process.argv.slice(2);
if (!['sample', 'edit'].includes(mode) || !originalDir) {
  throw new Error('Use: node scripts/prepare-mobile-lover.mjs <sample|edit> <original media directory> [startFrame-endFrame]');
}

const readJSON = (file) => JSON.parse(readFileSync(file, 'utf8'));
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const toFrame = (seconds) => Math.ceil(seconds * fps - 1e-7);
const point = (value) => Array.isArray(value) && value.length === 2 &&
  value.every((n) => Number.isFinite(n) && n >= 0 && n <= 1);
const quad = (value) => Array.isArray(value) && value.length === 4 && value.every(point) &&
  value.every(([x, y], index) => {
    const [b, c] = [value[(index + 1) % 4], value[(index + 2) % 4]];
    return (b[0] - x) * (c[1] - b[1]) - (b[1] - y) * (c[0] - b[0]) > 1e-5;
  });
const insideShot = (seconds, length) => Array.isArray(seconds) && seconds.length === 2 &&
  seconds.every(Number.isFinite) && seconds[0] >= 0 && seconds[1] > seconds[0] && seconds[1] * fps <= length;
const transitions = new Set(['dissolve', 'shade', 'warm', 'reveal', 'page', 'match', 'dip', 'glass', 'wind', 'drawer-cover', 'object-cover']);
const phoneScreens = new Set(['missed', 'calling', 'unanswered', 'anniversary', 'ended', 'draft']);
const preparedEffects = new Map();
const prepareEffect = (asset) => {
  if (!['steam', 'raindrop', 'rain-impact-v011'].includes(asset)) throw new Error(`Unknown local effect: ${asset}`);
  if (preparedEffects.has(asset)) return preparedEffects.get(asset);
  const localPackage = join(local, 'motions', asset, 'package');
  const bundledPackage = join(bundled, 'effects', asset, 'package');
  const packageDir = existsSync(localPackage) ? localPackage : version === 'v020' ? bundledPackage : localPackage;
  if (!existsSync(packageDir)) throw new Error(`Missing validated local or bundled effect: ${asset}`);
  const motion = readJSON(join(packageDir, 'source/motion.json'));
  const report = readJSON(join(packageDir, 'validation/report.json'));
  if (motion.id !== asset || !report.deliverable_ready || report.technical_validation.status !== 'pass' ||
      report.visual_validation.status !== 'pass' || !Array.isArray(motion.frames) || motion.frames.length < 4) {
    throw new Error(`Unvalidated local effect: ${asset}`);
  }
  const targetDir = join(publicDir, 'motion', asset);
  mkdirSync(targetDir, {recursive: true});
  const frames = motion.frames.map(({file, duration_ms}, index) => {
    if (file !== `frames/${String(index).padStart(3, '0')}.png` || !Number.isFinite(duration_ms) || duration_ms <= 0) {
      throw new Error(`Invalid local effect frame: ${asset}`);
    }
    const source = join(packageDir, 'source', file);
    const target = join(targetDir, basename(file));
    verifiedCopy(source, target, digest(source));
    return {file: `motion/${asset}/${basename(file)}`, durationMs: duration_ms};
  });
  preparedEffects.set(asset, frames);
  return frames;
};
const verifiedCopy = (from, to, sha256) => {
  if (sha256 !== digest(from)) throw new Error(`Source checksum mismatch: ${from}`);
  if (!existsSync(to)) copyFileSync(from, to);
  if (sha256 !== digest(to)) throw new Error(`Existing copy differs: ${to}`);
};
let snapshotManifest;
const imageSource = (file) => {
  const localImage = join(local, 'images', file);
  if (existsSync(localImage)) return localImage;
  const snapshot = join(bundled, version);
  const manifest = join(snapshot, 'manifest.json');
  if (!existsSync(manifest)) throw new Error(`Missing local image and bundled manifest: ${file}`);
  snapshotManifest ??= readJSON(manifest);
  if (snapshotManifest.version !== version || !Array.isArray(snapshotManifest.selectedImages)) {
    throw new Error(`Invalid bundled image manifest: ${version}`);
  }
  const entries = snapshotManifest.selectedImages.filter((entry) => entry.file === file);
  const source = join(snapshot, 'images', file);
  if (entries.length !== 1 || !/^[0-9a-f]{64}$/.test(entries[0].sha256) || !existsSync(source)) {
    throw new Error(`Missing or invalid bundled image: ${file}`);
  }
  if (digest(source) !== entries[0].sha256) throw new Error(`Bundled image checksum mismatch: ${file}`);
  return source;
};
const sourceManifest = readJSON(join(originalDir, 'manifest.json'));
if (sourceManifest.netease_id !== 2751017963 || sourceManifest.audio.path !== 'source.flac' ||
    sourceManifest.audio.returned_level !== 'hires' || sourceManifest.audio.duration_seconds !== sourceSeconds) {
  throw new Error('Use the selected 277.947-second NetEase Hi-Res source.');
}
mkdirSync(sourceDir, {recursive: true});
for (const record of [sourceManifest.audio, sourceManifest.lyrics.timed_lrc]) {
  verifiedCopy(join(originalDir, record.path), join(sourceDir, record.path), record.sha256);
}
const copiedManifest = join(sourceDir, 'manifest.json');
verifiedCopy(join(originalDir, 'manifest.json'), copiedManifest, digest(join(originalDir, 'manifest.json')));

const spec = readJSON(join(work, `${mode}-${version}.json`));
if (spec.captionStyle !== undefined && spec.captionStyle !== 'soft-ink') {
  throw new Error('Unknown caption style.');
}
if (spec.captionSize !== undefined && (spec.captionStyle !== 'soft-ink' ||
    !Number.isInteger(spec.captionSize) || spec.captionSize < 40 || spec.captionSize > 64)) {
  throw new Error('Invalid caption size.');
}
const durationFrames = toFrame(spec.to - spec.from);
if (!(spec.from >= 0 && spec.to > spec.from && spec.to <= sourceSeconds) || !spec.shots?.length ||
    spec.shots[0].at !== spec.from || (mode === 'edit' && (spec.from !== 0 || spec.to !== sourceSeconds))) {
  throw new Error('The cut must start on its first shot and stay inside the selected audio.');
}
const range = !part ? [0, durationFrames] : part.split('-').map(Number);
if ((part && (mode !== 'edit' || !/^\d+-\d+$/.test(part))) || range.length !== 2 ||
    range[0] < 0 || range[0] >= range[1] || range[1] > durationFrames) {
  throw new Error('Invalid half-open export frame range.');
}
const outputKey = part ? `edit-${part}` : mode;
const runtimeByKind = {clip: 'clips', image: 'images'};
for (const dir of Object.values(runtimeByKind)) mkdirSync(join(publicDir, dir), {recursive: true});
mkdirSync(join(local, 'qa'), {recursive: true});
const fontDir = join(publicDir, 'font');
if (!existsSync(join(fontDir, 'index.css'))) {
  mkdirSync(fontDir, {recursive: true});
  const sourceFont = join(root, 'node_modules/@fontsource-variable/noto-serif-sc');
  cpSync(join(sourceFont, 'files'), join(fontDir, 'files'), {recursive: true});
  copyFileSync(join(sourceFont, 'index.css'), join(fontDir, 'index.css'));
}

const identities = new Set();
const shots = spec.shots.flatMap((shot, index) => {
  const start = toFrame(shot.at - spec.from);
  const end = toFrame((spec.shots[index + 1]?.at ?? spec.to) - spec.from);
  if (!shot.id || identities.has(shot.id) || start < 0 || end <= start || end > durationFrames) {
    throw new Error(`Invalid or repeated shot: ${shot.id}`);
  }
  identities.add(shot.id);
  if (spec.motionPolicy === 'environment-only' && shot.clip && shot.clipRole !== 'environment') {
    throw new Error(`Character or unclassified motion in a still-character cut: ${shot.id}`);
  }
  if (spec.motionPolicy === 'reviewed-character' && shot.clip &&
      (!['environment', 'character'].includes(shot.clipRole) ||
       (shot.clipRole === 'character' && !shot.motionReview?.trim()))) {
    throw new Error(`Unreviewed or unclassified motion in ${shot.id}`);
  }
  const length = end - start;
  const {transition} = shot;
  const incomingFrom = spec.shots[index - 1];
  if ((index === 0 && transition) || (index > 0 && spec.transitionPolicy === 'per-cut' &&
      (!transition || transition.type === incomingFrom.transition?.type || !transition.note?.trim()))) {
    throw new Error(`Expected a distinct authored transition into ${shot.id}`);
  }
  if (transition) {
    const {frames, type, angle, feather, focus, fragmentStyle, object, treatment} = transition;
    if (!transitions.has(type) || !Number.isInteger(frames) || frames < 2 || frames >= length ||
        (angle !== undefined && (!Number.isFinite(angle) || angle < 0 || angle >= 360)) ||
        (feather !== undefined && (!Number.isFinite(feather) || feather < 2 || feather > 40)) ||
        (type === 'match' && !point(focus)) || (type === 'wind' && (angle === undefined || !incomingFrom.image || incomingFrom.clip)) ||
        (type === 'drawer-cover' && (incomingFrom.image !== 'drawer.png' || incomingFrom.clip)) ||
        (type === 'object-cover' && (incomingFrom.clip ||
          !((object === 'album-page' && incomingFrom.image === 'calendar-album.png') ||
            (object === 'ticket' && incomingFrom.image === 'drying-ticket-clean-v008.png') ||
            (object === 'old-ticket' && incomingFrom.image === 'old-tickets.png')))) ||
        (type !== 'object-cover' && object !== undefined) ||
        (treatment !== undefined && (type !== 'object-cover' || treatment !== 'paper-window')) ||
        (fragmentStyle !== undefined && (type !== 'wind' || fragmentStyle !== 'keepsake'))) {
      throw new Error(`Invalid incoming transition in ${shot.id}`);
    }
  }
  const outgoingFrames = spec.shots[index + 1]?.transition?.frames ?? 0;
  if (end + outgoingFrames <= range[0] || start >= range[1]) return [];
  const kind = shot.clip ? 'clip' : 'image';
  const file = shot[kind];
  if (!file || basename(file) !== file) throw new Error(`Expected a plain media filename for ${shot.id}`);
  const source = kind === 'image' ? imageSource(file) : join(local, runtimeByKind[kind], file);
  const target = join(publicDir, runtimeByKind[kind], file);
  const sha256 = digest(source);
  verifiedCopy(source, target, sha256);
  let posterSha256;
  if (kind === 'clip') {
    const stream = JSON.parse(execFileSync('ffprobe', ['-v','error','-select_streams','v:0','-show_entries',
      'stream=nb_frames,r_frame_rate','-of','json',source], {encoding: 'utf8'})).streams[0];
    const motionStart = shot.motionStart ?? 0;
    const motionFrames = shot.motionFrames ?? length;
    if (!Number.isInteger(motionStart) || !Number.isInteger(motionFrames) || motionStart < 0 || motionFrames < 1 ||
        motionStart + motionFrames > length || (motionStart > 0 && !shot.poster) ||
        (shot.motionMask !== undefined && (shot.motionMask !== 'train-window' || !shot.poster)) ||
        stream.r_frame_rate !== '24/1' || Number(stream.nb_frames) < motionFrames) {
      throw new Error(`Shot ${shot.id} has an invalid motion range or insufficient 24 fps frames.`);
    }
    if (shot.poster) {
      if (basename(shot.poster) !== shot.poster) throw new Error(`Invalid poster in ${shot.id}`);
      const poster = imageSource(shot.poster);
      posterSha256 = digest(poster);
      verifiedCopy(poster, join(publicDir, 'images', shot.poster), posterSha256);
    }
  }
  if (shot.trainParallax !== undefined && (kind !== 'clip' || shot.motionMask !== 'train-window' || !shot.poster ||
      !Number.isFinite(shot.trainParallax.x) || !Number.isFinite(shot.trainParallax.y) ||
      Math.abs(shot.trainParallax.x) > 8 || Math.abs(shot.trainParallax.y) > 4)) {
    throw new Error(`Invalid train window parallax in ${shot.id}`);
  }
  if (shot.screen) {
    const {type, box, plane, rise, contact, ringing, changeAt, fade} = shot.screen;
    const validBox = Array.isArray(box) && box.length === 4 &&
      box.every((value) => Number.isFinite(value) && value > 0) && box[0] + box[2] <= 1 && box[1] + box[3] <= 1;
    if (kind !== 'image' || !phoneScreens.has(type) || (plane ? !quad(plane) || box !== undefined : !validBox) ||
        (rise && !insideShot(rise, length)) || (fade && !insideShot(fade, length)) ||
        (contact !== undefined && (typeof contact !== 'string' || !contact.trim())) ||
        (ringing !== undefined && (!['calling', 'unanswered'].includes(type) || typeof ringing !== 'boolean')) ||
        (type === 'unanswered' ? !Number.isFinite(changeAt) || changeAt < .5 || changeAt * fps > length - 12
          : changeAt !== undefined)) {
      throw new Error(`Invalid screen placement, timing, or contact in ${shot.id}`);
    }
  }
  if (shot.chat) {
    const {plane, contact, incoming, outgoing, incomingAt, typingAt, sendAt, mode, secondIncoming, secondAt, echo} = shot.chat;
    const textValid = (value, max) => typeof value === 'string' && value.trim() === value &&
      value.length > 0 && value.length <= max;
    const validEcho = !echo || (mode === 'receive-only' && Array.isArray(echo.box) && echo.box.length === 4 &&
      echo.box.every(Number.isFinite) && echo.box[0] >= 0 && echo.box[1] >= 0 && echo.box[2] > 0 && echo.box[3] > 0 &&
      echo.box[0] + echo.box[2] <= 1 && echo.box[1] + echo.box[3] <= 1 &&
      Number.isFinite(echo.opacity) && echo.opacity > 0 && echo.opacity <= .9);
    if (kind !== 'image' || shot.screen || !quad(plane) || !textValid(contact, 6) ||
        !textValid(incoming, 5) || !Number.isFinite(incomingAt) || incomingAt < 0 || !validEcho ||
        (mode === 'receive-only'
          ? !textValid(secondIncoming, 5) || !Number.isFinite(secondAt) || secondAt <= incomingAt + .22 ||
            secondAt * fps > length - 12 || outgoing !== undefined || typingAt !== undefined || sendAt !== undefined
          : (mode !== undefined && mode !== 'typing') || !textValid(outgoing, 5) ||
            ![typingAt, sendAt].every(Number.isFinite) || typingAt <= incomingAt + .22 ||
            sendAt <= typingAt + .3 || sendAt * fps > length - 12 || secondIncoming !== undefined || secondAt !== undefined)) {
      throw new Error(`Invalid fictional chat in ${shot.id}`);
    }
  }
  if (shot.calendar) {
    const {plane, year, month, day, draw} = shot.calendar;
    if (kind !== 'image' || !quad(plane) || !insideShot(draw, length) || !Number.isInteger(year) || year < 100 ||
        !Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(day) || day < 1 ||
        day > new Date(Date.UTC(year, month, 0)).getUTCDate()) throw new Error(`Invalid calendar in ${shot.id}`);
  }
  if (shot.phoneLight) {
    const {center, radii, rise, pulse} = shot.phoneLight;
    if (kind !== 'image' || !point(center) || !point(radii) || radii.includes(0) || !insideShot(rise, length) ||
        (pulse !== undefined && (!Number.isFinite(pulse.period) || pulse.period < 1 || pulse.period > 20 ||
          !Number.isFinite(pulse.depth) || pulse.depth < 0 || pulse.depth > .8))) {
      throw new Error(`Invalid screen reflection in ${shot.id}`);
    }
  }
  if (shot.screenGlow) {
    const {center, radii, rise, opacity} = shot.screenGlow;
    if (kind !== 'image' || !point(center) || !point(radii) || radii.includes(0) || !insideShot(rise, length) ||
        !Number.isFinite(opacity) || opacity <= 0 || opacity > .25) {
      throw new Error(`Invalid screen glow in ${shot.id}`);
    }
  }
  let windowDim = shot.windowDim;
  if (windowDim) {
    const {polygon, from, to, offImage} = windowDim;
    if (kind !== 'image' || !Array.isArray(polygon) || polygon.length < 3 || !polygon.every(point) ||
        !insideShot([from, to], length) || (offImage !== undefined && (!offImage || basename(offImage) !== offImage))) {
      throw new Error(`Invalid window dimming mask in ${shot.id}`);
    }
    if (offImage) {
      const offSource = imageSource(offImage);
      const offSha256 = digest(offSource);
      verifiedCopy(offSource, join(publicDir, 'images', offImage), offSha256);
      windowDim = {...windowDim, offSha256};
    }
  }
  const effects = shot.effects?.map((effect) => {
    const {asset, box, opacity, start, end: stop, speed, phase} = effect;
    if (kind !== 'image' || !Array.isArray(box) || box.length !== 4 ||
        !box.every(Number.isFinite) || box[0] < 0 || box[1] < 0 || box[2] <= 0 || box[3] <= 0 ||
        box[0] + box[2] > 1 || box[1] + box[3] > 1 || !insideShot([start, stop], length) ||
        !Number.isFinite(opacity) || opacity <= 0 || opacity > 1 || !Number.isFinite(speed) || speed <= 0 ||
        !Number.isFinite(phase) || phase < 0 || phase >= 1) throw new Error(`Invalid local effect in ${shot.id}`);
    return {...effect, frames: prepareEffect(asset)};
  });
  if (shot.rain) {
    const {count, opacity, speed, mode, tilt, clips, ripples} = shot.rain;
    const validBox = (box) => Array.isArray(box) && box.length === 4 && box.every(Number.isFinite) &&
      box[0] >= 0 && box[1] >= 0 && box[2] > 0 && box[3] > 0 && box[0] + box[2] <= 1 && box[1] + box[3] <= 1;
    if (kind !== 'image' || !Number.isInteger(count) || count < 1 || count > (mode ? 300 : 120) ||
        !Number.isFinite(opacity) || opacity <= 0 || opacity > .5 ||
        !Number.isFinite(speed) || speed < 20 || speed > 1000 ||
        (mode !== undefined && (!['fall', 'glass'].includes(mode) || !Number.isFinite(tilt) || Math.abs(tilt) > .5 ||
          (clips !== undefined && (!Array.isArray(clips) || !clips.length ||
            clips.some((poly) => !Array.isArray(poly) || poly.length < 3 || !poly.every(point)))) ||
          (ripples !== undefined && (mode !== 'fall' || !validBox(ripples)))))) throw new Error(`Invalid rain in ${shot.id}`);
  }
  if (shot.atmosphere) {
    if (kind !== 'image' || !Array.isArray(shot.atmosphere) || shot.atmosphere.length > 5 ||
        shot.atmosphere.some(({type, box, opacity, speed}) =>
          !['water', 'train', 'drip', 'vehicle', 'traffic', 'glow'].includes(type) ||
          !Array.isArray(box) || box.length !== 4 || !box.every(Number.isFinite) ||
          box[0] < 0 || box[1] < 0 || box[2] <= 0 || box[3] <= 0 ||
          box[0] + box[2] > 1 || box[1] + box[3] > 1 ||
          !Number.isFinite(opacity) || opacity <= 0 || opacity > .8 ||
          (speed !== undefined && (!Number.isFinite(speed) || speed <= 0 || speed > 4)))) {
      throw new Error(`Invalid scene motion in ${shot.id}`);
    }
  }
  if (shot.windowWeather) {
    const {mode, clips, rainOpacity, fogOpacity, phase, rainStyle, rainCount} = shot.windowWeather;
    if (kind !== 'image' || !['rain', 'fog-rain'].includes(mode) ||
        !Array.isArray(clips) || !clips.length || clips.some((poly) =>
          !Array.isArray(poly) || poly.length < 3 || !poly.every(point)) ||
        !Number.isFinite(rainOpacity) || rainOpacity <= 0 || rainOpacity > .6 ||
        (mode === 'fog-rain' ? !Number.isFinite(fogOpacity) || fogOpacity <= 0 || fogOpacity > .8
          : fogOpacity !== undefined) || !Number.isInteger(phase) || phase < 0 || phase > 1000 ||
        (rainStyle !== undefined && rainStyle !== 'layered') ||
        (rainStyle === 'layered' ? !Number.isInteger(rainCount) || rainCount < 1 || rainCount > 200
          : rainCount !== undefined)) {
      throw new Error(`Invalid window weather in ${shot.id}`);
    }
  }
  if (shot.shapedRain && (!Number.isInteger(shot.shapedRain.count) || shot.shapedRain.count < 1 ||
      shot.shapedRain.count > 800 || !Number.isFinite(shot.shapedRain.opacity) ||
      shot.shapedRain.opacity <= 0 || shot.shapedRain.opacity > .8)) {
    throw new Error(`Invalid falling droplets in ${shot.id}`);
  }
  if (shot.groundSprays !== undefined && typeof shot.groundSprays !== 'boolean') {
    throw new Error(`Invalid ground spray in ${shot.id}`);
  }
  if (shot.naturalRain && (!Number.isInteger(shot.naturalRain.count) || shot.naturalRain.count < 1 ||
      shot.naturalRain.count > 800 || !Number.isFinite(shot.naturalRain.opacity) || shot.naturalRain.opacity <= 0 ||
      shot.naturalRain.opacity > .8 || !Number.isFinite(shot.naturalRain.wind) || Math.abs(shot.naturalRain.wind) > .3 ||
      typeof shot.naturalRain.ground !== 'boolean')) throw new Error(`Invalid natural rain in ${shot.id}`);
  const mediaLayers = (shot.mediaLayers ?? []).map((layer) => {
    const {file, offset, opacity, clips, box, softMask} = layer;
    if (!file || basename(file) !== file || !Number.isInteger(offset) || offset < 0 ||
        !Number.isFinite(opacity) || opacity <= 0 || opacity > .8 ||
        (clips !== undefined && (!Array.isArray(clips) || !clips.length ||
          clips.some((poly) => !Array.isArray(poly) || poly.length < 3 || !poly.every(point)))) ||
        (softMask !== undefined && !['pavement', 'pavement-left'].includes(softMask)) ||
        (box !== undefined && (!Array.isArray(box) || box.length !== 4 || !box.every(Number.isFinite) ||
          box[0] < 0 || box[1] < 0 || box[2] <= 0 || box[3] <= 0 || box[0] + box[2] > 1 || box[1] + box[3] > 1))) {
      throw new Error(`Invalid photographed layer in ${shot.id}`);
    }
    const source = join(local, 'clips', file);
    const target = join(publicDir, 'clips', file);
    const sha256 = digest(source);
    verifiedCopy(source, target, sha256);
    const stream = JSON.parse(execFileSync('ffprobe', ['-v','error','-select_streams','v:0','-show_entries',
      'stream=nb_frames,r_frame_rate','-of','json',source], {encoding: 'utf8'})).streams[0];
    if (stream.r_frame_rate !== '24/1' || Number(stream.nb_frames) < offset + length) {
      throw new Error(`Photographed layer in ${shot.id} does not cover the shot.`);
    }
    return {...layer, sha256};
  });
  return {id: shot.id, start, end, kind, file, sha256, poster: shot.poster, posterSha256,
    motionStart: shot.motionStart, motionFrames: shot.motionFrames, motionMask: shot.motionMask, trainParallax: shot.trainParallax, screen: shot.screen, chat: shot.chat, vignette: shot.vignette,
    clipRole: shot.clipRole, windowDim, calendar: shot.calendar, phoneLight: shot.phoneLight, screenGlow: shot.screenGlow,
    effects, rain: shot.rain, atmosphere: shot.atmosphere, windowWeather: shot.windowWeather, mediaLayers: mediaLayers.length ? mediaLayers : undefined,
    shapedRain: shot.shapedRain, groundSprays: shot.groundSprays, naturalRain: shot.naturalRain,
    transition, outgoingFrames: outgoingFrames || undefined};
});

const entries = parseLrcEntries(readFileSync(join(sourceDir, 'lyrics.timed.lrc'), 'utf8'));
const credits = entries.filter(({time}) => time > 0 && time < lyricStart).map(({text}) => text);
const lyrics = entries.filter(({time, text}) => time >= lyricStart && text);
if (credits.length !== 11 || lyrics.length !== 52) throw new Error('Unexpected title, credit or lyric count.');
const alignmentFile = join(sourceDir, 'subtitle-alignment.json');
const bundledAlignment = join(work, `subtitle-alignment-${version}.json`);
const alignment = existsSync(alignmentFile) ? readJSON(alignmentFile)
  : existsSync(bundledAlignment) ? readJSON(bundledAlignment) : {method: 'source LRC draft', adjustments: {}};
const timings = lyrics.map(({time, text}) => ({
  at: alignment.adjustments[time]?.start ?? time,
  finalEnd: alignment.adjustments[time]?.end ?? (time === 123.03 ? 129.25 : time === 267.18 ? 273.12 : null),
  text,
}));
const cues = timings.flatMap(({at, finalEnd, text}, index) => {
  const next = timings[index + 1]?.at ?? sourceSeconds;
  const stop = Math.min(next, finalEnd ?? next);
  if (stop <= at) throw new Error(`Invalid lyric time at ${at}`);
  if (stop <= spec.from || at >= spec.to) return [];
  const start = toFrame(Math.max(0, at - spec.from));
  const end = Math.min(durationFrames, toFrame(stop - spec.from));
  return end > start ? [{start, end, text}] : [];
});

const props = {durationFrames, showCredits: spec.from === 0, shots, cues, credits, captionStyle: spec.captionStyle, captionSize: spec.captionSize};
const propsPath = join(local, `${outputKey}-props.json`);
writeFileSync(propsPath, JSON.stringify(props));
const record = {version, fps, from: spec.from, to: spec.to, durationFrames, range,
  motionPolicy: spec.motionPolicy, transitionPolicy: spec.transitionPolicy, captionStyle: spec.captionStyle, captionSize: spec.captionSize,
  lyricCues: cues.length, alignment: alignment.method, sourceSha256: sourceManifest.audio.sha256,
  timedLrcSha256: sourceManifest.lyrics.timed_lrc.sha256,
  shots: shots.map(({id, file, sha256, poster, posterSha256, motionStart, motionFrames, motionMask, trainParallax, start, end, kind, clipRole, windowDim, screen, chat, calendar, phoneLight, screenGlow, effects, rain, atmosphere, windowWeather, mediaLayers, shapedRain, groundSprays, naturalRain, transition, outgoingFrames}) =>
    ({id, file, sha256, poster, posterSha256, motionStart, motionFrames, motionMask, trainParallax, start, end, kind, clipRole, windowDim, screen, chat, calendar, phoneLight, screenGlow, effects, rain, atmosphere, windowWeather, mediaLayers, shapedRain, groundSprays, naturalRain, transition, outgoingFrames}))};
writeFileSync(join(local, 'qa', `${outputKey}-inputs.json`), JSON.stringify(record, null, 2) + '\n');
console.log(JSON.stringify({mode, durationFrames, shots: shots.length, lyricCues: cues.length,
  alignment: alignment.method, propsPath}, null, 2));
