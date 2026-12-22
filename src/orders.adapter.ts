import { type EntityState, createEntityAdapter } from '@ngrx/entity';

import type { Order } from './orders.models';

export interface OrdersState extends EntityState<Order> {
  loading: boolean;
}

export const ordersAdapter = createEntityAdapter<Order>({
  selectId: (order) => order.number,
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
});

export const initialOrdersState: OrdersState = ordersAdapter.getInitialState({ loading: false });
