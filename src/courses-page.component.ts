import { Component, inject } from '@angular/core';

import { CoursesStore } from './courses-store';

@Component({
  selector: 'app-courses-page',
  template: `
    @if (store.isPending()) {
      <p data-testid="loading">Loading courses…</p>
    }
    @if (store.error(); as error) {
      <p data-testid="error">Failed to load courses: {{ error }}</p>
      <button type="button" (click)="store.load()">Retry</button>
    }
    @if (store.isFulfilled() && store.courses().length === 0) {
      <p data-testid="empty">No courses yet</p>
    }
    <ul>
      @for (course of store.courses(); track course.id) {
        <li>{{ course.title }} ({{ course.lessons }} lessons)</li>
      }
    </ul>
  `,
})
export class CoursesPageComponent {
  protected readonly store = inject(CoursesStore);

  constructor() {
    this.store.load();
  }
}
