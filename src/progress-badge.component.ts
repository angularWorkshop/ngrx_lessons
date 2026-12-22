import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { ProgressStore } from './progress-store';

@Component({
  selector: 'app-progress-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p data-testid="progress">{{ label() }}</p>
    @if (store.percent() === 100) {
      <p data-testid="done">Course complete</p>
    }
  `,
})
export class ProgressBadgeComponent {
  protected readonly store = inject(ProgressStore);

  protected readonly label = computed(() => {
    const { completedIds, lessonIds } = this.store.state();
    return `${completedIds.length} of ${lessonIds.length} lessons · ${this.store.percent()}%`;
  });
}
