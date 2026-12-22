import { TestBed } from '@angular/core/testing';
import type { EntityState } from '@ngrx/entity';
import { Store, provideState, provideStore } from '@ngrx/store';

import { OrdersApiActions, OrdersPageActions, OrdersSocketActions } from '../../src/orders.actions';
import { ordersFeature, selectOrderByNumber } from '../../src/orders.feature';
import type { Order } from '../../src/orders.models';

const a101: Order = { number: 'A-101', customer: 'Anna', total: 40, status: 'pending', createdAt: '2026-12-01T09:00:00Z' };
const a102: Order = { number: 'A-102', customer: 'Ben', total: 125, status: 'paid', createdAt: '2026-12-02T10:00:00Z' };
const a103: Order = { number: 'A-103', customer: 'Chloe', total: 18, status: 'pending', createdAt: '2026-12-03T08:30:00Z' };

function setup() {
  TestBed.configureTestingModule({ providers: [provideStore(), provideState(ordersFeature)] });
  const store = TestBed.inject(Store);
  // The raw slice, read without the feature's own selectors: the test checks its shape.
  const slice = store.selectSignal((state: Record<string, unknown>) => state['orders'] as EntityState<Order> & { loading: boolean });
  const all = store.selectSignal(ordersFeature.selectAllOrders);
  return { store, slice, all };
}

function loaded() {
  const env = setup();
  env.store.dispatch(OrdersApiActions.ordersLoaded({ orders: [a102, a101, a103] }));
  return env;
}

describe('orders slice is stored normalized', () => {
  it('Orders Loaded fills ids (newest first) and entities keyed by order number', () => {
    const { slice } = loaded();
    expect(slice().ids).toEqual(['A-103', 'A-102', 'A-101']);
    expect(slice().entities).toEqual({ 'A-101': a101, 'A-102': a102, 'A-103': a103 });
    expect(slice().loading).toBe(false);
  });

  it('Opened sets loading and keeps the orders already shown', () => {
    const { store, slice } = loaded();
    store.dispatch(OrdersPageActions.opened());
    expect(slice().loading).toBe(true);
    expect(slice().ids).toHaveLength(3);
  });

  it('a second Orders Loaded replaces the list, old orders do not stay', () => {
    const { store, slice } = loaded();
    store.dispatch(OrdersApiActions.ordersLoaded({ orders: [a101] }));
    expect(slice().ids).toEqual(['A-101']);
    expect(slice().entities['A-103']).toBeUndefined();
  });
});

describe('changes go through the adapter', () => {
  it('Order Received with a new number adds it in its place by date', () => {
    const { store, slice } = setup();
    store.dispatch(OrdersApiActions.ordersLoaded({ orders: [a101, a103] }));
    store.dispatch(OrdersSocketActions.orderReceived({ order: a102 }));
    expect(slice().ids).toEqual(['A-103', 'A-102', 'A-101']);
  });

  it('Order Received with a known number replaces that order, without a duplicate id', () => {
    const { store, slice } = loaded();
    const repaid = { ...a101, status: 'paid' as const, total: 45 };
    store.dispatch(OrdersSocketActions.orderReceived({ order: repaid }));
    expect(slice().ids).toEqual(['A-103', 'A-102', 'A-101']);
    expect(slice().entities['A-101']).toEqual(repaid);
  });

  it('Status Changed changes only that status; other orders keep the same objects', () => {
    const { store, slice } = loaded();
    const before = slice().entities;
    store.dispatch(OrdersPageActions.statusChanged({ number: 'A-103', status: 'shipped' }));
    expect(slice().entities['A-103']).toEqual({ ...a103, status: 'shipped' });
    expect(slice().entities['A-101']).toBe(before['A-101']);
    expect(slice().entities['A-102']).toBe(before['A-102']);
  });

  it('Status Changed for an unknown number changes nothing', () => {
    const { store, slice } = loaded();
    const before = slice();
    store.dispatch(OrdersPageActions.statusChanged({ number: 'Z-999', status: 'paid' }));
    expect(slice()).toEqual(before);
  });

  it('Order Archived removes the order from ids and from entities', () => {
    const { store, slice } = loaded();
    store.dispatch(OrdersPageActions.orderArchived({ number: 'A-102' }));
    expect(slice().ids).toEqual(['A-103', 'A-101']);
    expect(slice().entities['A-102']).toBeUndefined();
  });
});

describe('selectors', () => {
  it('selectAllOrders lists orders newest first, selectOrdersTotal counts them', () => {
    const { store, all } = loaded();
    expect(all().map((order) => order.number)).toEqual(['A-103', 'A-102', 'A-101']);
    expect(store.selectSignal(ordersFeature.selectOrdersTotal)()).toBe(3);
  });

  it('selectAllOrders keeps the same array while the orders themselves do not change', () => {
    const { store, all } = loaded();
    const first = all();
    store.dispatch(OrdersPageActions.opened());
    expect(all()).toBe(first);
  });

  it('selectPendingCount follows status changes', () => {
    const { store } = loaded();
    const pending = store.selectSignal(ordersFeature.selectPendingCount);
    expect(pending()).toBe(2);
    store.dispatch(OrdersPageActions.statusChanged({ number: 'A-101', status: 'paid' }));
    expect(pending()).toBe(1);
  });

  it('selectOrderByNumber finds an order by its key, or gives undefined', () => {
    const { store } = loaded();
    expect(store.selectSignal(selectOrderByNumber('A-102'))()).toEqual(a102);
    expect(store.selectSignal(selectOrderByNumber('Z-999'))()).toBeUndefined();
  });
});
