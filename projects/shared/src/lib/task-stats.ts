import { Task, TaskStats } from './models';

export function calculateStats(tasks: Task[], today: string): TaskStats {
  const total = tasks.length;
  const open = tasks.filter((t) => t.status !== 'done');
  const done = total - open.length;
  return {
    total,
    done,
    open: open.length,
    overdue: open.filter((t) => t.dueDate < today).length,
    completionRate: total === 0 ? 0 : Math.round((done / total) * 100),
    remainingHours: open.reduce((sum, t) => sum + t.estimateHours, 0),
  };
}
