import { Injectable, computed, inject, resource } from '@angular/core';

import { CoursesApi } from './courses-api';

@Injectable({ providedIn: 'root' })
export class MyCoursesStore {
  private readonly api = inject(CoursesApi);

  private readonly coursesResource = resource({
    loader: ({ abortSignal }) => this.api.myCourses(abortSignal),
  });

  readonly courses = computed(() => (this.coursesResource.hasValue() ? this.coursesResource.value() : []));
  readonly completedCount = computed(() => this.courses().filter((course) => course.progress === 100).length);

  readonly loading = computed(() => this.coursesResource.isLoading() && !this.coursesResource.hasValue());
  readonly refreshing = computed(() => this.coursesResource.isLoading() && this.coursesResource.hasValue());
  readonly error = computed(() =>
    this.coursesResource.status() === 'error' ? (this.coursesResource.error()?.message ?? 'Unknown error') : null,
  );

  reload(): void {
    this.coursesResource.reload();
  }
}
