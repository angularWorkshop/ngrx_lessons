import { Component, inject } from '@angular/core';

import { MyCoursesStore } from './my-courses-store';

/**
 * Дашборд «Мои курсы».
 *
 * TODO: покажи состояния загрузки, обновления, ошибки с кнопкой «Retry» и пустого списка;
 * «Refresh» не должна срабатывать, пока идёт запрос. Тексты и data-testid — в задании.
 */
@Component({
  selector: 'app-my-courses-page',
  template: `
    <h1>My courses</h1>
    <button type="button" data-testid="refresh" (click)="store.reload()">Refresh</button>
    <ul>
      @for (course of store.courses(); track course.id) {
        <li>{{ course.title }} — {{ course.progress }}%</li>
      }
    </ul>
    <p data-testid="completed">Completed: {{ store.completedCount() }}</p>
  `,
})
export class MyCoursesPageComponent {
  protected readonly store = inject(MyCoursesStore);
}
