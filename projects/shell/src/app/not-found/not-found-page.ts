import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card" data-testid="not-found">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <a class="btn" routerLink="/tasks">Go to tasks</a>
    </section>
  `,
})
export class NotFoundPage {}
