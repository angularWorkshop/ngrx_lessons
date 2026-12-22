import { Component, OnInit, inject } from '@angular/core';
import { Store, select } from '@ngxs/store';

import { CatalogLoadFailed, CatalogLoaded, LoadCatalog, SelectCategory, SelectProduct, type CategoryFilter } from './catalog.actions';
import { CatalogState } from './catalog.state';
import { ProductsApi } from './products-api';

@Component({
  selector: 'app-catalog-page',
  template: `
    <nav>
      @for (option of categories; track option) {
        <button type="button" [attr.data-category]="option" [class.active]="category() === option" (click)="selectCategory(option)">
          {{ option }}
        </button>
      }
    </nav>
    @if (loading()) {
      <p data-testid="loading">Loading…</p>
    }
    @if (error(); as error) {
      <p data-testid="error">Failed to load: {{ error }}</p>
    }
    <ul>
      @for (product of products(); track product.id) {
        <li>
          <button type="button" (click)="selectProduct(product.id)">{{ product.title }}</button>
        </li>
      }
    </ul>
    @if (selected(); as product) {
      <section data-testid="details">
        <h2>{{ product.title }}</h2>
        <p>{{ product.price }} USD</p>
      </section>
    }
  `,
})
export class CatalogPageComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly api = inject(ProductsApi);

  protected readonly categories: CategoryFilter[] = ['all', 'audio', 'video', 'accessories'];
  protected readonly products = select(CatalogState.visibleProducts);
  protected readonly selected = select(CatalogState.selectedProduct);
  protected readonly category = select(CatalogState.category);
  protected readonly loading = select(CatalogState.loading);
  protected readonly error = select(CatalogState.error);

  ngOnInit(): void {
    this.store.dispatch(new LoadCatalog());
    this.api.getProducts().then(
      (products) => this.store.dispatch(new CatalogLoaded(products)),
      (error: unknown) => this.store.dispatch(new CatalogLoadFailed(error instanceof Error ? error.message : String(error))),
    );
  }

  protected selectCategory(category: CategoryFilter): void {
    this.store.dispatch(new SelectCategory(category));
  }

  protected selectProduct(id: number): void {
    this.store.dispatch(new SelectProduct(id));
  }
}
