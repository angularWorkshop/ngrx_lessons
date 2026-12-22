import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { CatalogApiActions, CatalogPageActions } from './catalog.actions';
import { initialCatalogState } from './catalog.models';

/** Фича «каталог» из T21: редьюсер и селекторы. Этот файл менять не нужно. */
export const catalogFeature = createFeature({
  name: 'catalog',
  reducer: createReducer(
    initialCatalogState,
    on(CatalogPageActions.opened, (state) => ({ ...state, status: 'loading' as const, error: null })),
    on(CatalogPageActions.categorySelected, (state, { category }) => ({ ...state, selectedCategory: category })),
    on(CatalogApiActions.productsLoaded, (state, { products }) => ({ ...state, products, status: 'loaded' as const })),
    on(CatalogApiActions.productsLoadFailed, (state, { error }) => ({ ...state, status: 'error' as const, error })),
  ),
  extraSelectors: ({ selectProducts, selectSelectedCategory }) => ({
    selectVisibleProducts: createSelector(selectProducts, selectSelectedCategory, (products, category) =>
      category === 'all' ? products : products.filter((product) => product.category === category),
    ),
  }),
});
