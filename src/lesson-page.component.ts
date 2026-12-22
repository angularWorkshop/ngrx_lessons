import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';

import { selectCourseId, selectCurrentLesson, selectNextLessonId, selectTab } from './route.selectors';

@Component({
  selector: 'app-lesson-page',
  imports: [RouterLink],
  template: `
    @if (lesson(); as lesson) {
      <h1 data-testid="title">{{ lesson.title }}</h1>
      <p data-testid="tab">Tab: {{ tab() }}</p>
      @if (nextLessonId(); as nextId) {
        <a data-testid="next" [routerLink]="['/courses', courseId(), 'lessons', nextId]">Next lesson</a>
      }
    } @else {
      <p data-testid="not-found">Lesson not found</p>
    }
  `,
})
export class LessonPageComponent {
  private readonly store = inject(Store);

  protected readonly lesson = this.store.selectSignal(selectCurrentLesson);
  protected readonly courseId = this.store.selectSignal(selectCourseId);
  protected readonly tab = this.store.selectSignal(selectTab);
  protected readonly nextLessonId = this.store.selectSignal(selectNextLessonId);
}
