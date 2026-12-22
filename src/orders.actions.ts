import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { Order, OrderStatus } from './orders.models';

/** Этот файл менять не нужно. */
export const OrdersPageActions = createActionGroup({
  source: 'Orders Page',
  events: {
    Opened: emptyProps(),
    'Status Changed': props<{ number: string; status: OrderStatus }>(),
    'Order Archived': props<{ number: string }>(),
  },
});

export const OrdersApiActions = createActionGroup({
  source: 'Orders API',
  events: {
    'Orders Loaded': props<{ orders: Order[] }>(),
  },
});

/** Новые и изменённые заказы приходят с сервера сами, по веб-сокету. */
export const OrdersSocketActions = createActionGroup({
  source: 'Orders Socket',
  events: {
    'Order Received': props<{ order: Order }>(),
  },
});
