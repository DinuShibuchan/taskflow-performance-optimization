import { Task, TaskFilter } from './models';

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  const search = filter.search.trim().toLowerCase();
  return tasks.filter(
    (t) =>
      (!search || t.title.toLowerCase().includes(search)) &&
      (filter.status === 'all' || t.status === filter.status) &&
      (filter.priority === 'all' || t.priority === filter.priority),
  );
}
