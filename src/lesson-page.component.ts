import { Component, inject } from '@angular/core';

import { LessonViewersStore, VIEWERS_POLL_MS } from './lesson-viewers-store';

/**
 * Страница урока.
 *
 * TODO: страница управляет жизнью стора сама и забывает за собой убрать: таймер не останавливается,
 * с урока никто не уходит. Когда стор научится этому сам, страница должна только показывать данные.
 */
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

  constructor() {
    this.store.join();
    void this.store.load();
    setInterval(() => this.store.refreshViewers(), VIEWERS_POLL_MS);
  }
}
