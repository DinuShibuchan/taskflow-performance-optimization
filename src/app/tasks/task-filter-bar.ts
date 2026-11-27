import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { EMPTY_FILTER, TaskFilter } from '../core/models';

@Component({
  selector: 'app-task-filter-bar',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="filters card" [formGroup]="form" role="search">
      <label>
        Search
        <input data-testid="search" formControlName="search" placeholder="Search by title" />
      </label>
      <label>
        Status
        <select data-testid="status-filter" formControlName="status">
          <option value="all">All</option>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>
      </label>
      <label>
        Priority
        <select data-testid="priority-filter" formControlName="priority">
          <option value="all">All</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </label>
      <button type="button" class="btn" data-testid="clear-filters" (click)="clear()">Clear filters</button>
    </form>
  `,
  styles: `
    .filters { display: grid; grid-template-columns: 2fr 1fr 1fr auto; gap: 0.75rem; align-items: end; margin-bottom: 1rem; }
    label { display: grid; gap: 0.25rem; font-size: 0.85rem; color: var(--text-muted); }
    @media (max-width: 640px) { .filters { grid-template-columns: 1fr 1fr; } label:first-child { grid-column: 1 / -1; } }
  `,
})
export class TaskFilterBar {
  readonly filterChange = output<TaskFilter>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    search: EMPTY_FILTER.search,
    status: EMPTY_FILTER.status,
    priority: EMPTY_FILTER.priority,
  });

  constructor() {
    this.form.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged((a, b) => a.search === b.search && a.status === b.status && a.priority === b.priority),
        takeUntilDestroyed()
      )
      .subscribe(() => this.filterChange.emit(this.form.getRawValue()));
  }

  protected clear() {
    this.form.reset({ search: '', status: 'all', priority: 'all' });
  }
}
