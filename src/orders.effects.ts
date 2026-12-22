import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of, switchMap } from 'rxjs';

import { OrdersApi } from './orders-api';
import { OrdersApiActions, OrdersPageActions } from './orders.actions';

const message = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/**
 * Эффекты заказов (T24): загрузка списка и отмена заказа. Готовы.
 *
 * Этот файл менять не нужно.
 */
export const loadOrders = createEffect(
  (actions$ = inject(Actions), api = inject(OrdersApi)) =>
    actions$.pipe(
      ofType(OrdersPageActions.opened),
      switchMap(() =>
        api.list().pipe(
          map((orders) => OrdersApiActions.ordersLoaded({ orders })),
          catchError((error: unknown) => of(OrdersApiActions.ordersLoadFailed({ error: message(error) }))),
        ),
      ),
    ),
  { functional: true },
);

export const cancelOrder = createEffect(
  (actions$ = inject(Actions), api = inject(OrdersApi)) =>
    actions$.pipe(
      ofType(OrdersPageActions.cancelClicked),
      mergeMap(({ id }) =>
        api.cancel(id).pipe(
          map((order) => OrdersApiActions.orderCancelled({ order })),
          catchError((error: unknown) => of(OrdersApiActions.orderCancelFailed({ id, error: message(error) }))),
        ),
      ),
    ),
  { functional: true },
);
