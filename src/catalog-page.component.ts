import { Component, type OnInit, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { CatalogPageActions } from './catalog.actions';
import { catalogFeature } from './catalog.feature';

@Component({
  selector: 'app-catalog-page',
  template: `
    @switch (status()) {
      @case ('loading') {
        <p data-testid="loading">Loading…</p>
      }
      @case ('error') {
        <p data-testid="error">Failed to load: {{ error() }}</p>
        <button type="button" (click)="retry()">Retry</button>
      }
    }
    <ul>
      @for (product of products(); track product.id) {
        <li>{{ product.title }} · {{ product.price }}</li>
      }
    </ul>
  `,
})
export class CatalogPageComponent implements OnInit {
  private readonly store = inject(Store);

  protected readonly status = this.store.selectSignal(catalogFeature.selectStatus);
  protected readonly error = this.store.selectSignal(catalogFeature.selectError);
  protected readonly products = this.store.selectSignal(catalogFeature.selectVisibleProducts);

  ngOnInit(): void {
    this.store.dispatch(CatalogPageActions.opened());
  }

  retry(): void {
    this.store.dispatch(CatalogPageActions.opened());
  }
}
