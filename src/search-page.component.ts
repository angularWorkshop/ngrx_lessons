import { Component, inject } from '@angular/core';

import { SearchStore } from './search-store';

/**
 * Страница поиска.
 *
 * TODO: пока идёт запрос, покажи <p data-testid="loading">Loading…</p>;
 * если последний запрос упал — <p data-testid="error">Failed to load: {{ текст ошибки }}</p>.
 */
@Component({
  selector: 'app-search-page',
  template: `
    <input
      aria-label="Search products"
      [value]="store.query()"
      (input)="store.search($any($event.target).value)"
    />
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
