import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';

import { EnrollmentApi } from './api';

interface EnrollmentState {
  enrolledIds: number[];
  pendingIds: number[];
  error: string | null;
}

export const EnrollmentStore = signalStore(
  { providedIn: 'root' },
  withState<EnrollmentState>({ enrolledIds: [], pendingIds: [], error: null }),
  withComputed(({ enrolledIds }) => ({
    count: computed(() => enrolledIds().length),
  })),
  withMethods((store, api = inject(EnrollmentApi)) => ({
    async _load(): Promise<void> {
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
  withHooks({
    onInit(store) {
      void store._load();
    },
  }),
);
