import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, type Params } from '@angular/router';

import { COURSES, type CourseLevel } from './courses';

export type LevelFilter = CourseLevel | 'all';

export interface CatalogFilterValues {
  q: string;
  level: LevelFilter;
  free: boolean;
}

@Injectable()
export class CatalogFilters {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly params = toSignal(this.route.queryParamMap, { requireSync: true });

  readonly filters = computed<CatalogFilterValues>(() => {
    const params = this.params();
    const level = params.get('level');
    return {
      q: (params.get('q') ?? '').trim(),
      level: level === 'beginner' || level === 'advanced' ? level : 'all',
      free: params.get('free') === 'true',
    };
  });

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
    return this.navigate({ q: q.trim() || null });
  }

  setLevel(level: LevelFilter): Promise<boolean> {
    return this.navigate({ level: level === 'all' ? null : level });
  }

  setFree(free: boolean): Promise<boolean> {
    return this.navigate({ free: free ? 'true' : null });
  }

  reset(): Promise<boolean> {
    return this.navigate({ q: null, level: null, free: null });
  }

  private navigate(queryParams: Params): Promise<boolean> {
    return this.router.navigate([], { relativeTo: this.route, queryParams, queryParamsHandling: 'merge' });
  }
}
