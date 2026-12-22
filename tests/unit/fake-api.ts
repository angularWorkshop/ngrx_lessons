import { TasksApi } from '../../src/tasks-api';
import type { Task, TaskStatus } from '../../src/task';

/** One call to the fake API: the test decides when and how it ends. */
export interface Pending<T> {
  args: unknown[];
  resolve(value: T): Promise<void>;
  reject(error: Error): Promise<void>;
}

const MAX_CALLS = 20;

/** Fake TasksApi: records every call and never answers on its own. */
export class FakeTasksApi implements Pick<TasksApi, 'list' | 'move'> {
  readonly lists: Pending<Task[]>[] = [];
  readonly moves: Pending<Task>[] = [];

  list(boardId: string): Promise<Task[]> {
    return this.record(this.lists, [boardId]);
  }

  move(taskId: number, status: TaskStatus): Promise<Task> {
    return this.record(this.moves, [taskId, status]);
  }

  private record<T>(calls: Pending<T>[], args: unknown[]): Promise<T> {
    if (calls.length >= MAX_CALLS) {
      throw new Error(`More than ${MAX_CALLS} requests to TasksApi: something calls the API in a loop (an effect that reads the store?)`);
    }
    return new Promise<T>((resolve, reject) => {
      calls.push({
        args,
        resolve: async (value) => {
          resolve(value);
          await flush();
        },
        reject: async (error) => {
          reject(error);
          await flush();
        },
      });
    });
  }
}

export function nth<T>(calls: Pending<T>[], index: number): Pending<T> {
  const call = calls[index];
  if (!call) throw new Error(`The API got ${calls.length} call(s), the test expected call #${index + 1}`);
  return call;
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

export const WEB: Task[] = [
  { id: 1, boardId: 'web', title: 'Fix login redirect', status: 'todo', assignee: 'ann' },
  { id: 2, boardId: 'web', title: 'Login page layout', status: 'doing', assignee: 'max' },
  { id: 3, boardId: 'web', title: 'Search API', status: 'todo', assignee: 'max' },
  { id: 4, boardId: 'web', title: 'Release notes', status: 'done', assignee: 'ann' },
];

export const MOBILE: Task[] = [
  { id: 11, boardId: 'mobile', title: 'Push notifications', status: 'todo', assignee: 'ann' },
  { id: 12, boardId: 'mobile', title: 'Offline mode', status: 'doing', assignee: 'max' },
];

export const copy = (tasks: Task[]): Task[] => tasks.map((task) => ({ ...task }));
