import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { Task } from '../core/models';
import { TaskApi } from '../core/task-api';
import { TaskComments } from './task-comments';

@Component({
  selector: 'app-task-details-page',
  imports: [RouterLink, TaskComments],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="back" routerLink="/tasks">← All tasks</a>
    @if (task(); as task) {
      <article class="card details">
        <h1 data-testid="task-title">{{ task.title }}</h1>
        <p>{{ task.description }}</p>
        <dl class="facts">
          <div><dt>Status</dt><dd>{{ task.status }}</dd></div>
          <div><dt>Priority</dt><dd>{{ task.priority }}</dd></div>
          <div><dt>Due</dt><dd>{{ task.dueDate }}</dd></div>
          <div><dt>Estimate</dt><dd>{{ task.estimateHours }} h</dd></div>
        </dl>
        <div class="actions">
          <a class="btn" [routerLink]="['/tasks', task.id, 'edit']">Edit</a>
          <a class="btn" data-testid="next-task" [routerLink]="['/tasks', task.id + 1]">Next task →</a>
        </div>
      </article>
      <app-task-comments [taskId]="task.id" />
    } @else if (notFound()) {
      <p class="card" data-testid="task-not-found">Task not found.</p>
    } @else {
      <p class="muted" data-testid="loading">Loading…</p>
    }
  `,
  styles: `
    .facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 0.75rem; margin: 1rem 0; }
    dt { font-size: 0.8rem; color: var(--text-muted); }
    dd { margin: 0; font-weight: 600; text-transform: capitalize; }
    .actions { display: flex; gap: 0.5rem; }
  `,
})
export class TaskDetailsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(TaskApi);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly task = signal<Task | null>(null);
  protected readonly notFound = signal(false);

  ngOnInit() {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = Number(params.get('id'));
          if (!id) {
            this.notFound.set(true);
            return of(null);
          }
          this.notFound.set(false);
          return this.api.getTask(id).pipe(
            catchError(() => {
              this.notFound.set(true);
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((task) => this.task.set(task));
  }
}
