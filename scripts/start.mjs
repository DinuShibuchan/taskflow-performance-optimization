// npm start: Mock API + Tasks Remote (4201) + Stats Remote (4202) + Shell Host (4200)
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const NG_CLI = resolve(ROOT, 'node_modules/@angular/cli/bin/ng.js');

// Ensure shared library is built first for Native Federation bundling
if (!existsSync(resolve(ROOT, 'dist/shared'))) {
  console.log('Building shared library...');
  spawnSync(process.execPath, [NG_CLI, 'build', 'shared'], { cwd: ROOT, stdio: 'inherit' });
}

const run = (...args) => spawn(process.execPath, args, { cwd: ROOT, stdio: 'inherit' });

console.log('Starting TaskFlow Micro Frontend Architecture:');
console.log('  • Mock REST API:   http://localhost:3001/mock-api');
console.log('  • Tasks Remote:    http://localhost:4201');
console.log('  • Stats Remote:    http://localhost:4202');
console.log('  • Shell Host:      http://localhost:4200');

const children = [
  run('mock-api/server.mjs'),
  run(NG_CLI, 'serve', 'tasks-remote'),
  run(NG_CLI, 'serve', 'stats-remote'),
  run(NG_CLI, 'serve', 'shell'),
];

const stop = () => {
  children.forEach((c) => {
    try {
      c.kill();
    } catch {}
  });
  process.exit();
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
children.forEach((c) => c.on('exit', (code) => code && stop()));
