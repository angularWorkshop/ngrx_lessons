import { Component, computed, inject, type OnInit } from '@angular/core';
import { Store } from '@ngrx/store';

import { OrderDetailsComponent } from './order-details.component';
import { OrdersPageActions } from './orders.actions';
import { ordersFeature } from './orders.feature';
import type { OrderFilter } from './orders.models';

/**
 * Страница заказов.
 *
 * TODO: страница сама знает про Store, действия и устройство состояния. Переведи её на OrdersFacade.
 */
@Component({
  selector: 'app-orders-page',
  imports: [OrderDetailsComponent],
  template: `
    <nav>
      @for (option of filters; track option) {
        <button
          type="button"
          [attr.data-filter]="option"
          [class.active]="filter() === option"
          (click)="store.dispatch(OrdersPageActions.filterChanged({ filter: option }))"
        >
          {{ option }}
        </button>
      }
    </nav>
    @if (status() === 'loading') {
      <p data-testid="loading">Loading…</p>
    }
    @if (error(); as error) {
      <p data-testid="error">{{ error }}</p>
    }
    <ul>
      @for (order of visible(); track order.id) {
        <li>
          <button
            type="button"
            [attr.data-order]="order.id"
            (click)="store.dispatch(OrdersPageActions.orderSelected({ id: order.id }))"
          >
            #{{ order.id }} {{ order.customer }}: {{ order.status }}
          </button>
        </li>
      }
    </ul>
    <app-order-details />
  `,
})
export class OrdersPageComponent implements OnInit {
  protected readonly store = inject(Store);
  protected readonly OrdersPageActions = OrdersPageActions;
  protected readonly filters: OrderFilter[] = ['all', 'new', 'paid', 'shipped', 'cancelled'];

  protected readonly orders = this.store.selectSignal(ordersFeature.selectOrders);
  protected readonly filter = this.store.selectSignal(ordersFeature.selectFilter);
  protected readonly status = this.store.selectSignal(ordersFeature.selectStatus);
  protected readonly error = this.store.selectSignal(ordersFeature.selectError);
  protected readonly visible = computed(() =>
    this.filter() === 'all' ? this.orders() : this.orders().filter((order) => order.status === this.filter()),
  );

  ngOnInit(): void {
    this.store.dispatch(OrdersPageActions.opened());
  }
}
