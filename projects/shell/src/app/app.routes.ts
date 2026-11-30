import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { NotFoundPage } from './not-found/not-found-page';

export const routes: Routes = [
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  {
    path: 'tasks',
    loadChildren: () =>
      loadRemoteModule('tasks-remote', './routes')
        .then((m) => m.TASKS_ROUTES)
        .catch((err) => {
          console.error('Failed to load remote "tasks-remote"', err);
          throw err;
        }),
  },
  {
    path: 'stats',
    loadChildren: () =>
      loadRemoteModule('stats-remote', './routes')
        .then((m) => m.STATS_ROUTES)
        .catch((err) => {
          console.error('Failed to load remote "stats-remote"', err);
          throw err;
        }),
  },
  { path: '**', component: NotFoundPage, title: 'Not found · TaskFlow' },
];
