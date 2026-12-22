import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { Order, OrderFilter } from './orders.models';

/**
 * Действия фичи заказов. Страница сообщает, что произошло; ответы API отправляют эффекты.
 *
 * Этот файл менять не нужно.
 */
export const OrdersPageActions = createActionGroup({
  source: 'Orders Page',
  events: {
    Opened: emptyProps(),
    'Filter Changed': props<{ filter: OrderFilter }>(),
    'Order Selected': props<{ id: number | null }>(),
    'Cancel Clicked': props<{ id: number }>(),
  },
});

export const OrdersApiActions = createActionGroup({
  source: 'Orders API',
  events: {
    'Orders Loaded': props<{ orders: Order[] }>(),
    'Orders Load Failed': props<{ error: string }>(),
    'Order Cancelled': props<{ order: Order }>(),
    'Order Cancel Failed': props<{ id: number; error: string }>(),
  },
});
