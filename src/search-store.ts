import { Injectable, inject, signal } from '@angular/core';

import { ProductsApi, type Product } from './products-api';

@Injectable({ providedIn: 'root' })
export class SearchStore {
  private readonly api = inject(ProductsApi);

  private readonly _query = signal('');
  private readonly _results = signal<Product[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly query = this._query.asReadonly();
  readonly results = this._results.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  private requestId = 0;
  private controller: AbortController | null = null;

  async search(query: string): Promise<void> {
    this._query.set(query);
    this.controller?.abort();
    this.controller = null;
    const id = ++this.requestId;

    const text = query.trim();
    if (!text) {
      this._results.set([]);
      this._loading.set(false);
      this._error.set(null);
      return;
    }

    const controller = new AbortController();
    this.controller = controller;
    this._loading.set(true);
    this._error.set(null);

    try {
      const products = await this.api.search(text, controller.signal);
      if (id !== this.requestId) return;
      this._results.set(products);
    } catch (error) {
      if (id !== this.requestId) return;
      this._error.set(error instanceof Error ? error.message : String(error));
    } finally {
      if (id === this.requestId) {
        this._loading.set(false);
        this.controller = null;
      }
    }
  }
}
