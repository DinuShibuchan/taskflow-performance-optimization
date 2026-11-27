import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Status, Task } from '../core/models';

const STATUS_LABELS: Record<Status, string> = { todo: 'To do', 'in-progress': 'In progress', done: 'Done' };

@Component({
  selector: 'app-task-row',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="row card" data-testid="task-row" [class.done]="task().status === 'done'">
      <div class="main">
        <a class="title" data-testid="task-link" [routerLink]="['/tasks', task().id]">{{ task().title }}</a>
        <div class="meta">
          <span class="chip {{ task().priority }}">{{ task().priority }}</span>
          <span>{{ statusLabels[task().status] }}</span>
          <span>Due {{ task().dueDate }}</span>
          <span>{{ task().estimateHours }} h</span>
        </div>
      </div>
      <div class="actions">
        <button type="button" class="btn" data-testid="toggle" (click)="toggle.emit(task())">
          {{ task().status === 'done' ? 'Reopen' : 'Mark done' }}
        </button>
        <button type="button" class="btn danger" data-testid="delete" [attr.aria-label]="'Delete ' + task().title" (click)="delete()">
          Delete
        </button>
      </div>
    </article>
  `,
  styles: `
    .row { display: flex; justify-content: space-between; gap: 1rem; align-items: center; flex-wrap: wrap; }
    .title { font-weight: 600; color: var(--text); text-decoration: none; }
    .title:hover { color: var(--primary); }
    .done .title { text-decoration: line-through; color: var(--text-muted); }
    .meta { display: flex; gap: 0.75rem; flex-wrap: wrap; font-size: 0.85rem; color: var(--text-muted); margin-top: 0.25rem; }
    .actions { display: flex; gap: 0.5rem; }
  `,
})
export class TaskRow {
  readonly task = input.required<Task>();
  readonly toggle = output<Task>();
  readonly remove = output<Task>();
  protected readonly statusLabels = STATUS_LABELS;

  protected delete() {
    this.remove.emit(this.task());
  }
}
