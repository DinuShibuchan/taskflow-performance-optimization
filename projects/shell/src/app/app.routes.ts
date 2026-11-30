import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { NotFoundPage } from './not-found/not-found-page';

const isBrowser = typeof window !== 'undefined';

export const routes: Routes = [
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  {
    path: 'tasks',
    loadChildren: () =>
      isBrowser
        ? loadRemoteModule('tasks-remote', './routes')
            .then((m) => m.TASKS_ROUTES)
            .catch((err) => {
              console.error('Failed to load remote "tasks-remote"', err);
              throw err;
            })
        : Promise.resolve([]),
  },
  {
    path: 'stats',
    loadChildren: () =>
      isBrowser
        ? loadRemoteModule('stats-remote', './routes')
            .then((m) => m.STATS_ROUTES)
            .catch((err) => {
              console.error('Failed to load remote "stats-remote"', err);
              throw err;
            })
        : Promise.resolve([]),
  },
  { path: '**', component: NotFoundPage, title: 'Not found · TaskFlow' },
];
