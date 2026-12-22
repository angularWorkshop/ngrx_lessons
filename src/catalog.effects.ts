import { createEffect } from '@ngrx/effects';
import { EMPTY } from 'rxjs';

/**
 * Эффекты каталога.
 *
 * TODO: загрузка товаров пока живёт в компоненте. Перенеси её сюда: на [Catalog Page] Opened
 * эффект вызывает CatalogApi.loadProducts() и превращает ответ или ошибку в действия
 * CatalogApiActions. Правила — в задании.
 */
export const loadProducts = createEffect(() => EMPTY, { functional: true, dispatch: false });
