import { Component, inject } from '@angular/core';

import { SearchStore } from './search-store';

@Component({
  selector: 'app-search-page',
  template: `
    <input
      aria-label="Search products"
      [value]="store.query()"
      (input)="store.search($any($event.target).value)"
    />
    @if (store.loading()) {
      <p data-testid="loading">Loading…</p>
    }
    @if (store.error(); as error) {
      <p data-testid="error">Failed to load: {{ error }}</p>
    }
    <ul>
      @for (product of store.results(); track product.id) {
        <li>{{ product.title }}</li>
      }
    </ul>
  `,
})
export class SearchPageComponent {
  protected readonly store = inject(SearchStore);
}
