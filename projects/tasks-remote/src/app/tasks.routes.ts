import { Routes } from '@angular/router';
import { TasksPage } from './tasks/tasks-page';
import { TaskFormPage } from './task-form/task-form-page';
import { TaskDetailsPage } from './task-details/task-details-page';

export const TASKS_ROUTES: Routes = [
  { path: '', component: TasksPage, title: 'Tasks · TaskFlow' },
  { path: 'new', component: TaskFormPage, title: 'New task · TaskFlow' },
  { path: ':id', component: TaskDetailsPage, title: 'Task · TaskFlow' },
  { path: ':id/edit', component: TaskFormPage, title: 'Edit task · TaskFlow' },
];
