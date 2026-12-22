import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { TasksApi } from './tasks-api';
import { errorText, type Task, type TaskStatus } from './task';

interface BoardState {
  boardId: string | null;
  tasksByBoard: Record<string, Task[]>;
  pending: string[];
  saving: number[];
  error: string | null;
}

const initialState: BoardState = { boardId: null, tasksByBoard: {}, pending: [], saving: [], error: null };

function patchTask(
  tasksByBoard: Record<string, Task[]>,
  boardId: string,
  taskId: number,
  change: Partial<Task>,
): Record<string, Task[]> {
  const tasks = tasksByBoard[boardId] ?? [];
  return { ...tasksByBoard, [boardId]: tasks.map((task) => (task.id === taskId ? { ...task, ...change } : task)) };
}

/**
 * Стор доски задач из прошлого урока: кэш по доскам, оптимистичный перенос с откатом.
 * Он работает правильно. Этот файл менять не нужно: проверки пишутся в tests/student/board-store.cases.ts.
 */
export const BoardStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ boardId, tasksByBoard, pending }) => ({
    tasks: computed(() => {
      const id = boardId();
      return id === null ? [] : (tasksByBoard()[id] ?? []);
    }),
    loading: computed(() => {
      const id = boardId();
      return id !== null && pending().includes(id);
    }),
  })),
  withMethods((store, api = inject(TasksApi)) => {
    async function load(boardId: string): Promise<void> {
      patchState(store, ({ pending }) => ({ pending: [...pending, boardId] }));
      try {
        const tasks = await api.list(boardId);
        patchState(store, ({ tasksByBoard }) => ({ tasksByBoard: { ...tasksByBoard, [boardId]: tasks } }));
      } catch (error) {
        if (store.boardId() === boardId) patchState(store, { error: `Could not load board: ${errorText(error)}` });
      } finally {
        patchState(store, ({ pending }) => ({ pending: pending.filter((id) => id !== boardId) }));
      }
    }

    return {
      async open(boardId: string): Promise<void> {
        patchState(store, { boardId, error: null });
        if (store.tasksByBoard()[boardId] || store.pending().includes(boardId)) return;
        await load(boardId);
      },

      async refresh(): Promise<void> {
        const boardId = store.boardId();
        if (boardId === null || store.pending().includes(boardId)) return;
        patchState(store, { error: null });
        await load(boardId);
      },

      async move(taskId: number, status: TaskStatus): Promise<void> {
        const boardId = store.boardId();
        const task = store.tasks().find((item) => item.id === taskId);
        if (boardId === null || !task || task.status === status || store.saving().includes(taskId)) return;

        patchState(store, ({ tasksByBoard, saving }) => ({
          tasksByBoard: patchTask(tasksByBoard, boardId, taskId, { status }),
          saving: [...saving, taskId],
          error: null,
        }));
        try {
          const saved = await api.move(taskId, status);
          patchState(store, ({ tasksByBoard }) => ({ tasksByBoard: patchTask(tasksByBoard, boardId, taskId, saved) }));
        } catch (error) {
          patchState(store, ({ tasksByBoard }) => ({ tasksByBoard: patchTask(tasksByBoard, boardId, taskId, { status: task.status }) }));
          if (store.boardId() === boardId) patchState(store, { error: `Could not move "${task.title}": ${errorText(error)}` });
        } finally {
          patchState(store, ({ saving }) => ({ saving: saving.filter((id) => id !== taskId) }));
        }
      },
    };
  }),
);
