import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CourseSettingsStore } from './course-settings-store';

/** Карточка курса в каталоге, как её увидят студенты. Читает черновик из стора. Этот файл менять не нужно. */
@Component({
  selector: 'app-course-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 data-testid="preview-title">{{ store.draft().title || 'Untitled course' }}</h2>
    <p data-testid="preview-details">{{ store.draft().price }} USD · {{ store.draft().level }}</p>
  `,
})
export class CoursePreviewComponent {
  protected readonly store = inject(CourseSettingsStore);
}
