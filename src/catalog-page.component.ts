import { Component, type OnInit, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { CatalogApi } from './catalog-api';
import { CatalogApiActions, CatalogPageActions } from './catalog.actions';
import { catalogFeature } from './catalog.feature';

/**
 * Страница каталога.
 *
 * TODO: компонент сам ходит в API и сам отправляет ответы сервера в Store. Когда загрузка
 * переедет в эффект, компоненту останется только сообщить, что страница открыта.
 */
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
  private readonly api = inject(CatalogApi);

  protected readonly status = this.store.selectSignal(catalogFeature.selectStatus);
  protected readonly error = this.store.selectSignal(catalogFeature.selectError);
  protected readonly products = this.store.selectSignal(catalogFeature.selectVisibleProducts);

  ngOnInit(): void {
    this.load();
  }

  retry(): void {
    this.load();
  }

  private load(): void {
    this.store.dispatch(CatalogPageActions.opened());
    this.api.loadProducts().subscribe({
      next: (products) => this.store.dispatch(CatalogApiActions.productsLoaded({ products })),
      error: (error: unknown) =>
        this.store.dispatch(CatalogApiActions.productsLoadFailed({ error: error instanceof Error ? error.message : String(error) })),
    });
  }
}
