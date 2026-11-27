// npm start: mock API + Angular dev server, stopped together with Ctrl+C.
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const run = (...args) => spawn(process.execPath, args, { cwd: ROOT, stdio: 'inherit' });

const children = [
  run('mock-api/server.mjs'),
  run('node_modules/@angular/cli/bin/ng.js', 'serve', '--proxy-config', 'proxy.conf.json'),
];

const stop = () => {
  children.forEach((c) => c.kill());
  process.exit();
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
children.forEach((c) => c.on('exit', (code) => code && stop()));
