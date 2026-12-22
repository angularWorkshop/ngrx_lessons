import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import { ScannedActionsSubject, provideState, provideStore, type Action } from '@ngrx/store';

import { OrdersApi } from '../../src/orders-api';
import * as ordersEffects from '../../src/orders.effects';
import { OrdersFacade } from '../../src/orders.facade';
import { ordersFeature } from '../../src/orders.feature';
import { FakeOrdersApi, ORDERS } from './fakes';

function setup() {
  const api = new FakeOrdersApi();
  TestBed.configureTestingModule({
    providers: [provideStore(), provideState(ordersFeature), provideEffects(ordersEffects), { provide: OrdersApi, useValue: api }],
  });
  const actions: Action[] = [];
  TestBed.inject(ScannedActionsSubject).subscribe((action) => {
    if (action.type.startsWith('[')) actions.push(action);
  });
  return { api, actions, facade: TestBed.inject(OrdersFacade) };
}

function opened() {
  const ctx = setup();
  ctx.facade.open();
  ctx.api.respondList(0, ORDERS);
  ctx.actions.length = 0;
  return ctx;
}

const ids = (facade: OrdersFacade) => facade.orders().map((order) => order.id);

describe('OrdersFacade on top of the real Store', () => {
  it('open() starts loading through the effect, the list arrives in orders()', () => {
    const { api, facade } = setup();
    expect(facade.orders()).toEqual([]);
    expect(facade.loading()).toBe(false);
    facade.open();
    expect(facade.loading()).toBe(true);
    expect(api.listCalls).toHaveLength(1);
    api.respondList(0, ORDERS);
    expect(ids(facade)).toEqual([101, 102, 103, 104]);
    expect(facade.loading()).toBe(false);
  });

  it('a failed load shows up in error()', () => {
    const { api, facade } = setup();
    facade.open();
    api.failList(0, new Error('Server unavailable'));
    expect(facade.error()).toBe('Server unavailable');
    expect(facade.loading()).toBe(false);
  });

  it('setFilter(filter) changes filter() and orders() shows only matching orders', () => {
    const { facade } = opened();
    facade.setFilter('paid');
    expect(facade.filter()).toBe('paid');
    expect(ids(facade)).toEqual([102, 104]);
    facade.setFilter('all');
    expect(ids(facade)).toEqual([101, 102, 103, 104]);
  });

  it('select(id) puts the order into selected(), canCancel() follows the order status', () => {
    const { facade } = opened();
    expect(facade.selected()).toBeNull();
    facade.select(102);
    expect(facade.selected()?.customer).toBe('Ivan Sokolov');
    expect(facade.canCancel()).toBe(true);
    facade.select(103);
    expect(facade.canCancel()).toBe(false);
    facade.select(null);
    expect(facade.selected()).toBeNull();
  });

  it('cancel(id) runs the cancel request: cancelling() while it runs, the new status after the answer', () => {
    const { api, facade } = opened();
    facade.select(101);
    facade.cancel(101);
    expect(api.cancelCalls.map((call) => call.id)).toEqual([101]);
    expect(facade.cancelling()).toBe(true);
    expect(facade.canCancel()).toBe(false);
    api.respondCancel(0, { ...ORDERS[0]!, status: 'cancelled' });
    expect(facade.cancelling()).toBe(false);
    expect(facade.selected()?.status).toBe('cancelled');
    expect(facade.canCancel()).toBe(false);
  });

  it('a failed cancel shows the error and lets the user try again', () => {
    const { api, facade } = opened();
    facade.select(102);
    facade.cancel(102);
    api.failCancel(0, new Error('Order already packed'));
    expect(facade.error()).toBe('Order already packed');
    expect(facade.cancelling()).toBe(false);
    expect(facade.canCancel()).toBe(true);
  });

  it('every method sends exactly one [Orders Page] action and nothing else', () => {
    const { actions, facade } = opened();
    facade.setFilter('new');
    facade.select(101);
    facade.cancel(101);
    facade.open();
    expect(actions).toEqual([
      { type: '[Orders Page] Filter Changed', filter: 'new' },
      { type: '[Orders Page] Order Selected', id: 101 },
      { type: '[Orders Page] Cancel Clicked', id: 101 },
      { type: '[Orders Page] Opened' },
    ]);
  });

  it('the signals it gives out are read-only and stay live after later changes', () => {
    const { api, facade } = setup();
    const orders = facade.orders;
    expect('set' in orders).toBe(false);
    facade.open();
    api.respondList(0, ORDERS);
    expect(orders().map((order) => order.id)).toEqual([101, 102, 103, 104]);
  });
});
