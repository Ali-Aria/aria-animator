import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';

const PRESET_RATIOS = {
  /** 去掉底部 16% 字幕带，适合纯主画面检测。 */
  'no-subtitle': { x: 0, y: 0, w: 1, h: 0.84 },
  /** 去掉底部字幕带和右下角出镜人物区域。 */
  'main-left': { x: 0, y: 0, w: 0.76, h: 0.82 },
  /** 取画面中央核心区，避开页眉、底部字幕和四角角标。 */
  'main-center': { x: 0.1, y: 0.1, w: 0.8, h: 0.74 },
};

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `${command} exited with status ${result.status}`);
  }
  return result.stdout;
}

function resolveCrop(values, streamWidth, streamHeight) {
  if (values.crop !== undefined && values.preset !== undefined) {
    throw new Error('Pass either --crop or --preset, not both.');
  }

  if (values.preset !== undefined) {
    const ratio = PRESET_RATIOS[values.preset];
    if (!ratio) {
      throw new Error(
        `Unknown preset "${values.preset}". Available: ${Object.keys(PRESET_RATIOS).join(', ')}.`,
      );
    }
    const x = Math.round(streamWidth * ratio.x);
    const y = Math.round(streamHeight * ratio.y);
    const width = Math.max(1, Math.min(streamWidth - x, Math.round(streamWidth * ratio.w)));
    const height = Math.max(1, Math.min(streamHeight - y, Math.round(streamHeight * ratio.h)));
    return { x, y, width, height, label: `${values.preset} (${x},${y},${width},${height})` };
  }

  if (values.crop !== undefined) {
    if (!/^\d+,\d+,\d+,\d+$/.test(values.crop)) {
      throw new Error('Use --crop x,y,width,height in pixels.');
    }
    const [x, y, width, height] = values.crop.split(',').map(Number);
    if (width < 1 || height < 1 || x + width > streamWidth || y + height > streamHeight) {
      throw new Error(`Crop is outside the ${streamWidth}x${streamHeight} video.`);
    }
    return { x, y, width, height, label: values.crop };
  }

  return null;
}

function scan() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      crop: { type: 'string' },
      preset: { type: 'string' },
      seconds: { type: 'string', default: '3' },
      noise: { type: 'string', default: '0.002' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  if (values.help) {
    console.log(
      [
        'Usage: node find-static-spans.mjs <video> [--crop x,y,width,height | --preset <name>] [--seconds 3] [--noise 0.002]',
        'Presets:',
        '  no-subtitle  Exclude bottom 16% subtitle band',
        '  main-left    Exclude bottom subtitle band and bottom-right host PiP',
        '  main-center  Center 80%x74% region avoiding header, subtitles, and corner marks',
      ].join('\n'),
    );
    return;
  }

  if (positionals.length !== 1) throw new Error('Pass one video path or use --help.');
  const [video] = positionals;
  const seconds = Number(values.seconds);
  const noise = Number(values.noise);
  if (!Number.isFinite(seconds) || seconds <= 0 || !Number.isFinite(noise) || noise < 0 || noise >= 1) {
    throw new Error('Use a positive duration and a noise threshold in [0, 1).');
  }

  const metadata = JSON.parse(
    run('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=width,height,duration:format=duration',
      '-of',
      'json',
      '-i',
      video,
    ]),
  );
  const stream = metadata.streams[0];
  if (!stream) throw new Error('No video stream found.');
  const streamDuration = Number(stream.duration);
  const duration = Number.isFinite(streamDuration) ? streamDuration : Number(metadata.format?.duration);
  if (!Number.isFinite(duration) || duration <= 0) throw new Error('Could not measure video duration.');

  const crop = resolveCrop(values, stream.width, stream.height);
  const filters = [];
  if (crop) {
    filters.push(`crop=w=${crop.width}:h=${crop.height}:x=${crop.x}:y=${crop.y}:exact=1`);
  }
  filters.push(`freezedetect=n=${noise}:d=${seconds}`, 'metadata=mode=print:file=-');

  const report = run('ffmpeg', [
    '-hide_banner',
    '-nostdin',
    '-v',
    'error',
    '-i',
    video,
    '-map',
    '0:v:0',
    '-an',
    '-vf',
    filters.join(','),
    '-f',
    'null',
    '-',
  ]);

  const spans = [];
  let start;
  for (const match of report.matchAll(/^lavfi\.freezedetect\.freeze_(start|end)=([\d.eE+-]+)/gm)) {
    const time = Number(match[2]);
    if (match[1] === 'start') {
      start = time;
    } else if (start !== undefined) {
      spans.push({ start, end: time, seconds: Number((time - start).toFixed(3)) });
      start = undefined;
    }
  }
  if (start !== undefined) {
    spans.push({ start, end: duration, seconds: Number((duration - start).toFixed(3)) });
  }

  console.log(
    JSON.stringify(
      {
        crop: crop ? crop.label : 'full frame',
        minimumSeconds: seconds,
        noise,
        spans,
      },
      null,
      2,
    ),
  );
}

try {
  scan();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
