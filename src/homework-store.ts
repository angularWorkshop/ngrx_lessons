import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, catchError, pipe, switchMap, tap } from 'rxjs';

import { HomeworkApi, type Submission } from './homework-api';

export interface HomeworkState {
  groupId: number | null;
  submissions: Submission[];
  loading: boolean;
  error: string | null;
}

/**
 * Стор сданных домашних заданий выбранной группы. Он уже работает правильно:
 * в этом уроке его не меняют, а покрывают проверками. Правила поведения — в задании к уроку.
 */
export const HomeworkStore = signalStore(
  withState<HomeworkState>({ groupId: null, submissions: [], loading: false, error: null }),
  withComputed(({ submissions }) => ({
    uncheckedCount: computed(() => submissions().filter((s) => s.score === null).length),
    averageScore: computed(() => {
      const scores = submissions().flatMap((s) => (s.score === null ? [] : [s.score]));
      if (scores.length === 0) return null;
      return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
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
