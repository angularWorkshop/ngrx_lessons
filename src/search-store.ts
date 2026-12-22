import { Injectable, inject, signal } from '@angular/core';

import { ProductsApi, type Product } from './products-api';

/**
 * Стор поиска товаров.
 *
 * TODO: стор работает, пока запросы идут по одному. Если сразу за «c» искать «cable»,
 * ответ на «c» приходит позже и перетирает результаты, «Loading…» гаснет раньше времени,
 * а ошибка старого запроса вылезает на экран. Сделай так, чтобы на экран попадал только ответ
 * последнего запроса, а старый запрос отменялся. Правила — в задании к уроку.
 */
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

  async search(query: string): Promise<void> {
    this._query.set(query);
    this._loading.set(true);
    this._error.set(null);

    try {
      const products = await this.api.search(query, new AbortController().signal);
      this._results.set(products);
    } catch (error) {
      this._error.set(error instanceof Error ? error.message : String(error));
    } finally {
      this._loading.set(false);
    }
  }
}
