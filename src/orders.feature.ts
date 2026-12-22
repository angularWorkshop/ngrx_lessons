import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { OrdersApiActions, OrdersPageActions, OrdersSocketActions } from './orders.actions';
import { initialOrdersState, ordersAdapter } from './orders.adapter';

export const ordersFeature = createFeature({
  name: 'orders',
  reducer: createReducer(
    initialOrdersState,
    on(OrdersPageActions.opened, (state) => ({ ...state, loading: true })),
    on(OrdersApiActions.ordersLoaded, (state, { orders }) => ordersAdapter.setAll(orders, { ...state, loading: false })),
    on(OrdersSocketActions.orderReceived, (state, { order }) => ordersAdapter.upsertOne(order, state)),
    on(OrdersPageActions.statusChanged, (state, { number, status }) =>
      ordersAdapter.updateOne({ id: number, changes: { status } }, state),
    ),
    on(OrdersPageActions.orderArchived, (state, { number }) => ordersAdapter.removeOne(number, state)),
  ),
  extraSelectors: ({ selectOrdersState }) => {
    const { selectAll, selectTotal } = ordersAdapter.getSelectors(selectOrdersState);
    return {
      selectAllOrders: selectAll,
      selectOrdersTotal: selectTotal,
      selectPendingCount: createSelector(selectAll, (orders) => orders.filter((order) => order.status === 'pending').length),
    };
  },
});

export const selectOrderByNumber = (number: string) =>
  createSelector(ordersFeature.selectEntities, (entities) => entities[number]);
