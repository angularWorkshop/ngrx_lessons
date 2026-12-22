import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { CoursesPageActions } from './courses.actions';
import { coursesFeature } from './courses.feature';

/**
 * Список курсов.
 *
 * TODO: выведи строку сводки и строки курсов из селекторов courses.selectors.ts, у курса без записи —
 * кнопку Enroll. Разметка — в задании. Фильтровать и считать в компоненте не нужно.
 */
@Component({
  selector: 'app-course-list',
  template: `
    <input aria-label="Search courses" [value]="query()" (input)="search($any($event.target).value)" />
  `,
})
export class CourseListComponent {
  private readonly store = inject(Store);

  protected readonly query = this.store.selectSignal(coursesFeature.selectQuery);

  search(query: string): void {
    this.store.dispatch(CoursesPageActions.queryChanged({ query }));
  }
}
