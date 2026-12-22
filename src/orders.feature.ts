import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { OrdersApiActions, OrdersPageActions, OrdersSocketActions } from './orders.actions';
import { initialOrdersState } from './orders.adapter';

/**
 * TODO: замени ручную работу с массивом на методы ordersAdapter (setAll, upsertOne, updateOne, removeOne),
 * а selectAllOrders и selectOrdersTotal возьми из ordersAdapter.getSelectors.
 * selectOrderByNumber должен брать заказ по ключу из entities, без поиска по массиву.
 */
export const ordersFeature = createFeature({
  name: 'orders',
  reducer: createReducer(
    initialOrdersState,
    on(OrdersPageActions.opened, (state) => ({ ...state, loading: true })),
    on(OrdersApiActions.ordersLoaded, (state, { orders }) => ({ ...state, orders, loading: false })),
    on(OrdersSocketActions.orderReceived, (state, { order }) => ({ ...state, orders: [...state.orders, order] })),
    on(OrdersPageActions.statusChanged, (state, { number, status }) => ({
      ...state,
      orders: state.orders.map((order) => (order.number === number ? { ...order, status } : order)),
    })),
    on(OrdersPageActions.orderArchived, (state, { number }) => ({
      ...state,
      orders: state.orders.filter((order) => order.number !== number),
    })),
  ),
  extraSelectors: ({ selectOrders }) => {
    const selectAllOrders = createSelector(selectOrders, (orders) =>
      [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    );
    return {
      selectAllOrders,
      selectOrdersTotal: createSelector(selectOrders, (orders) => orders.length),
      selectPendingCount: createSelector(selectAllOrders, (orders) => orders.filter((order) => order.status === 'pending').length),
    };
  },
});

export const selectOrderByNumber = (number: string) =>
  createSelector(ordersFeature.selectOrders, (orders) => orders.find((order) => order.number === number));
