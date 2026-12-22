import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { OrdersApiActions, OrdersPageActions } from './orders.actions';
import type { Order, OrderFilter } from './orders.models';

export interface OrdersState {
  orders: Order[];
  filter: OrderFilter;
  selectedId: number | null;
  status: 'idle' | 'loading' | 'loaded' | 'error';
  error: string | null;
  cancellingIds: number[];
}

const initialState: OrdersState = {
  orders: [],
  filter: 'all',
  selectedId: null,
  status: 'idle',
  error: null,
  cancellingIds: [],
};

/**
 * Редьюсер и селекторы заказов (T21–T22). Готовы.
 * Отменить можно новый или оплаченный заказ, пока по нему не идёт запрос отмены.
 *
 * Этот файл менять не нужно.
 */
export const ordersFeature = createFeature({
  name: 'orders',
  reducer: createReducer(
    initialState,
    on(OrdersPageActions.opened, (state): OrdersState => ({ ...state, status: 'loading', error: null })),
    on(OrdersApiActions.ordersLoaded, (state, { orders }): OrdersState => ({ ...state, orders, status: 'loaded' })),
    on(OrdersApiActions.ordersLoadFailed, (state, { error }): OrdersState => ({ ...state, status: 'error', error })),
    on(OrdersPageActions.filterChanged, (state, { filter }): OrdersState => ({ ...state, filter })),
    on(OrdersPageActions.orderSelected, (state, { id }): OrdersState => ({ ...state, selectedId: id })),
    on(OrdersPageActions.cancelClicked, (state, { id }): OrdersState => ({
      ...state,
      error: null,
      cancellingIds: [...state.cancellingIds, id],
    })),
    on(OrdersApiActions.orderCancelled, (state, { order }): OrdersState => ({
      ...state,
      orders: state.orders.map((item) => (item.id === order.id ? order : item)),
      cancellingIds: state.cancellingIds.filter((id) => id !== order.id),
    })),
    on(OrdersApiActions.orderCancelFailed, (state, { id, error }): OrdersState => ({
      ...state,
      error,
      cancellingIds: state.cancellingIds.filter((item) => item !== id),
    })),
  ),
  extraSelectors: ({ selectOrders, selectFilter, selectSelectedId, selectStatus, selectCancellingIds }) => {
    const selectSelectedOrder = createSelector(
      selectOrders,
      selectSelectedId,
      (orders, id) => orders.find((order) => order.id === id) ?? null,
    );
    const selectCancelling = createSelector(
      selectSelectedOrder,
      selectCancellingIds,
      (order, ids) => order !== null && ids.includes(order.id),
    );
    return {
      selectVisibleOrders: createSelector(selectOrders, selectFilter, (orders, filter) =>
        filter === 'all' ? orders : orders.filter((order) => order.status === filter),
      ),
      selectLoading: createSelector(selectStatus, (status) => status === 'loading'),
      selectSelectedOrder,
      selectCancelling,
      selectCanCancel: createSelector(
        selectSelectedOrder,
        selectCancelling,
        (order, cancelling) => order !== null && (order.status === 'new' || order.status === 'paid') && !cancelling,
      ),
    };
  },
});
