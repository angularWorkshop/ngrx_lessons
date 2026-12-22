import { Injectable } from '@angular/core';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

/**
 * Задачи команды курса. Сервера в StackBlitz нет: список отдаётся с задержкой как у сети.
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class TasksApi {
  list(): Promise<Task[]> {
    return new Promise((resolve) =>
      setTimeout(
        () =>
          resolve([
            { id: 1, title: 'Record lesson 4', done: false },
            { id: 2, title: 'Review quiz answers', done: true },
            { id: 3, title: 'Write the homework', done: false },
          ]),
        300,
      ),
    );
  }
}
