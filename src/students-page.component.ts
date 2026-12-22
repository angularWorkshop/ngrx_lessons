import { Component, inject } from '@angular/core';

import { StudentsStore } from './students-store';

/**
 * Страница «Студенты».
 *
 * TODO: покажи подсказку про короткий запрос, загрузку, ошибку и переключатель страниц
 * с кнопками «Prev» и «Next». Тексты и data-testid — в задании.
 */
@Component({
  selector: 'app-students-page',
  template: `
    <input
      aria-label="Search students"
      [value]="store.query()"
      (input)="store.setQuery($any($event.target).value)"
    />
    <ul>
      @for (student of store.students(); track student.id) {
        <li>{{ student.name }} ({{ student.group }})</li>
      }
    </ul>
  `,
})
export class StudentsPageComponent {
  protected readonly store = inject(StudentsStore);
}
