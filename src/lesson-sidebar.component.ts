import { Component, inject } from '@angular/core';

import { CourseProgressService } from './course-progress.service';

@Component({
  selector: 'app-lesson-sidebar',
  template: `
    <ul>
      @for (lesson of progress.lessons; track lesson.id) {
        <li
          data-testid="lesson"
          [attr.aria-current]="lesson.id === progress.currentId() ? 'true' : null"
          (click)="progress.select(lesson.id)"
        >
          {{ lesson.title }}
          @if (progress.isCompleted(lesson.id)) {
            <span>✓</span>
          }
        </li>
      }
    </ul>
    <p data-testid="progress">{{ progress.completedCount() }} of {{ progress.lessons.length }} completed</p>
  `,
})
export class LessonSidebarComponent {
  protected readonly progress = inject(CourseProgressService);
}
