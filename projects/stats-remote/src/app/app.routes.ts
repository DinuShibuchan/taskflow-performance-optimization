import { Routes } from '@angular/router';
import { STATS_ROUTES } from './stats.routes';

export const routes: Routes = [
  { path: '', redirectTo: 'stats', pathMatch: 'full' },
  { path: 'stats', children: STATS_ROUTES },
];
