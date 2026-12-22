import { Component } from '@angular/core';
import { createDispatchMap, createSelectMap } from '@ngxs/store';

import { CourseSelectors } from './course.selectors';
import { CompleteLesson, SetQuery, ToggleHideCompleted } from './learning.state';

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
  protected readonly vm = createSelectMap({
    cards: CourseSelectors.visibleCards,
    total: CourseSelectors.totalPercent,
    query: CourseSelectors.query,
    hideCompleted: CourseSelectors.hideCompleted,
  });

  protected readonly actions = createDispatchMap({
    setQuery: SetQuery,
    toggleHideCompleted: ToggleHideCompleted,
    completeLesson: CompleteLesson,
  });
}
