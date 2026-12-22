import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CoursePreviewComponent } from './course-preview.component';
import { CourseSettingsFormComponent } from './course-settings-form.component';
import { CourseSettingsStore } from './course-settings-store';

/** Страница настроек курса: форма и карточка рядом. Этот файл менять не нужно. */
@Component({
  selector: 'app-course-settings-page',
  imports: [CourseSettingsFormComponent, CoursePreviewComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.loading()) {
      <p data-testid="loading">Loading…</p>
    }
    <app-course-settings-form />
    <app-course-preview />
  `,
})
export class CourseSettingsPageComponent {
  protected readonly store = inject(CourseSettingsStore);

  constructor() {
    void this.store.load('angular-basics');
  }
}
