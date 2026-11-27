import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Priority, Status, TaskDraft, User } from '../core/models';
import { TaskApi } from '../core/task-api';
import { TaskStore } from '../core/task-store';
import { TODAY } from '../core/today';
import { notInPast } from './validators';

@Component({
  selector: 'app-task-form-page',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './task-form-page.html',
  styles: `
    form { display: grid; gap: 1rem; max-width: 640px; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    @media (max-width: 640px) { .two { grid-template-columns: 1fr; } }
    .field { display: grid; gap: 0.3rem; }
    .actions { display: flex; gap: 0.5rem; }
  `,
})
export class TaskFormPage implements OnInit {
  private readonly api = inject(TaskApi);
  private readonly store = inject(TaskStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly today = inject(TODAY);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly users = toSignal(this.api.getUsers(), { initialValue: [] as User[] });
  protected readonly taskId = signal<number | null>(null);

  protected readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3), Validators.maxLength(80)] }),
    description: new FormControl('', { nonNullable: true }),
    status: new FormControl<Status>('todo', { nonNullable: true }),
    priority: new FormControl<Priority>('medium', { nonNullable: true }),
    dueDate: new FormControl('', { nonNullable: true, validators: [Validators.required, notInPast(this.today)] }),
    estimateHours: new FormControl<number | null>(1, [Validators.required, Validators.min(1), Validators.max(40)]),
    assigneeId: new FormControl<number | null>(null, Validators.required),
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.api
        .getTask(Number(id))
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((task) => {
          this.taskId.set(task.id);
          const { id: _, ...draft } = task;
          this.form.setValue(draft);
        });
    }
  }

  protected save() {
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const draft: TaskDraft = { ...value, estimateHours: Number(value.estimateHours), assigneeId: Number(value.assigneeId) };
    const id = this.taskId();
    const request = id === null ? this.store.add(draft) : this.store.update({ ...draft, id });
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.router.navigate(['/tasks']));
  }
}
