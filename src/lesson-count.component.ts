import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { CourseStore } from './course-store';

@Component({
  selector: 'app-lesson-count',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p data-testid="count">{{ label() }}</p>`,
})
export class LessonCountComponent {
  private readonly store = inject(CourseStore);

  protected readonly label = computed(() => {
    const count = this.store.lessons().length;
    return count === 1 ? '1 lesson' : `${count} lessons`;
  });
}
