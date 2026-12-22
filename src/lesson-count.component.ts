import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { CourseStore } from './course-store';

/**
 * Счётчик уроков в шапке.
 *
 * TODO: компонент сам запускает загрузку. Правила — в задании к уроку.
 */
@Component({
  selector: 'app-lesson-count',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p data-testid="count">{{ label() }}</p>`,
})
export class LessonCountComponent {
  private readonly store = inject(CourseStore);

  protected readonly label = computed(() => `${this.store.lessons().length} lessons`);

  constructor() {
    this.store.load();
  }
}
