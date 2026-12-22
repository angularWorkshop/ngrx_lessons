import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import { provideState, provideStore } from '@ngrx/store';

import { OrderDetailsComponent } from '../../src/order-details.component';
import { OrdersApi } from '../../src/orders-api';
import * as ordersEffects from '../../src/orders.effects';
import { OrdersFacade } from '../../src/orders.facade';
import { ordersFeature } from '../../src/orders.feature';
import { OrdersPageComponent } from '../../src/orders-page.component';
import { FakeOrdersApi, FakeOrdersFacade, ORDERS } from './fakes';

// Only the fake facade is provided here, no Store: a component that injects Store fails with NG0201: No provider found for `Store`.
function render<T>(component: Type<T>) {
  const facade = new FakeOrdersFacade();
  TestBed.configureTestingModule({ providers: [{ provide: OrdersFacade, useValue: facade }] });
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const text = (selector: string) => el.querySelector(selector)?.textContent?.trim().replace(/\s+/g, ' ') ?? null;
  return { facade, fixture, el, text };
}

describe('OrdersPageComponent with a fake facade', () => {
  it('calls open() once on start and shows Loading… and the error from the facade', () => {
    const { facade, fixture, text } = render(OrdersPageComponent);
    expect(facade.open).toHaveBeenCalledTimes(1);
    expect(text('[data-testid="loading"]')).toBeNull();
    facade.loading.set(true);
    fixture.detectChanges();
    expect(text('[data-testid="loading"]')).toBe('Loading…');
    facade.loading.set(false);
    facade.error.set('Server unavailable');
    fixture.detectChanges();
    expect(text('[data-testid="loading"]')).toBeNull();
    expect(text('[data-testid="error"]')).toBe('Server unavailable');
    expect(facade.open).toHaveBeenCalledTimes(1);
  });

  it('shows orders() as they are and passes clicks to setFilter and select', () => {
    const { facade, fixture, el } = render(OrdersPageComponent);
    facade.orders.set([ORDERS[1]!, ORDERS[3]!]);
    facade.filter.set('paid');
    fixture.detectChanges();
    const rows = [...el.querySelectorAll('[data-order]')].map((row) => row.textContent?.trim().replace(/\s+/g, ' '));
    expect(rows).toEqual(['#102 Ivan Sokolov: paid', '#104 Oleg Smirnov: paid']);
    expect(el.querySelector('[data-filter="paid"]')?.classList.contains('active')).toBe(true);
    (el.querySelector('[data-filter="shipped"]') as HTMLButtonElement).click();
    (el.querySelector('[data-order="104"]') as HTMLButtonElement).click();
    expect(facade.setFilter).toHaveBeenCalledWith('shipped');
    expect(facade.select).toHaveBeenCalledWith(104);
  });
});

describe('OrderDetailsComponent with a fake facade', () => {
  it('without a selected order shows Select an order', () => {
    const { text } = render(OrderDetailsComponent);
    expect(text('[data-testid="empty"]')).toBe('Select an order');
    expect(text('[data-testid="details"]')).toBeNull();
  });

  it('shows the selected order; the Cancel order button follows canCancel(), not the status', () => {
    const { facade, fixture, el, text } = render(OrderDetailsComponent);
    facade.selected.set(ORDERS[0]!);
    facade.canCancel.set(false);
    fixture.detectChanges();
    expect(text('[data-testid="details"] h2')).toBe('Order #101');
    expect(text('[data-testid="details"] p')).toBe('Anna Petrova, 120 USD, new');
    expect(el.querySelector('[data-testid="cancel"]')).toBeNull();
    facade.selected.set(ORDERS[2]!);
    facade.canCancel.set(true);
    fixture.detectChanges();
    (el.querySelector('[data-testid="cancel"]') as HTMLButtonElement).click();
    expect(facade.cancel).toHaveBeenCalledWith(103);
  });

  it('shows Cancelling… while cancelling() is true', () => {
    const { facade, fixture, text } = render(OrderDetailsComponent);
    facade.selected.set(ORDERS[0]!);
    facade.cancelling.set(true);
    fixture.detectChanges();
    expect(text('[data-testid="cancelling"]')).toBe('Cancelling…');
  });
});

describe('the whole page on the real facade and Store', () => {
  it('load, select, cancel: the row and the details show the cancelled order', () => {
    const api = new FakeOrdersApi();
    TestBed.configureTestingModule({
      providers: [provideStore(), provideState(ordersFeature), provideEffects(ordersEffects), { provide: OrdersApi, useValue: api }],
    });
    const fixture = TestBed.createComponent(OrdersPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    api.respondList(0, ORDERS);
    fixture.detectChanges();
    (el.querySelector('[data-order="102"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    (el.querySelector('[data-testid="cancel"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="cancelling"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="cancel"]')).toBeNull();
    api.respondCancel(0, { ...ORDERS[1]!, status: 'cancelled' });
    fixture.detectChanges();
    expect(el.querySelector('[data-order="102"]')?.textContent?.trim()).toBe('#102 Ivan Sokolov: cancelled');
    expect(el.querySelector('[data-testid="cancelling"]')).toBeNull();
  });
});
