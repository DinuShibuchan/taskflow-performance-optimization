// Tiny in-memory REST API for TaskFlow. No dependencies.
// Run: node mock-api/server.mjs  (listens on http://localhost:3001)
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const seed = JSON.parse(readFileSync(new URL('./db.json', import.meta.url), 'utf8'));
const DELAY_MS = 200;

function isoDate(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function readBody(req) {
  if (req.body !== undefined) return Promise.resolve(req.body);
  return new Promise((ok) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      try {
        ok(raw ? JSON.parse(raw) : {});
      } catch {
        ok(null);
      }
    });
  });
}

export function createMockApi() {
  const db = {
    users: structuredClone(seed.users),
    tasks: seed.tasks.map(({ dueInDays, ...t }) => ({ ...t, dueDate: isoDate(dueInDays) })),
    comments: structuredClone(seed.comments),
  };
  let nextId = Math.max(...db.tasks.map((t) => t.id)) + 1;

  return async (req, res, next) => {
    // Works standalone and when mounted in Express (which strips the mount path from req.url).
    const url = new URL(req.originalUrl ?? req.url, 'http://local');
    const path = url.pathname;
    const m = path.match(/^\/mock-api\/(users|tasks)(?:\/(\d+))?(?:\/(comments))?\/?$/);
    const send = (status, data) =>
      setTimeout(() => {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(data === undefined ? '' : JSON.stringify(data));
      }, DELAY_MS);

    if (!m) return next ? next() : send(404, { message: 'Not found' });
    const [, resource, idText, sub] = m;
    const id = idText ? Number(idText) : undefined;
    const method = req.method;

    if (resource === 'users') return method === 'GET' && !id ? send(200, db.users) : send(404, { message: 'Not found' });

    const index = id === undefined ? -1 : db.tasks.findIndex((t) => t.id === id);
    if (id !== undefined && index === -1) return send(404, { message: `Task ${id} not found` });

    if (sub === 'comments') {
      return method === 'GET' ? send(200, db.comments.filter((c) => c.taskId === id)) : send(405, { message: 'Method not allowed' });
    }

    if (method === 'GET' && id === undefined) {
      const q = url.searchParams.get('q')?.trim().toLowerCase();
      return send(200, q ? db.tasks.filter((t) => t.title.toLowerCase().includes(q)) : db.tasks);
    }
    if (method === 'GET') return send(200, db.tasks[index]);

    if (method === 'DELETE' && id !== undefined) {
      db.tasks.splice(index, 1);
      return send(204);
    }

    const body = await readBody(req);
    if (!body || typeof body !== 'object' || typeof body.title !== 'string') {
      return send(400, { message: 'Invalid task' });
    }
    if (method === 'POST' && id === undefined) {
      const task = { ...body, id: nextId++ };
      db.tasks.push(task);
      return send(201, task);
    }
    if (method === 'PUT' && id !== undefined) {
      db.tasks[index] = { ...body, id };
      return send(200, db.tasks[index]);
    }
    return send(405, { message: 'Method not allowed' });
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.MOCK_API_PORT ?? 3001);
  createServer(createMockApi()).listen(port, () => console.log(`Mock API on http://localhost:${port}/mock-api`));
}
