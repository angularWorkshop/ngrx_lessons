import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { CategoryFilter, Product } from './catalog.models';

/** Действия каталога из T21. Этот файл менять не нужно. */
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
