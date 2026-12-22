import { Injectable } from '@angular/core';
import { Selector, State } from '@ngxs/store';

import type { CategoryFilter } from './catalog.actions';
import type { Product } from './products-api';

export interface CatalogStateModel {
  products: Product[];
  category: CategoryFilter;
  selectedId: number | null;
  loading: boolean;
  error: string | null;
}

/**
 * Состояние каталога.
 *
 * TODO: состояние объявлено, но ни одно действие его не меняет, а селекторы — заглушки.
 * Добавь обработчики всех действий из catalog.actions.ts и селекторы, которые нужны странице.
 * Правила — в задании к уроку.
 */
@State<CatalogStateModel>({
  name: 'catalog',
  defaults: { products: [], category: 'all', selectedId: null, loading: false, error: null },
})
@Injectable()
export class CatalogState {
  @Selector()
  static visibleProducts(state: CatalogStateModel): Product[] {
    return state.products;
  }

  @Selector()
  static selectedProduct(_state: CatalogStateModel): Product | null {
    return null;
  }
}
