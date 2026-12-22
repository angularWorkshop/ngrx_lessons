import { Component, inject } from '@angular/core';

import { LessonsStore } from './lessons-store';

/**
 * Шапка курса: сколько уроков пройдено. Читает только progress.
 *
 * Этот файл менять не нужно.
 */
@Component({
  selector: 'app-progress-header',
  template: `<p data-testid="progress">Done: {{ progress().done }} of {{ progress().total }} ({{ progress().percent }}%)</p>`,
})
export class ProgressHeaderComponent {
  protected readonly progress = inject(LessonsStore).progress;
}
