import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { Status, Task, TaskDraft } from './models';
import { TaskApi } from './task-api';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly api = inject(TaskApi);

  readonly tasks = signal<Task[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly loaded = signal(false);
  readonly openCount = computed(() => this.tasks().filter((t) => t.status !== 'done').length);

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.api.getTasks().subscribe((tasks) => {
      this.tasks.set(tasks);
      this.loading.set(false);
      this.loaded.set(true);
    });
  }

  add(draft: TaskDraft) {
    return this.api
      .createTask(draft)
      .pipe(tap((created) => this.tasks.update((list) => [...list, created])));
  }

  update(task: Task) {
    return this.api
      .updateTask(task)
      .pipe(tap((saved) => this.tasks.update((list) => list.map((t) => (t.id === saved.id ? saved : t)))));
  }

  toggle(task: Task) {
    const status: Status = task.status === 'done' ? 'todo' : 'done';
    this.api.updateTask({ ...task, status }).subscribe((saved) => {
      this.tasks.update((list) => list.map((t) => (t.id === saved.id ? saved : t)));
    });
  }

  remove(id: number) {
    this.api.deleteTask(id).subscribe(() => this.tasks.update((list) => list.filter((t) => t.id !== id)));
  }
}
