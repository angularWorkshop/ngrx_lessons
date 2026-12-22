import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { CategoryFilter, Product } from './catalog.models';

export const CatalogPageActions = createActionGroup({
  source: 'Catalog Page',
  events: {
    Opened: emptyProps(),
    'Category Selected': props<{ category: CategoryFilter }>(),
  },
});

export const CatalogApiActions = createActionGroup({
  source: 'Catalog API',
  events: {
    'Products Loaded': props<{ products: Product[] }>(),
    'Products Load Failed': props<{ error: string }>(),
  },
});
