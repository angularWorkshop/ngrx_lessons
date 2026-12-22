import { createFeature, createReducer } from '@ngrx/store';

import { initialCatalogState } from './catalog.models';

/**
 * Фича «каталог»: имя ключа в Store, редьюсер и селекторы.
 *
 * TODO: редьюсер пока не реагирует ни на одно действие, а selectVisibleProducts не учитывает
 * выбранную категорию. Опиши, как каждое действие меняет состояние, и отфильтруй товары
 * в селекторе. Правила — в задании.
 */
export const catalogFeature = createFeature({
  name: 'catalog',
  reducer: createReducer(initialCatalogState),
  extraSelectors: ({ selectProducts }) => ({
    selectVisibleProducts: selectProducts,
  }),
});
