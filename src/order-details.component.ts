import { Component, inject } from '@angular/core';

import { OrdersFacade } from './orders.facade';

@Component({
  selector: 'app-order-details',
  template: `
    @if (facade.selected(); as order) {
      <section data-testid="details">
        <h2>Order #{{ order.id }}</h2>
        <p>{{ order.customer }}, {{ order.total }} USD, {{ order.status }}</p>
        @if (facade.cancelling()) {
          <p data-testid="cancelling">Cancelling…</p>
        }
        @if (facade.canCancel()) {
          <button type="button" data-testid="cancel" (click)="facade.cancel(order.id)">Cancel order</button>
        }
      </section>
    } @else {
      <p data-testid="empty">Select an order</p>
    }
  `,
})
export class OrderDetailsComponent {
  protected readonly facade = inject(OrdersFacade);
}
