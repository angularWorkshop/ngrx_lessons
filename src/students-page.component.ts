import { Component, inject } from '@angular/core';

import { StudentsStore } from './students-store';

/**
 * Список студентов группы с карточкой выбранного.
 *
 * TODO: клик по строке выбирает студента, у выбранной строки класс selected. Справа карточка
 * <aside data-testid="details"> с именем в <h2> и строкой «email · прогресс%» в <p>;
 * если никто не выбран — <p data-testid="empty">No student selected</p>.
 */
@Component({
  selector: 'app-students-page',
  template: `
    <ul>
      @for (student of store.entities(); track student.id) {
        <li data-testid="student">{{ student.name }}</li>
      }
    </ul>
  `,
})
export class StudentsPageComponent {
  protected readonly store = inject(StudentsStore);
}
