import { Component, inject } from '@angular/core';

import { AssignmentsStore } from './assignments-store';

/**
 * Страница домашних заданий.
 *
 * TODO: страница знает только «Loading…» и ошибку. Добавь обновление поверх старого списка,
 * кнопку повтора, пустое состояние и выключенную Refresh во время загрузки.
 * Тексты и data-testid — в задании к уроку.
 */
@Component({
  selector: 'app-assignments-page',
  template: `
    <button data-testid="refresh" (click)="store.load()">Refresh</button>

    @if (store.isLoading()) {
      <p data-testid="loading">Loading…</p>
    }

    @if (store.error(); as error) {
      <p data-testid="error">Failed to load: {{ error }}</p>
    }

    <ul>
      @for (assignment of store.items(); track assignment.id) {
        <li data-testid="assignment">{{ assignment.title }}</li>
      }
    </ul>
  `,
})
export class AssignmentsPageComponent {
  protected readonly store = inject(AssignmentsStore);

  constructor() {
    void this.store.load();
  }
}
