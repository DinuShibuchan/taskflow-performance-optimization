import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subject, catchError, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import { EMPTY_FILTER, TaskFilter } from '../core/models';
import { TaskApi } from '../core/task-api';
import { TaskStore } from '../core/task-store';
import { filterTasks } from '../core/task-filter';
import { sortTasks } from '../core/task-sort';
import { paginate, totalPages } from '../core/paginate';
import { TaskFilterBar } from './task-filter-bar';
import { TaskList } from './task-list';
import { Pagination } from './pagination';

@Component({
  selector: 'app-tasks-page',
  imports: [RouterLink, TaskFilterBar, TaskList, Pagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tasks-page.html',
})
export class TasksPage implements OnInit {
  protected readonly store = inject(TaskStore);
  private readonly api = inject(TaskApi);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly pageSize = 5;
  protected readonly filter = signal<TaskFilter>(EMPTY_FILTER);
  protected readonly page = signal(1);
  /** Ids of the tasks the server found for the search box, or null when not searching. */
  protected readonly matches = signal<Set<number> | null>(null);

  protected readonly filtered = computed(() => {
    const ids = this.matches();
    const tasks = ids ? this.store.tasks().filter((t) => ids.has(t.id)) : this.store.tasks();
    return sortTasks(filterTasks(tasks, { ...this.filter(), search: '' }));
  });
  protected readonly pageCount = computed(() => totalPages(this.filtered().length, this.pageSize));
  protected readonly visible = computed(() => paginate(this.filtered(), this.page(), this.pageSize));

  private readonly search$ = new Subject<string>();

  constructor() {
    this.search$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((term) => {
          if (!term) {
            this.matches.set(null);
            return of(null);
          }
          return this.api.searchTasks(term).pipe(catchError(() => of([])));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((found) => {
        if (found !== null) {
          this.matches.set(new Set(found.map((t) => t.id)));
        }
      });
  }

  ngOnInit() {
    if (!this.store.loaded() && !this.store.loading()) this.store.load();
  }

  protected onFilterChange(filter: TaskFilter) {
    this.filter.set(filter);
    this.page.set(1);
    this.search$.next(filter.search.trim());
  }
}
