import { Component, inject } from '@angular/core';

import { CourseProgressService } from './course-progress.service';

@Component({
  selector: 'app-lesson-view',
  template: `
    @if (progress.currentLesson(); as lesson) {
      <h2 data-testid="lesson-title">{{ lesson.title }}</h2>
      <button data-testid="complete" (click)="progress.toggleComplete(lesson.id)">
        {{ progress.isCompleted(lesson.id) ? 'Completed' : 'Mark as complete' }}
      </button>
      <button data-testid="next" [disabled]="progress.isLast()" (click)="progress.next()">Next lesson</button>
    }
  `,
})
export class LessonViewComponent {
  protected readonly progress = inject(CourseProgressService);
}
