import { Component, inject } from '@angular/core';

import { LessonViewersStore } from './lesson-viewers-store';

@Component({
  selector: 'app-lesson-page',
  providers: [LessonViewersStore],
  template: `
    @if (store.loading()) {
      <p data-testid="loading">Loading lesson…</p>
    }
    @if (store.error(); as error) {
      <p data-testid="error">{{ error }}</p>
    }
    @if (store.lesson(); as lesson) {
      <h1>{{ lesson.title }}</h1>
    }
    <p data-testid="viewers">{{ store.viewers() }} watching now</p>
  `,
})
export class LessonPageComponent {
  protected readonly store = inject(LessonViewersStore);
}
