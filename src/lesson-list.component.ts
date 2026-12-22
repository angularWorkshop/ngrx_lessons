import { Component, inject } from '@angular/core';

import { LessonsStore } from './lessons-store';

/**
 * Список уроков с поиском и кнопкой Done/Undo.
 *
 * TODO: после каждого клика по Done строки списка создаются заново. Разберись почему.
 */
@Component({
  selector: 'app-lesson-list',
  template: `
    <input aria-label="Search lessons" [value]="store.query()" (input)="store.setQuery($any($event.target).value)" />
    <ul>
      @for (lesson of store.visible(); track lesson) {
        <li [attr.data-id]="lesson.id" [class.done]="lesson.done">
          <span>{{ lesson.title }}</span>
          <button type="button" (click)="store.toggle(lesson.id)">{{ lesson.done ? 'Undo' : 'Done' }}</button>
        </li>
      }
    </ul>
  `,
})
export class LessonListComponent {
  protected readonly store = inject(LessonsStore);
}
