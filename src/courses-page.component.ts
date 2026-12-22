import { Component, inject } from '@angular/core';

import { CoursesStore } from './courses-store';

/**
 * Страница списка курсов.
 *
 * TODO: покажи статус запроса из стора: <p data-testid="loading">Loading courses…</p> во время загрузки,
 * <p data-testid="error">Failed to load courses: {{ текст }}</p> с кнопкой Retry при ошибке,
 * <p data-testid="empty">No courses yet</p>, если сервер ответил пустым списком.
 */
@Component({
  selector: 'app-courses-page',
  template: `
    <ul>
      @for (course of store.courses(); track course.id) {
        <li>{{ course.title }} ({{ course.lessons }} lessons)</li>
      }
    </ul>
  `,
})
export class CoursesPageComponent {
  protected readonly store = inject(CoursesStore);

  constructor() {
    this.store.load();
  }
}
