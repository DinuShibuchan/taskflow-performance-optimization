import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="pagination" aria-label="Pagination">
      <button type="button" class="btn" data-testid="prev" [disabled]="page() <= 1" (click)="pageChange.emit(page() - 1)">
        Previous
      </button>
      <span data-testid="page-info">Page {{ page() }} of {{ totalPages() }}</span>
      <button type="button" class="btn" data-testid="next" [disabled]="page() >= totalPages()" (click)="pageChange.emit(page() + 1)">
        Next
      </button>
    </nav>
  `,
  styles: `
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1rem; }
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly pageChange = output<number>();
}
