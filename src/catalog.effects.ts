import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';

import { CatalogApi } from './catalog-api';
import { CatalogApiActions, CatalogPageActions } from './catalog.actions';

export const loadProducts = createEffect(
  (actions$ = inject(Actions), api = inject(CatalogApi)) =>
    actions$.pipe(
      ofType(CatalogPageActions.opened),
      switchMap(() =>
        api.loadProducts().pipe(
          map((products) => CatalogApiActions.productsLoaded({ products })),
          catchError((error: unknown) =>
            of(CatalogApiActions.productsLoadFailed({ error: error instanceof Error ? error.message : String(error) })),
          ),
        ),
      ),
    ),
  { functional: true },
);
