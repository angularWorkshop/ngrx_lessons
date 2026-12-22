import { Component, inject, type OnInit } from '@angular/core';

import { OrderDetailsComponent } from './order-details.component';
import type { OrderFilter } from './orders.models';
import { OrdersFacade } from './orders.facade';

@Component({
  selector: 'app-orders-page',
  imports: [OrderDetailsComponent],
  template: `
    <nav>
      @for (option of filters; track option) {
        <button
          type="button"
          [attr.data-filter]="option"
          [class.active]="facade.filter() === option"
          (click)="facade.setFilter(option)"
        >
          {{ option }}
        </button>
      }
    </nav>
    @if (facade.loading()) {
      <p data-testid="loading">Loading…</p>
    }
    @if (facade.error(); as error) {
      <p data-testid="error">{{ error }}</p>
    }
    <ul>
      @for (order of facade.orders(); track order.id) {
        <li>
          <button type="button" [attr.data-order]="order.id" (click)="facade.select(order.id)">
            #{{ order.id }} {{ order.customer }}: {{ order.status }}
          </button>
        </li>
      }
    </ul>
    <app-order-details />
  `,
})
export class OrdersPageComponent implements OnInit {
  protected readonly facade = inject(OrdersFacade);
  protected readonly filters: OrderFilter[] = ['all', 'new', 'paid', 'shipped', 'cancelled'];

  ngOnInit(): void {
    this.facade.open();
  }
}
