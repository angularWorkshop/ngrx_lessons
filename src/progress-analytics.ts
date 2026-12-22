import { Injectable, inject } from '@angular/core';

import { AnalyticsApi } from './analytics-api';
import { ProgressStore } from './progress-store';

/**
 * Старый код: отправляет в аналитику каждое изменение процента прохождения.
 * Его писали под стор на BehaviorSubject и переписывать не будут.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class ProgressAnalytics {
  private readonly api = inject(AnalyticsApi);

  constructor() {
    inject(ProgressStore).percent$.subscribe((percent) => this.api.track('course_progress', percent));
  }
}
