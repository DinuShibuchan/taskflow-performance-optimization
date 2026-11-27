import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterRenderEffect, inject, input, viewChild } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { Status, Task } from '../core/models';

Chart.register(...registerables);

const STATUSES: Status[] = ['todo', 'in-progress', 'done'];

@Component({
  selector: 'app-task-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card chart" data-testid="task-chart">
      <h2>Tasks by status</h2>
      <canvas #canvas role="img" aria-label="Bar chart of tasks by status"></canvas>
    </section>
  `,
  styles: `
    .chart { margin-top: 1rem; }
    canvas { max-height: 280px; }
  `,
})
export class TaskChart {
  readonly tasks = input.required<Task[]>();
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: Chart;

  constructor() {
    afterRenderEffect(() => {
      const counts = STATUSES.map((s) => this.tasks().filter((t) => t.status === s).length);
      if (this.chart) {
        this.chart.data.datasets[0].data = counts;
        this.chart.update();
        return;
      }
      const canvas = this.canvas().nativeElement;
      if (!canvas.getContext('2d')) return;
      this.chart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: ['To do', 'In progress', 'Done'],
          datasets: [{ label: 'Tasks', data: counts, backgroundColor: '#4353d6', borderRadius: 4 }],
        },
        options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } },
      });
    });
    inject(DestroyRef).onDestroy(() => this.chart?.destroy());
  }
}
