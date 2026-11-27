import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Task } from '../core/models';
import { TaskRow } from './task-row';

@Component({
  selector: 'app-task-list',
  imports: [TaskRow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (tasks().length === 0) {
      <p class="muted card" data-testid="empty">No tasks match your filters.</p>
    } @else {
      <ul class="task-list">
        @for (task of tasks(); track task.id) {
          <li><app-task-row [task]="task" (toggle)="toggle.emit($event)" (remove)="remove.emit($event)" /></li>
        }
      </ul>
    }
  `,
  styles: `
    .task-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem; }
  `,
})
export class TaskList {
  readonly tasks = input.required<Task[]>();
  readonly toggle = output<Task>();
  readonly remove = output<Task>();
}
