import { Component, OnInit, inject, signal } from '@angular/core';
import { Store, select } from '@ngxs/store';

import { AddToCart, LoadCatalog } from './catalog.actions';
import { CatalogState } from './catalog.state';

@Component({
  selector: 'app-catalog-page',
  template: `
    <p data-testid="cart">Cart: {{ cartCount() }}</p>
    @if (status() === 'loading') {
      <p data-testid="loading">Loading…</p>
    }
    @if (status() === 'error') {
      <p data-testid="error">Failed to load: {{ error() }}</p>
      <button type="button" data-testid="retry" (click)="load()">Retry</button>
    }
    <ul>
      @for (product of products(); track product.id) {
        <li>
          <span>{{ product.title }}</span>
          <button type="button" [disabled]="adding().includes(product.id)" (click)="add(product.id)">Add to cart</button>
        </li>
      }
    </ul>
    @if (notice(); as notice) {
      <p data-testid="notice">{{ notice }}</p>
    }
  `,
})
export class CatalogPageComponent implements OnInit {
  private readonly store = inject(Store);

  protected readonly products = select(CatalogState.products);
  protected readonly status = select(CatalogState.status);
  protected readonly error = select(CatalogState.error);
  protected readonly cartCount = select(CatalogState.cartCount);
  protected readonly adding = signal<number[]>([]);
  protected readonly notice = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.store.dispatch(new LoadCatalog());
  }

  protected add(productId: number): void {
    this.adding.update((ids) => [...ids, productId]);
    const done = () => this.adding.update((ids) => ids.filter((id) => id !== productId));
    this.store.dispatch(new AddToCart(productId)).subscribe({
      next: () => {
        done();
        this.notice.set('Added to cart');
      },
      error: (error: unknown) => {
        done();
        this.notice.set(`Could not add: ${error instanceof Error ? error.message : String(error)}`);
      },
    });
  }
}
