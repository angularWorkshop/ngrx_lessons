import { Injectable, signal, type Signal } from '@angular/core';

import type { Order, OrderFilter } from './orders.models';

/**
 * Фасад фичи заказов: всё, что экранам нужно от Store, в виде сигналов и методов.
 *
 * TODO: сейчас здесь заглушки, а экраны сами ходят в Store. Свяжи фасад со Store
 * (селекторы ordersFeature, действия OrdersPageActions) так, чтобы компонентам больше ничего не было нужно.
 * Правила — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class OrdersFacade {
  readonly orders: Signal<Order[]> = signal<Order[]>([]).asReadonly();
  readonly filter: Signal<OrderFilter> = signal<OrderFilter>('all').asReadonly();
  readonly loading: Signal<boolean> = signal(false).asReadonly();
  readonly error: Signal<string | null> = signal<string | null>(null).asReadonly();
  readonly selected: Signal<Order | null> = signal<Order | null>(null).asReadonly();
  readonly cancelling: Signal<boolean> = signal(false).asReadonly();
  readonly canCancel: Signal<boolean> = signal(false).asReadonly();

  open(): void {}

  setFilter(filter: OrderFilter): void {}

  select(id: number | null): void {}

  cancel(id: number): void {}
}
