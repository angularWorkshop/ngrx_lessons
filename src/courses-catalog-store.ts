import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { COURSES, type Course } from './catalog-data';
import { resetPage, withPagination } from './pagination.feature';

export const CATALOG_PAGE_SIZE = 3;

export const CoursesCatalogStore = signalStore(
  { providedIn: 'root' },
  withState({ courses: COURSES as Course[], query: '' }),
  withComputed(({ courses, query }) => {
    const matching = computed(() => {
      const q = query().trim().toLowerCase();
      return q ? courses().filter((c) => c.title.toLowerCase().includes(q)) : courses();
    });
    return { matching, total: computed(() => matching().length) };
  }),
  withPagination(CATALOG_PAGE_SIZE),
  withComputed(({ matching, pageStart, pageSize }) => ({
    visibleCourses: computed(() => matching().slice(pageStart(), pageStart() + pageSize())),
  })),
  withMethods((store) => ({
    setQuery(query: string): void {
      patchState(store, { query }, resetPage());
    },
  })),
);
