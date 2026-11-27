import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { Task } from './core/models';

const tasks: Task[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  title: `Task ${i + 1}`,
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '2030-01-01',
  estimateHours: 2,
  assigneeId: 1,
}));

describe('App (smoke)', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function open(url: string) {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return fixture;
  }

  it('shows the header and the task list', async () => {
    const fixture = await open('/tasks');
    http.match('/mock-api/tasks').forEach((r) => r.flush(tasks));
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="open-count"]')).toBeTruthy();
    expect(el.querySelectorAll('[data-testid="task-row"]').length).toBe(5);
    expect(el.querySelector('[data-testid="page-info"]')?.textContent).toContain('Page');
  });

  it('opens the new task form', async () => {
    const fixture = await open('/tasks/new');
    http.match(() => true).forEach((r) => r.flush(r.request.url.endsWith('/users') ? [{ id: 1, name: 'A' }] : tasks));
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[data-testid="save"]')).toBeTruthy();
  });
});
