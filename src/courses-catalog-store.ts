import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { COURSES, type Course } from './catalog-data';
import { withPagination } from './pagination.feature';

export const CATALOG_PAGE_SIZE = 3;

/**
 * Каталог курсов с поиском.
 *
 * TODO: фича подключена, но стор ей ничего не даёт и показывает все найденные курсы сразу.
 * Нужны total для фичи, курсы текущей страницы и возврат на первую страницу при новом поиске.
 */
export const CoursesCatalogStore = signalStore(
  { providedIn: 'root' },
  withState({ courses: COURSES as Course[], query: '' }),
  withComputed(({ courses, query }) => ({
    matching: computed(() => {
      const q = query().trim().toLowerCase();
      return q ? courses().filter((c) => c.title.toLowerCase().includes(q)) : courses();
    }),
  })),
  withPagination(CATALOG_PAGE_SIZE),
  withComputed(({ matching }) => ({
    visibleCourses: computed(() => matching()),
  })),
  withMethods((store) => ({
    setQuery(query: string): void {
      patchState(store, { query });
    },
  })),
);
