import { inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { addEntity, removeEntities, removeEntity, setAllEntities, updateEntity, withEntities } from '@ngrx/signals/entities';

import { TasksApi, type Task } from './tasks-api';

export type TaskFilter = 'all' | 'open' | 'done';

export const TasksStore = signalStore(
  { providedIn: 'root' },
  withEntities<Task>(),
  withState<{ filter: TaskFilter }>({ filter: 'all' }),
  withComputed(({ entities, filter }) => ({
    visibleTasks: () => {
      const current = filter();
      if (current === 'all') return entities();
      return entities().filter((task) => task.done === (current === 'done'));
    },
    openCount: () => entities().filter((task) => !task.done).length,
  })),
  withMethods((store, api = inject(TasksApi)) => ({
    async load(): Promise<void> {
      const tasks = await api.list();
      patchState(store, setAllEntities(tasks));
    },
    add(title: string): void {
      const text = title.trim();
      if (!text) return;
      const id = Math.max(0, ...store.entities().map((task) => task.id)) + 1;
      const task: Task = { id, title: text, done: false };
      patchState(store, addEntity(task));
    },
    toggle(id: number): void {
      patchState(store, updateEntity({ id, changes: (task: Task) => ({ done: !task.done }) }));
    },
    rename(id: number, title: string): void {
      const text = title.trim();
      if (!text) return;
      patchState(store, updateEntity({ id, changes: { title: text } }));
    },
    remove(id: number): void {
      patchState(store, removeEntity(id));
    },
    clearDone(): void {
      patchState(store, removeEntities((task: Task) => task.done));
    },
    setFilter(filter: TaskFilter): void {
      patchState(store, { filter });
    },
  })),
);
