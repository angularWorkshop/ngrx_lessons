import { inject } from '@angular/core';
import { signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { withEntities } from '@ngrx/signals/entities';

import { TasksApi, type Task } from './tasks-api';

export type TaskFilter = 'all' | 'open' | 'done';

/**
 * Стор задач команды курса. Задачи хранятся как сущности: ids + entityMap, список — entities.
 *
 * TODO: вычисляемые значения и методы пока заглушки. Напиши их через функции из @ngrx/signals/entities
 * и patchState. Правила — в задании к уроку.
 */
export const TasksStore = signalStore(
  { providedIn: 'root' },
  withEntities<Task>(),
  withState<{ filter: TaskFilter }>({ filter: 'all' }),
  withComputed(() => ({
    visibleTasks: (): Task[] => [],
    openCount: () => 0,
  })),
  withMethods((store, api = inject(TasksApi)) => ({
    async load(): Promise<void> {},
    add(title: string): void {},
    toggle(id: number): void {},
    rename(id: number, title: string): void {},
    remove(id: number): void {},
    clearDone(): void {},
    setFilter(filter: TaskFilter): void {},
  })),
);
