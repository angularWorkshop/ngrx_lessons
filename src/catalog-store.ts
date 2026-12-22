import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withProps, withState } from '@ngrx/signals';

import { CoursesApi, type Course } from './api';
import { EnrollmentStore } from './enrollment-store';

export interface CourseCard extends Course {
  enrolled: boolean;
  enrolling: boolean;
}

export const CatalogStore = signalStore(
  { providedIn: 'root' },
  withState({ courses: [] as Course[], query: '' }),
  withProps(() => ({ _enrollment: inject(EnrollmentStore) })),
  withComputed(({ courses, query, _enrollment }) => ({
    cards: computed<CourseCard[]>(() => {
      const text = query().trim().toLowerCase();
      const enrolled = _enrollment.enrolledIds();
      const pending = _enrollment.pendingIds();
      return courses()
        .filter((course) => course.title.toLowerCase().includes(text))
        .map((course) => ({ ...course, enrolled: enrolled.includes(course.id), enrolling: pending.includes(course.id) }));
    }),
  })),
  withMethods((store, api = inject(CoursesApi)) => ({
    setQuery(query: string): void {
      patchState(store, { query });
    },
    async _load(): Promise<void> {
      patchState(store, { courses: await api.list() });
    },
  })),
  withHooks({
    onInit(store) {
      void store._load();
    },
  }),
);
