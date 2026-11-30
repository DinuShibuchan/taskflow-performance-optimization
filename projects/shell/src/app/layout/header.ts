import { ChangeDetectionStrategy, Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TaskStore } from 'shared';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="app-header">
      <div class="container bar">
        <a class="brand" routerLink="/tasks">TaskFlow</a>
        <nav aria-label="Main">
          <a routerLink="/tasks" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Tasks</a>
          <a routerLink="/tasks/new" routerLinkActive="active">New task</a>
          <a routerLink="/stats" routerLinkActive="active">Stats</a>
        </nav>
        <span class="badge" data-testid="open-count" title="Open tasks">{{ openCount() }} open</span>
      </div>
    </header>
  `,
  styles: `
    .app-header { background: var(--surface); border-bottom: 1px solid var(--border); }
    .bar { display: flex; align-items: center; gap: 1.5rem; padding-block: 0.75rem; flex-wrap: wrap; }
    .brand { font-weight: 700; font-size: 1.15rem; color: var(--primary); text-decoration: none; }
    nav { display: flex; gap: 1rem; flex: 1; }
    nav a { color: var(--text-muted); text-decoration: none; padding: 0.25rem 0; border-bottom: 2px solid transparent; }
    nav a.active { color: var(--text); border-bottom-color: var(--primary); }
    .badge { background: var(--primary-soft); color: var(--primary); border-radius: 999px; padding: 0.2rem 0.7rem; font-size: 0.85rem; font-weight: 600; }
  `,
})
export class Header implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly store = inject(TaskStore);
  protected readonly openCount = this.store.openCount;

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      if (!this.store.loaded() && !this.store.loading()) {
        this.store.load();
      }
    }
  }
}
