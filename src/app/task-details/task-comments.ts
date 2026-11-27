import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { interval, startWith, switchMap } from 'rxjs';
import { Comment } from '../core/models';
import { TaskApi } from '../core/task-api';

@Component({
  selector: 'app-task-comments',
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card comments" aria-live="polite">
      <h2>Comments</h2>
      @for (comment of comments(); track comment.id) {
        <article class="comment" data-testid="comment">
          <strong>{{ comment.author }}</strong>
          <time class="muted">{{ comment.createdAt | date: 'medium' }}</time>
          <p>{{ comment.text }}</p>
        </article>
      } @empty {
        <p class="muted">No comments yet.</p>
      }
      <p class="muted small">Refreshes every 5 seconds.</p>
    </section>
  `,
  styles: `
    .comments { margin-top: 1rem; }
    .comment { border-top: 1px solid var(--border); padding-top: 0.5rem; margin-top: 0.5rem; }
    .comment time { margin-left: 0.5rem; font-size: 0.8rem; }
    .comment p { margin: 0.25rem 0 0; }
    .small { font-size: 0.8rem; }
  `,
})
export class TaskComments implements OnInit {
  readonly taskId = input.required<number>();
  private readonly api = inject(TaskApi);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly comments = signal<Comment[]>([]);

  ngOnInit() {
    const id = this.taskId();
    interval(5000)
      .pipe(
        startWith(0),
        switchMap(() => this.api.getComments(id)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((comments) => this.comments.set(comments));
  }
}
