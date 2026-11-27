import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TaskApi } from '../core/task-api';
import { calculateStats } from '../core/task-stats';
import { TODAY } from '../core/today';
import { TaskChart } from './task-chart';

@Component({
  selector: 'app-stats-page',
  imports: [TaskChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section data-testid="stats-page">
      <h1>Stats</h1>
      @if (stats(); as s) {
        <div class="stat-grid">
          <div class="card stat"><span class="label">Total tasks</span><strong data-testid="stat-total">{{ s.total }}</strong></div>
          <div class="card stat"><span class="label">Completion</span><strong data-testid="stat-completion">{{ s.completionRate }}%</strong></div>
          <div class="card stat"><span class="label">Overdue</span><strong data-testid="stat-overdue">{{ s.overdue }}</strong></div>
          <div class="card stat"><span class="label">Remaining hours</span><strong data-testid="stat-remaining-hours">{{ s.remainingHours }}</strong></div>
        </div>
        @defer (on viewport; prefetch on idle) {
          <app-task-chart [tasks]="tasks() ?? []" />
        } @placeholder (minimum 200ms) {
          <div class="card chart placeholder" data-testid="chart-placeholder">
            <p class="muted">Loading chart…</p>
          </div>
        }
      } @else {
        <p class="muted" data-testid="loading">Loading…</p>
      }
    </section>
  `,
  styles: `
    .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; }
    .stat { display: grid; gap: 0.25rem; }
    .label { color: var(--text-muted); font-size: 0.85rem; }
    strong { font-size: 2rem; }
    .placeholder { margin-top: 1rem; min-height: 200px; display: grid; place-items: center; }
  `,
})
export class StatsPage {
  private readonly api = inject(TaskApi);
  private readonly today = inject(TODAY);
  protected readonly tasks = toSignal(this.api.getTasks(), { initialValue: null });
  protected readonly stats = computed(() => {
    const tasks = this.tasks();
    return tasks ? calculateStats(tasks, this.today()) : null;
  });
}
