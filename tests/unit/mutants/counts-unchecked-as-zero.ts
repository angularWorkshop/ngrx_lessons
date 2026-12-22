import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, catchError, pipe, switchMap, tap } from 'rxjs';

import { HomeworkApi } from '../../../src/homework-api';
import type { HomeworkState } from '../../../src/homework-store';

// Broken copy of HomeworkStore: averageScore counts unchecked work as 0 points.
export const CountsUncheckedAsZero = signalStore(
  withState<HomeworkState>({ groupId: null, submissions: [], loading: false, error: null }),
  withComputed(({ submissions }) => ({
    uncheckedCount: computed(() => submissions().filter((s) => s.score === null).length),
    averageScore: computed(() => {
      const list = submissions();
      if (list.length === 0) return null;
      return Math.round(list.reduce((sum, s) => sum + (s.score ?? 0), 0) / list.length);
    }),
  })),
  withMethods((store, api = inject(HomeworkApi)) => ({
    openGroup: rxMethod<number>(
      pipe(
        tap((groupId) => patchState(store, { groupId, submissions: [], loading: true, error: null })),
        switchMap((groupId) =>
          api.submissions(groupId).pipe(
            tap((submissions) => patchState(store, { submissions, loading: false })),
            catchError((error: unknown) => {
              patchState(store, { loading: false, error: error instanceof Error ? error.message : String(error) });
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
  })),
);
