import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';

import { LESSON_ID, LessonApi, type Lesson } from './lesson-api';

export interface LessonViewersState {
  lesson: Lesson | null;
  viewers: number;
  loading: boolean;
  error: string | null;
}

export const VIEWERS_POLL_MS = 10_000;

/**
 * Стор страницы урока: сам урок и сколько студентов сейчас на нём.
 *
 * TODO: стор ничего не делает сам: зайти на урок, загрузить его и раз в 10 секунд спрашивать число зрителей
 * сейчас заставляет страница, а уйти с урока и остановить опрос не делает никто.
 * Перенеси это в стор, чтобы он начинал работу при создании и убирал за собой при уничтожении.
 * Правила — в задании к уроку.
 */
export const LessonViewersStore = signalStore(
  withState<LessonViewersState>({ lesson: null, viewers: 0, loading: false, error: null }),
  withMethods((store, api = inject(LessonApi), lessonId = inject(LESSON_ID)) => ({
    join(): void {
      api.join(lessonId);
    },
    async load(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const lesson = await api.getLesson(lessonId);
        patchState(store, { lesson, loading: false });
      } catch (error) {
        patchState(store, { loading: false, error: error instanceof Error ? error.message : String(error) });
      }
    },
    refreshViewers(): void {
      api.countViewers(lessonId).subscribe((viewers) => patchState(store, { viewers }));
    },
  })),
);
