import { createAction, props } from '@ngrx/store';

import type { CategoryFilter, Product } from './catalog.models';

/**
 * Действия каталога.
 *
 * TODO: строки типов набраны руками и уже разъехались: у двух действий один и тот же тип,
 * а по типу не понять, откуда пришло действие. Собери действия в две группы через
 * createActionGroup: события страницы каталога и ответы API. Имена групп и событий — в задании.
 */
export const CatalogPageActions = {
  opened: createAction('opened'),
  categorySelected: createAction('category', props<{ category: CategoryFilter }>()),
};

export const CatalogApiActions = {
  productsLoaded: createAction('loaded', props<{ products: Product[] }>()),
  productsLoadFailed: createAction('loaded', props<{ error: string }>()),
};
