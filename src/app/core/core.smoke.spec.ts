import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TaskApi } from './task-api';
import { TaskStore } from './task-store';
import { calculateStats } from './task-stats';
import { sortTasks } from './task-sort';
import { Task } from './models';

const task = (id: number, over: Partial<Task> = {}): Task => ({
  id,
  title: `Task ${id}`,
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '2030-01-01',
  estimateHours: 2,
  assigneeId: 1,
  ...over,
});

describe('core (smoke)', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('TaskApi.getTasks calls GET /mock-api/tasks', () => {
    let result: Task[] = [];
    TestBed.inject(TaskApi).getTasks().subscribe((t) => (result = t));
    http.expectOne({ method: 'GET', url: '/mock-api/tasks' }).flush([task(1)]);
    expect(result.length).toBe(1);
  });

  it('TaskStore.load fills tasks and stops loading', () => {
    const store = TestBed.inject(TaskStore);
    store.load();
    expect(store.loading()).toBe(true);
    http.expectOne('/mock-api/tasks').flush([task(1), task(2)]);
    expect(store.tasks().length).toBe(2);
    expect(store.loading()).toBe(false);
  });

  it('TaskStore.remove deletes the task', () => {
    const store = TestBed.inject(TaskStore);
    store.load();
    http.expectOne('/mock-api/tasks').flush([task(1), task(2)]);
    store.remove(2);
    http.expectOne({ method: 'DELETE', url: '/mock-api/tasks/2' }).flush(null);
    expect(store.tasks().map((t) => t.id)).toEqual([1]);
  });

  it('TaskStore.toggle updates task status immutably', () => {
    const store = TestBed.inject(TaskStore);
    const initialTask = task(1, { status: 'todo' });
    store.load();
    http.expectOne('/mock-api/tasks').flush([initialTask]);

    store.toggle(initialTask);
    http.expectOne({ method: 'PUT', url: '/mock-api/tasks/1' }).flush({ ...initialTask, status: 'done' });
    expect(store.tasks()[0].status).toBe('done');
    expect(store.tasks()[0]).not.toBe(initialTask);
  });

  it('sortTasks places open tasks before done tasks and sorts by date and id', () => {
    const t1 = task(1, { status: 'done', dueDate: '2026-05-01' });
    const t2 = task(2, { status: 'todo', dueDate: '2026-05-10' });
    const t3 = task(3, { status: 'todo', dueDate: '2026-05-02' });
    const sorted = sortTasks([t1, t2, t3]);
    expect(sorted.map((t) => t.id)).toEqual([3, 2, 1]);
  });

  it('calculateStats handles a list of tasks', () => {
    expect(calculateStats([task(1), task(2)], '2026-01-01').total).toBe(2);
  });
});
