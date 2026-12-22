import { Component, signal } from '@angular/core';

import type { CourseCard } from './course.selectors';

/**
 * Страница «Мои курсы». Шаблон готов.
 *
 * TODO: vm и actions — заглушки, страница не связана со стором. Читай данные через селекторы
 * из course.selectors.ts как сигналы, а ввод, галочку и кнопки превращай в действия из learning.state.ts.
 */
@Component({
  selector: 'app-my-courses',
  template: `
    <p data-testid="total">Overall progress: {{ vm.total() }}%</p>
    <input aria-label="Search courses" [value]="vm.query()" (input)="actions.setQuery($any($event.target).value)" />
    <label>
      <input type="checkbox" data-testid="hide-completed" [checked]="vm.hideCompleted()" (change)="actions.toggleHideCompleted()" />
      Hide completed
    </label>
    <ul>
      @for (card of vm.cards(); track card.id) {
        <li>
          <span>{{ card.title }}: {{ card.done }}/{{ card.total }} ({{ card.percent }}%)</span>
          <button type="button" [disabled]="card.done === card.total" (click)="actions.completeLesson(card.id)">Complete lesson</button>
        </li>
      }
    </ul>
  `,
})
export class MyCoursesComponent {
  protected readonly vm = {
    cards: signal<CourseCard[]>([]),
    total: signal(0),
    query: signal(''),
    hideCompleted: signal(false),
  };

  protected readonly actions = {
    setQuery: (_query: string): void => {},
    toggleHideCompleted: (): void => {},
    completeLesson: (_courseId: number): void => {},
  };
}
