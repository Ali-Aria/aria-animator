import { resolve } from 'node:path';
import { runVideoCli } from './video-encoder.mjs';

const cli = resolve('node_modules/@remotion/cli/remotion-cli.js');
process.exitCode = await runVideoCli(cli, ['render', ...process.argv.slice(2)], 'remotion');
