export interface Task {
  id: number;
  title: string;
  done: boolean;
}

export type TaskFilter = 'all' | 'active' | 'done';

/**
 * Задачи, с которыми открывается список. Этот файл менять не нужно.
 */
export const INITIAL_TASKS: readonly Task[] = [
  { id: 1, title: 'Record the intro video', done: true },
  { id: 2, title: 'Write lesson 3 theory', done: false },
  { id: 3, title: 'Review student questions', done: false },
  { id: 4, title: 'Publish the course page', done: true },
];
