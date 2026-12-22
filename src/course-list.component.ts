import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { CoursesPageActions } from './courses.actions';
import { coursesFeature } from './courses.feature';
import { selectCourseCards, selectCourseStats } from './courses.selectors';

@Component({
  selector: 'app-course-list',
  template: `
    <input aria-label="Search courses" [value]="query()" (input)="search($any($event.target).value)" />
    <p data-testid="stats">
      Enrolled in {{ stats().enrolled }} of {{ stats().total }} courses, {{ stats().lessonsLeft }} lessons to go
    </p>
    <ul>
      @for (card of cards(); track card.id) {
        <li>
          <span data-testid="course">{{ card.title }} · {{ card.level }}{{ card.enrolled ? ' · enrolled' : '' }}</span>
          @if (!card.enrolled) {
            <button type="button" (click)="enroll(card.id)">Enroll</button>
          }
        </li>
      }
    </ul>
  `,
})
export class CourseListComponent {
  private readonly store = inject(Store);

  protected readonly query = this.store.selectSignal(coursesFeature.selectQuery);
  protected readonly cards = this.store.selectSignal(selectCourseCards);
  protected readonly stats = this.store.selectSignal(selectCourseStats);

  search(query: string): void {
    this.store.dispatch(CoursesPageActions.queryChanged({ query }));
  }

  enroll(courseId: number): void {
    this.store.dispatch(CoursesPageActions.enrolled({ courseId }));
  }
}
