import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CourseStore } from './course-store';
import type { CourseId } from './lessons-api';

@Component({
  selector: 'app-lesson-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <select data-testid="course" [value]="store.courseId()" (change)="select($any($event.target).value)">
      <option value="angular">Angular</option>
      <option value="rxjs">RxJS</option>
      <option value="ngrx">NgRx</option>
    </select>

    @if (store.loading()) {
      <p data-testid="loading">Loading…</p>
    }
    @if (store.error(); as error) {
      <p data-testid="error">Failed to load: {{ error }}</p>
    }
    <ul>
      @for (lesson of store.lessons(); track lesson.id) {
        <li data-testid="lesson">{{ lesson.title }}</li>
      }
    </ul>
  `,
})
export class LessonListComponent {
  protected readonly store = inject(CourseStore);

  protected select(courseId: CourseId): void {
    this.store.selectCourse(courseId);
  }
}
