import { Injectable } from '@angular/core';

import type { Task, TaskStatus } from './task';

const TASKS: Task[] = [
  { id: 1, boardId: 'web', title: 'Fix login redirect', status: 'todo', assignee: 'ann' },
  { id: 2, boardId: 'web', title: 'Login page layout', status: 'doing', assignee: 'max' },
  { id: 3, boardId: 'web', title: 'Search API', status: 'todo', assignee: 'max' },
  { id: 4, boardId: 'web', title: 'Release notes', status: 'done', assignee: 'ann' },
  { id: 11, boardId: 'mobile', title: 'Push notifications', status: 'todo', assignee: 'ann' },
  { id: 12, boardId: 'mobile', title: 'Offline mode', status: 'doing', assignee: 'max' },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * API доски задач. Сервера в StackBlitz нет, поэтому ответ собирается здесь же, с задержкой как у сети.
 * В тестах вместо него ненастоящий API, которому тест сам говорит, когда и чем ответить.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class TasksApi {
  async list(boardId: string): Promise<Task[]> {
    await wait(boardId === 'web' ? 700 : 300);
    return TASKS.filter((task) => task.boardId === boardId).map((task) => ({ ...task }));
  }

  async move(taskId: number, status: TaskStatus): Promise<Task> {
    await wait(400);
    const task = TASKS.find((item) => item.id === taskId);
    if (!task) throw new Error(`Task ${taskId} not found`);
    task.status = status;
    return { ...task };
  }
}
