import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Comment, Task, TaskDraft, User } from './models';

@Injectable({ providedIn: 'root' })
export class TaskApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/mock-api';

  getTasks() {
    return this.http.get<Task[]>(`${this.baseUrl}/tasks`);
  }

  searchTasks(term: string) {
    return this.http.get<Task[]>(`${this.baseUrl}/tasks`, { params: { q: term } });
  }

  getTask(id: number) {
    return this.http.get<Task>(`${this.baseUrl}/tasks/${id}`);
  }

  createTask(draft: TaskDraft) {
    return this.http.post<Task>(`${this.baseUrl}/tasks`, draft);
  }

  updateTask(task: Task) {
    return this.http.put<Task>(`${this.baseUrl}/tasks/${task.id}`, task);
  }

  deleteTask(id: number) {
    return this.http.delete<void>(`${this.baseUrl}/tasks/${id}`);
  }

  getComments(taskId: number) {
    return this.http.get<Comment[]>(`${this.baseUrl}/tasks/${taskId}/comments`);
  }

  getUsers() {
    return this.http.get<User[]>(`${this.baseUrl}/users`);
  }
}
