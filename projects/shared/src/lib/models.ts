export type Status = 'todo' | 'in-progress' | 'done';
export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  /** YYYY-MM-DD */
  dueDate: string;
  estimateHours: number;
  assigneeId: number;
}

export type TaskDraft = Omit<Task, 'id'>;

export interface Comment {
  id: number;
  taskId: number;
  author: string;
  text: string;
  createdAt: string;
}

export interface User {
  id: number;
  name: string;
}

export interface TaskFilter {
  search: string;
  status: Status | 'all';
  priority: Priority | 'all';
}

export interface TaskStats {
  total: number;
  done: number;
  open: number;
  overdue: number;
  completionRate: number;
  remainingHours: number;
}

export const EMPTY_FILTER: TaskFilter = { search: '', status: 'all', priority: 'all' };
