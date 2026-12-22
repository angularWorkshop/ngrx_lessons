import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ProgressStore } from './progress-store';

/**
 * Значок прогресса в шапке курса.
 *
 * TODO: переведи значок на сигналы стора и покажи «N of 4 lessons · P%»,
 * а на 100% — «Course complete». Правила — в задании к уроку.
 */
@Component({
  selector: 'app-progress-badge',
  imports: [AsyncPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p data-testid="progress">{{ store.percent$ | async }}%</p>`,
})
export class ProgressBadgeComponent {
  protected readonly store = inject(ProgressStore);
}
