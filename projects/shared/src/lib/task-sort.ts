import { Task } from './models';

/** Open tasks first, then by due date. */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const aDone = a.status === 'done' ? 1 : 0;
    const bDone = b.status === 'done' ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    const dueComp = a.dueDate.localeCompare(b.dueDate);
    if (dueComp !== 0) return dueComp;
    return a.id - b.id;
  });
}

