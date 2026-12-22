import { Component, signal } from '@angular/core';

import { LESSONS } from './lessons';

/**
 * Список уроков слева.
 *
 * TODO: открытый урок и пройденные уроки здесь свои, отдельные от LessonViewComponent.
 * Клик по уроку меняет только подсветку, а «Mark as complete» справа сюда не доходит.
 */
@Component({
  selector: 'app-lesson-sidebar',
  template: `
    <ul>
      @for (lesson of lessons; track lesson.id) {
        <li
          data-testid="lesson"
          [attr.aria-current]="lesson.id === currentId() ? 'true' : null"
          (click)="currentId.set(lesson.id)"
        >
          {{ lesson.title }}
          @if (completedIds().includes(lesson.id)) {
            <span>✓</span>
          }
        </li>
      }
    </ul>
    <p data-testid="progress">{{ completedIds().length }} of {{ lessons.length }} completed</p>
  `,
})
export class LessonSidebarComponent {
  protected readonly lessons = LESSONS;
  protected readonly currentId = signal(LESSONS[0]?.id ?? 0);
  protected readonly completedIds = signal<number[]>([]);
}
