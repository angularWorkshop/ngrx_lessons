import { Injectable } from '@angular/core';
import { Action, Selector, State, type StateContext } from '@ngxs/store';

import { CatalogLoadFailed, CatalogLoaded, LoadCatalog, SelectCategory, SelectProduct, type CategoryFilter } from './catalog.actions';
import type { Product } from './products-api';

export interface CatalogStateModel {
  products: Product[];
  category: CategoryFilter;
  selectedId: number | null;
  loading: boolean;
  error: string | null;
}

@State<CatalogStateModel>({
  name: 'catalog',
  defaults: { products: [], category: 'all', selectedId: null, loading: false, error: null },
})
@Injectable()
export class CatalogState {
  @Selector()
  static visibleProducts(state: CatalogStateModel): Product[] {
    return state.category === 'all' ? state.products : state.products.filter((p) => p.category === state.category);
  }

  @Selector()
  static selectedProduct(state: CatalogStateModel): Product | null {
    return state.products.find((p) => p.id === state.selectedId) ?? null;
  }

  @Selector()
  static category(state: CatalogStateModel): CategoryFilter {
    return state.category;
  }

  @Selector()
  static loading(state: CatalogStateModel): boolean {
    return state.loading;
  }

  @Selector()
  static error(state: CatalogStateModel): string | null {
    return state.error;
  }

  @Action(LoadCatalog)
  load(ctx: StateContext<CatalogStateModel>): void {
    ctx.patchState({ loading: true, error: null });
  }

  @Action(CatalogLoaded)
  loaded(ctx: StateContext<CatalogStateModel>, action: CatalogLoaded): void {
    ctx.patchState({ products: action.products, loading: false });
  }

  @Action(CatalogLoadFailed)
  loadFailed(ctx: StateContext<CatalogStateModel>, action: CatalogLoadFailed): void {
    ctx.patchState({ loading: false, error: action.message });
  }

  @Action(SelectCategory)
  selectCategory(ctx: StateContext<CatalogStateModel>, action: SelectCategory): void {
    const { products, selectedId } = ctx.getState();
    const selected = products.find((p) => p.id === selectedId);
    const keep = selected !== undefined && (action.category === 'all' || selected.category === action.category);
    ctx.patchState({ category: action.category, selectedId: keep ? selectedId : null });
  }

  @Action(SelectProduct)
  selectProduct(ctx: StateContext<CatalogStateModel>, action: SelectProduct): void {
    ctx.patchState({ selectedId: action.id });
  }
}
