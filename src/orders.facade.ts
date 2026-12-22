import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { OrdersPageActions } from './orders.actions';
import { ordersFeature } from './orders.feature';
import type { OrderFilter } from './orders.models';

@Injectable({ providedIn: 'root' })
export class OrdersFacade {
  private readonly store = inject(Store);

  readonly orders = this.store.selectSignal(ordersFeature.selectVisibleOrders);
  readonly filter = this.store.selectSignal(ordersFeature.selectFilter);
  readonly loading = this.store.selectSignal(ordersFeature.selectLoading);
  readonly error = this.store.selectSignal(ordersFeature.selectError);
  readonly selected = this.store.selectSignal(ordersFeature.selectSelectedOrder);
  readonly cancelling = this.store.selectSignal(ordersFeature.selectCancelling);
  readonly canCancel = this.store.selectSignal(ordersFeature.selectCanCancel);

  open(): void {
    this.store.dispatch(OrdersPageActions.opened());
  }

  setFilter(filter: OrderFilter): void {
    this.store.dispatch(OrdersPageActions.filterChanged({ filter }));
  }

  select(id: number | null): void {
    this.store.dispatch(OrdersPageActions.orderSelected({ id }));
  }

  cancel(id: number): void {
    this.store.dispatch(OrdersPageActions.cancelClicked({ id }));
  }
}
