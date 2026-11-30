import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Client },
  { path: 'tasks', renderMode: RenderMode.Client },
  { path: 'tasks/**', renderMode: RenderMode.Client },
  { path: 'stats', renderMode: RenderMode.Client },
  { path: 'stats/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
