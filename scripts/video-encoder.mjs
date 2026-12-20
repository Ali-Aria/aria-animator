import { spawn } from 'node:child_process';

// Both CLIs accept --name=value and --name value.
function value(args, name) {
  const i = args.findIndex(arg => arg === name || arg.startsWith(name + '='));
  if (i < 0) return undefined;
  return args[i] === name ? args[i + 1] : args[i].slice(name.length + 1);
}

export function nvencArgs(args, engine) {
  const native = engine === 'kinetograph';
  const codec = value(args, '--codec') ?? 'h264';
  if (args[0] !== 'render' || !['h264', 'h265'].includes(codec)) return null;
  if (args.some(arg => /^(?:--help|-h|--encoder|--hardware-acceleration|--x264-preset|--encoding-max-rate|--encoding-buffer-size|--image-sequence)(?:=|$)/.test(arg))) return null;
  const output = native ? value(args, '-o') ?? value(args, '--output') : args[3];
  if (output && !output.startsWith('-') && !/\.mp4$/i.test(output)) return null;
  const crf = value(args, '--crf');
  const bitrate = value(args, '--video-bitrate');
  // Existing project CRFs are the software fallback. Leave lossless or invalid flags alone.
  if (crf !== undefined && (bitrate !== undefined || !/^(?:[1-9]|[1-4]\d|5[01])$/.test(crf))) return null;
  const preview = args.includes('--draft') || Number(value(args, '--scale')) <= 0.5;
  const flags = args.filter((arg, i) => !arg.startsWith('--crf=') && arg !== '--crf' && args[i - 1] !== '--crf');
  if (bitrate === undefined) flags.push('--video-bitrate=' + (preview ? '5M' : '16M'));
  flags.push(native ? '--encoder=' + (codec === 'h265' ? 'hevc_nvenc' : 'h264_nvenc') : '--hardware-acceleration=required');
  return flags;
}

// Forward progress immediately. Keep only the last diagnostics for an encoder-specific retry.
function invoke(cli, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, ...args], { env, stdio: ['inherit', 'pipe', 'pipe'] });
    let tail = '';
    for (const stream of ['stdout', 'stderr']) {
      child[stream].on('data', chunk => {
        tail = (tail + chunk.toString()).slice(-8192);
      });
      child[stream].pipe(process[stream], { end: false });
    }
    child.once('error', reject);
    child.once('close', (code, signal) => resolve({ code: code ?? 1, signal, tail }));
  });
}

function nvencUnavailable(tail) {
  return tail.split(/\r?\n/).some(line =>
    /no (?:nvenc )?capable devices|cannot load (?:nvcuda|nvencodeapi)|openencodesessionex failed|driver does not support the required nvenc/i.test(line) ||
    (/nvenc/i.test(line) && /unknown encoder|unsupported encoder|cannot open|failed to (?:open|init)|unavailable|not found|not available|not supported|error while opening encoder|no such device|no encode device|not compiled/i.test(line))
  );
}

async function encode(cli, args, engine, env) {
  const auto = process.platform === 'win32' && process.env.VIDEO_NVENC !== 'off';
  const gpu = auto && nvencArgs(args, engine);
  if (gpu) console.error('[video] NVENC requested', gpu.at(-1), '--video-bitrate=' + value(gpu, '--video-bitrate'));
  const result = await invoke(cli, gpu || args, env);
  if (!gpu || !result.code || result.signal) return result.code;
  if (!nvencUnavailable(result.tail)) return result.code;
  console.error('[video] NVENC unavailable. Retrying once with the original CPU settings.');
  return (await invoke(cli, args, env)).code;
}

export function runVideoCli(cli, args, engine) {
  return encode(cli, args, engine, process.env);
}
