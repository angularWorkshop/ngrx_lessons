import { Component, inject } from '@angular/core';

import { AssignmentsStore } from './assignments-store';

@Component({
  selector: 'app-assignments-page',
  template: `
    <button data-testid="refresh" [disabled]="store.isLoading()" (click)="store.load()">Refresh</button>

    @if (store.isRefreshing()) {
      <p data-testid="refreshing">Refreshing…</p>
    } @else if (store.isLoading()) {
      <p data-testid="loading">Loading…</p>
    }

    @if (store.error(); as error) {
      <p data-testid="error">Failed to load: {{ error }}</p>
      <button data-testid="retry" (click)="store.load()">Retry</button>
    }

    @if (store.isEmpty()) {
      <p data-testid="empty">No assignments yet</p>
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
