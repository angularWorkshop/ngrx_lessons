import { inject } from '@angular/core';
import { patchState, signalStore, withHooks, withMethods, withProps, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, catchError, interval, pipe, switchMap, tap } from 'rxjs';

import { LESSON_ID, LessonApi, type Lesson } from './lesson-api';

export interface LessonViewersState {
  lesson: Lesson | null;
  viewers: number;
  loading: boolean;
  error: string | null;
}

export const VIEWERS_POLL_MS = 10_000;

export const LessonViewersStore = signalStore(
  withState<LessonViewersState>({ lesson: null, viewers: 0, loading: false, error: null }),
  withProps(() => ({
    _api: inject(LessonApi),
    _lessonId: inject(LESSON_ID),
  })),
  withMethods((store) => ({
    async load(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const lesson = await store._api.getLesson(store._lessonId);
        patchState(store, { lesson, loading: false });
      } catch (error) {
        patchState(store, { loading: false, error: error instanceof Error ? error.message : String(error) });
      }
    },
    _pollViewers: rxMethod<number>(
      pipe(
        switchMap(() => store._api.countViewers(store._lessonId).pipe(catchError(() => EMPTY))),
        tap((viewers) => patchState(store, { viewers })),
      ),
    ),
  })),
  withHooks({
    onInit(store) {
      store._api.join(store._lessonId);
      void store.load();
      store._pollViewers(interval(VIEWERS_POLL_MS));
    },
    onDestroy(store) {
      store._api.leave(store._lessonId);
    },
  }),
);
