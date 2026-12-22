import { Component, inject } from '@angular/core';

import { LessonsStore } from './lessons-store';

/**
 * Редактор уроков: название меняется в поле, сохранение — при выходе из поля.
 *
 * TODO: покажи «Saving…» у урока, который сохраняется, и ошибку сохранения над списком.
 * Тексты и data-testid — в задании.
 */
@Component({
  selector: 'app-lessons-editor',
  template: `
    <ul>
      @for (lesson of store.lessons(); track lesson.id) {
        <li [attr.data-testid]="'lesson-' + lesson.id">
          <input
            [attr.aria-label]="'Title of lesson ' + lesson.id"
            [value]="lesson.title"
            (change)="store.rename(lesson.id, $any($event.target).value)"
          />
          <span data-testid="title">{{ lesson.title }}</span>
        </li>
      }
    </ul>
  `,
})
export class LessonsEditorComponent {
  protected readonly store = inject(LessonsStore);
}
