import { TasksApi } from '../../src/tasks-api';
import type { Task, TaskStatus } from '../../src/task';

/** One call of TasksApi.list: the check decides when and how it ends. */
export interface LoadCall {
  boardId: string;
  resolve(tasks: Task[]): Promise<void>;
  reject(error: Error): Promise<void>;
}

/** One call of TasksApi.move: the check decides when and how it ends. */
export interface MoveCall {
  taskId: number;
  status: TaskStatus;
  resolve(task: Task): Promise<void>;
  reject(error: Error): Promise<void>;
}

const MAX_CALLS = 20;

/**
 * Fake TasksApi: records every call and never answers on its own.
 * Answer with `await api.loadCall(0).resolve(webTasks())` or `await api.moveCall(0).reject(new Error('...'))`:
 * after the await the store has already handled the answer.
 */
export class FakeTasksApi implements Pick<TasksApi, 'list' | 'move'> {
  readonly loads: LoadCall[] = [];
  readonly moves: MoveCall[] = [];

  list(boardId: string): Promise<Task[]> {
    return this.record(this.loads, (settle) => ({ boardId, ...settle }));
  }

  move(taskId: number, status: TaskStatus): Promise<Task> {
    return this.record(this.moves, (settle) => ({ taskId, status, ...settle }));
  }

  loadCall(index: number): LoadCall {
    return pick(this.loads, index, 'TasksApi.list');
  }

  moveCall(index: number): MoveCall {
    return pick(this.moves, index, 'TasksApi.move');
  }

  private record<T, C>(
    calls: C[],
    build: (settle: { resolve(value: T): Promise<void>; reject(error: Error): Promise<void> }) => C,
  ): Promise<T> {
    if (calls.length >= MAX_CALLS) {
      throw new Error(`More than ${MAX_CALLS} calls to TasksApi: something calls the API in a loop`);
    }
    return new Promise<T>((resolve, reject) => {
      calls.push(
        build({
          resolve: async (value) => {
            resolve(value);
            await flush();
          },
          reject: async (error) => {
            reject(error);
            await flush();
          },
        }),
      );
    });
  }
}

function pick<C>(calls: C[], index: number, name: string): C {
  const call = calls[index];
  if (!call) throw new Error(`${name} was called ${calls.length} time(s), the check expected call #${index + 1}`);
  return call;
}

async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

/** Fresh copies of the boards' tasks, as the server would send them. */
export const webTasks = (): Task[] => [
  { id: 1, boardId: 'web', title: 'Fix login redirect', status: 'todo', assignee: 'ann' },
  { id: 2, boardId: 'web', title: 'Login page layout', status: 'doing', assignee: 'max' },
  { id: 3, boardId: 'web', title: 'Search API', status: 'todo', assignee: 'max' },
];

export const mobileTasks = (): Task[] => [
  { id: 11, boardId: 'mobile', title: 'Push notifications', status: 'todo', assignee: 'ann' },
  { id: 12, boardId: 'mobile', title: 'Offline mode', status: 'doing', assignee: 'max' },
];

export const statusOf = (tasks: Task[], id: number): TaskStatus | undefined => tasks.find((task) => task.id === id)?.status;
