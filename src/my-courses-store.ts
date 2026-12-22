import { Injectable, computed, inject } from '@angular/core';

import { CoursesApi, type CourseCard } from './courses-api';

/**
 * Стор дашборда «Мои курсы».
 *
 * TODO: сейчас стор ничего не загружает. Загрузи курсы через resource() и разложи его состояние
 * по сигналам ниже так, чтобы кнопки «Refresh» и «Retry» вели себя как в задании: список не мигает
 * при обновлении, ошибка не висит во время повтора, и ни один сигнал не бросает исключение.
 */
@Injectable({ providedIn: 'root' })
export class MyCoursesStore {
  private readonly api = inject(CoursesApi);

  readonly courses = computed<CourseCard[]>(() => []);
  readonly completedCount = computed(() => 0);

  readonly loading = computed(() => false);
  readonly refreshing = computed(() => false);
  readonly error = computed<string | null>(() => null);

  reload(): void {}
}
