import { Component, inject } from '@angular/core';

import { MyCoursesStore } from './my-courses-store';

@Component({
  selector: 'app-my-courses-page',
  template: `
    <h1>My courses</h1>
    <button
      type="button"
      data-testid="refresh"
      [disabled]="store.loading() || store.refreshing()"
      (click)="store.reload()"
    >
      Refresh
    </button>
    @if (store.loading()) {
      <p data-testid="loading">Loading…</p>
    }
    @if (store.refreshing()) {
      <p data-testid="refreshing">Refreshing…</p>
    }
    @if (store.error(); as error) {
      <p data-testid="error">Failed to load: {{ error }}</p>
      <button type="button" data-testid="retry" (click)="store.reload()">Retry</button>
    }
    @if (!store.loading() && !store.error() && store.courses().length === 0) {
      <p data-testid="empty">No courses yet</p>
    }
    <ul>
      @for (course of store.courses(); track course.id) {
        <li>{{ course.title }} — {{ course.progress }}%</li>
      }
    </ul>
    <p data-testid="completed">Completed: {{ store.completedCount() }}</p>
  `,
})
export class MyCoursesPageComponent {
  protected readonly store = inject(MyCoursesStore);
}
