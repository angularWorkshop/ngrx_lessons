import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { EnrollmentApi } from './api';

interface EnrollmentState {
  enrolledIds: number[];
  pendingIds: number[];
  error: string | null;
}

/**
 * Фича «Мои курсы»: на какие курсы студент записан.
 *
 * TODO: компоненты и стор каталога лезут в эту фичу как в свою, и на экране это видно:
 * запись не доходит до сервера, отметки и счётчик расходятся, список запрашивается дважды.
 * Найди и исправь в четырёх файлах. Правила — в задании к уроку.
 */
export const EnrollmentStore = signalStore(
  { providedIn: 'root', protectedState: false },
  withState<EnrollmentState>({ enrolledIds: [], pendingIds: [], error: null }),
  withComputed(({ enrolledIds }) => ({
    count: computed(() => enrolledIds().length),
  })),
  withMethods((store, api = inject(EnrollmentApi)) => ({
    async load(): Promise<void> {
      try {
        patchState(store, { enrolledIds: await api.loadEnrolled() });
      } catch (error) {
        patchState(store, { error: error instanceof Error ? error.message : String(error) });
      }
    },
    async enroll(courseId: number): Promise<void> {
      if (store.enrolledIds().includes(courseId) || store.pendingIds().includes(courseId)) return;
      patchState(store, ({ pendingIds }) => ({ pendingIds: [...pendingIds, courseId], error: null }));
      try {
        await api.enroll(courseId);
        patchState(store, ({ enrolledIds }) => ({ enrolledIds: [...enrolledIds, courseId] }));
      } catch (error) {
        patchState(store, { error: error instanceof Error ? error.message : String(error) });
      } finally {
        patchState(store, ({ pendingIds }) => ({ pendingIds: pendingIds.filter((id) => id !== courseId) }));
      }
    },
  })),
);
