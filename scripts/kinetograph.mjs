import {runVideoCli} from './video-encoder.mjs';
import {existsSync, readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const version = '0.3.0';
const local = process.env.LOCALAPPDATA;
const roots = process.env.KINETOGRAPH_ROOT ? [process.env.KINETOGRAPH_ROOT] :
  [process.cwd(), ...(local ? [join(local, 'CodexVideoTools', 'kinetograph', version)] : [])];
const dir = roots.map(root => resolve(root, 'node_modules/kinetograph'))
  .find(dir => existsSync(join(dir, 'package.json')));
if (!dir) {
  console.error('Kinetograph 0.3.0 missing. Set KINETOGRAPH_ROOT to the installation prefix.');
  process.exit(1);
}
const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
if (pkg.version !== version || typeof pkg.bin?.kinetograph !== 'string') {
  throw new Error('Expected kinetograph@' + version + ' in ' + dir);
}
process.exitCode = await runVideoCli(resolve(dir, pkg.bin.kinetograph), process.argv.slice(2), 'kinetograph');
