import '@angular/compiler';
import { ɵsetAngularAppEngineManifest } from '@angular/ssr';
import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import cors from 'cors';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Initialize Angular App Engine Manifest for SSR
try {
  // @ts-ignore
  const manifest = await import('./angular-app-engine-manifest.mjs');
  ɵsetAngularAppEngineManifest(manifest.default || manifest);
} catch (e) {
  console.warn('Could not load angular-app-engine-manifest.mjs:', e);
}

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');

const app = express();
app.use(cors());
const angularApp = new AngularNodeAppEngine();

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Fallback to client shell if route was not handled by SSR
 */
app.use((req, res) => {
  res.sendFile(resolve(browserDistFolder, 'index.csr.html'));
});

if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4200;
  app.listen(port, () => {
    console.log(`Node Express SSR server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
