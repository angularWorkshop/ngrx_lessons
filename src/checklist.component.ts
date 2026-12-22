import { Component, inject } from '@angular/core';

import { CHECKLIST, type LessonFilter } from './checklist';

/**
 * Экран чек-листа. Работает с любой из трёх реализаций: он видит только интерфейс Checklist.
 *
 * Этот файл менять не нужно.
 */
@Component({
  selector: 'app-checklist',
  template: `
    <p data-testid="remaining">{{ checklist.remaining() }} left</p>
    <nav>
      @for (option of filters; track option) {
        <button type="button" [attr.data-filter]="option" [class.active]="checklist.filter() === option" (click)="checklist.setFilter(option)">
          {{ option }}
        </button>
      }
    </nav>
    <ul>
      @for (lesson of checklist.visible(); track lesson.id) {
        <li>
          <label>
            <input type="checkbox" [checked]="lesson.done" (change)="checklist.toggle(lesson.id)" />
            {{ lesson.title }}
          </label>
        </li>
      }
    </ul>
  `,
})
export class ChecklistComponent {
  protected readonly checklist = inject(CHECKLIST);
  protected readonly filters: LessonFilter[] = ['all', 'todo', 'done'];
}
