import { Component, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { OrdersPageActions } from './orders.actions';
import { ordersFeature } from './orders.feature';

/**
 * Карточка выбранного заказа.
 *
 * TODO: карточка тоже ходит в Store и сама решает, можно ли отменить заказ. Переведи её на OrdersFacade.
 */
@Component({
  selector: 'app-order-details',
  template: `
    @if (order(); as order) {
      <section data-testid="details">
        <h2>Order #{{ order.id }}</h2>
        <p>{{ order.customer }}, {{ order.total }} USD, {{ order.status }}</p>
        @if (cancelling()) {
          <p data-testid="cancelling">Cancelling…</p>
        }
        @if (canCancel()) {
          <button type="button" data-testid="cancel" (click)="cancel(order.id)">Cancel order</button>
        }
      </section>
    } @else {
      <p data-testid="empty">Select an order</p>
    }
  `,
})
export class OrderDetailsComponent {
  private readonly store = inject(Store);

  protected readonly order = this.store.selectSignal(ordersFeature.selectSelectedOrder);
  protected readonly cancelling = this.store.selectSignal(ordersFeature.selectCancelling);
  protected readonly canCancel = computed(() => {
    const order = this.order();
    return order !== null && order.status !== 'shipped' && order.status !== 'cancelled';
  });

  protected cancel(id: number): void {
    this.store.dispatch(OrdersPageActions.cancelClicked({ id }));
  }
}
