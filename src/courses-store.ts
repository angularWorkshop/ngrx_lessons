import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';

import { CoursesApi, type Course } from './api';
import { setError, setFulfilled, setPending, withRequestStatus } from './request-status.feature';

/**
 * Стор списка курсов в админке.
 *
 * TODO: load — обычный метод: каждый клик по Retry во время загрузки шлёт ещё один запрос,
 * и ответы приходят пачкой. Сделай load через rxMethod так, чтобы вызов во время идущего запроса
 * пропускался, а ошибка не ломала следующие вызовы. Правила — в задании к уроку.
 */
export const CoursesStore = signalStore(
  { providedIn: 'root' },
  withState<{ courses: Course[] }>({ courses: [] }),
  withRequestStatus(),
  withMethods((store, api = inject(CoursesApi)) => ({
    load(): void {
      patchState(store, setPending());
      api.list().subscribe({
        next: (courses) => patchState(store, { courses }, setFulfilled()),
        error: (error: unknown) => patchState(store, setError(error)),
      });
    },
  })),
);
