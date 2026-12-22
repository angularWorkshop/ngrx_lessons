import { Component, inject } from '@angular/core';

import { StudentsStore } from './students-store';

@Component({
  selector: 'app-students-page',
  template: `
    <input
      aria-label="Search students"
      [value]="store.query()"
      (input)="store.setQuery($any($event.target).value)"
    />
    @if (store.queryTooShort()) {
      <p data-testid="hint">Type at least 2 characters</p>
    }
    @if (store.loading()) {
      <p data-testid="loading">Loading…</p>
    }
    @if (store.failed()) {
      <p data-testid="error">Failed to load students</p>
    }
    <ul>
      @for (student of store.students(); track student.id) {
        <li>{{ student.name }} ({{ student.group }})</li>
      }
    </ul>
    @if (store.pageCount() > 0) {
      <nav>
        <button type="button" data-testid="prev" [disabled]="store.page() === 1" (click)="store.prevPage()">Prev</button>
        <span data-testid="page">Page {{ store.page() }} of {{ store.pageCount() }}</span>
        <button
          type="button"
          data-testid="next"
          [disabled]="store.page() === store.pageCount()"
          (click)="store.nextPage()"
        >
          Next
        </button>
      </nav>
    }
  `,
})
export class StudentsPageComponent {
  protected readonly store = inject(StudentsStore);
}
