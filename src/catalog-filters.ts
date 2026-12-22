import { Injectable, computed, signal } from '@angular/core';

import { COURSES, type CourseLevel } from './courses';

export type LevelFilter = CourseLevel | 'all';

export interface CatalogFilterValues {
  q: string;
  level: LevelFilter;
  free: boolean;
}

/**
 * Фильтры каталога.
 *
 * TODO: фильтры живут в сигнале: ссылкой на подборку не поделиться, после перезагрузки
 * страницы они пропадают. Сделай источником правды query-параметры адреса (q, level, free):
 * читай фильтры из URL и меняй их через навигацию. Правила — в задании.
 */
@Injectable()
export class CatalogFilters {
  private readonly _filters = signal<CatalogFilterValues>({ q: '', level: 'all', free: false });

  readonly filters = this._filters.asReadonly();

  readonly visibleCourses = computed(() => {
    const { q, level, free } = this.filters();
    const text = q.toLowerCase();
    return COURSES.filter(
      (course) =>
        (level === 'all' || course.level === level) &&
        (!free || course.free) &&
        course.title.toLowerCase().includes(text),
    );
  });

  setSearch(q: string): Promise<boolean> {
    this._filters.update((filters) => ({ ...filters, q: q.trim() }));
    return Promise.resolve(true);
  }

  setLevel(level: LevelFilter): Promise<boolean> {
    this._filters.update((filters) => ({ ...filters, level }));
    return Promise.resolve(true);
  }

  setFree(free: boolean): Promise<boolean> {
    this._filters.update((filters) => ({ ...filters, free }));
    return Promise.resolve(true);
  }

  reset(): Promise<boolean> {
    this._filters.set({ q: '', level: 'all', free: false });
    return Promise.resolve(true);
  }
}
