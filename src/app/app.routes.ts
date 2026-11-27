import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  {
    path: 'tasks',
    loadComponent: () => import('./tasks/tasks-page').then((m) => m.TasksPage),
    title: 'Tasks · TaskFlow',
  },
  {
    path: 'tasks/new',
    loadComponent: () => import('./task-form/task-form-page').then((m) => m.TaskFormPage),
    title: 'New task · TaskFlow',
  },
  {
    path: 'tasks/:id',
    loadComponent: () => import('./task-details/task-details-page').then((m) => m.TaskDetailsPage),
    title: 'Task · TaskFlow',
  },
  {
    path: 'tasks/:id/edit',
    loadComponent: () => import('./task-form/task-form-page').then((m) => m.TaskFormPage),
    title: 'Edit task · TaskFlow',
  },
  {
    path: 'stats',
    loadComponent: () => import('./stats/stats-page').then((m) => m.StatsPage),
    title: 'Stats · TaskFlow',
  },
  {
    path: '**',
    loadComponent: () => import('./not-found/not-found-page').then((m) => m.NotFoundPage),
    title: 'Not found · TaskFlow',
  },
];

