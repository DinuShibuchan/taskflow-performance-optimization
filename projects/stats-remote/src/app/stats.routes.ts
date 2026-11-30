import { Routes } from '@angular/router';
import { StatsPage } from './stats/stats-page';

export const STATS_ROUTES: Routes = [
  { path: '', component: StatsPage, title: 'Stats · TaskFlow' },
];
