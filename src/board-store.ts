import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';

import { TasksApi } from './tasks-api';
import { errorText, type Task, type TaskStatus } from './task';

interface BoardState {
  boardId: string | null;
  tasks: Task[];
  loading: boolean;
  saving: number[];
  error: string | null;
}

const initialState: BoardState = { boardId: null, tasks: [], loading: false, saving: [], error: null };

/**
 * Стор доски задач.
 *
 * TODO: сейчас каждый open() идёт на сервер, ответ доски, с которой уже ушли, попадает на экран,
 * а карточка переезжает в другую колонку только после ответа сервера. Сделай кэш по доскам
 * и оптимистичный перенос с откатом. Правила — в задании к уроку.
 */
export const BoardStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store, api = inject(TasksApi)) => ({
    async open(boardId: string): Promise<void> {
      patchState(store, { boardId, loading: true, error: null });
      try {
        patchState(store, { tasks: await api.list(boardId) });
      } catch (error) {
        patchState(store, { error: `Could not load board: ${errorText(error)}` });
      } finally {
        patchState(store, { loading: false });
      }
    },

    async refresh(): Promise<void> {
      const boardId = store.boardId();
      if (boardId !== null) await this.open(boardId);
    },

    async move(taskId: number, status: TaskStatus): Promise<void> {
      try {
        const saved = await api.move(taskId, status);
        patchState(store, ({ tasks }) => ({ tasks: tasks.map((task) => (task.id === taskId ? saved : task)) }));
      } catch (error) {
        patchState(store, { error: errorText(error) });
      }
    },
  })),
);
