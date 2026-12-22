import { signal } from '@angular/core';
import { Subject, type Observable } from 'rxjs';

import { OrdersApi } from '../../src/orders-api';
import type { OrdersFacade } from '../../src/orders.facade';
import type { Order, OrderFilter } from '../../src/orders.models';

/** Fake OrdersApi: every call returns a Subject the test answers through. */
export class FakeOrdersApi implements Pick<OrdersApi, 'list' | 'cancel'> {
  readonly listCalls: Subject<Order[]>[] = [];
  readonly cancelCalls: { id: number; response: Subject<Order> }[] = [];

  list(): Observable<Order[]> {
    const response = new Subject<Order[]>();
    this.listCalls.push(response);
    return response.asObservable();
  }

  cancel(id: number): Observable<Order> {
    const response = new Subject<Order>();
    this.cancelCalls.push({ id, response });
    return response.asObservable();
  }

  respondList(index: number, orders: Order[]): void {
    const call = this.listCalls[index];
    if (!call) throw new Error(`The API got ${this.listCalls.length} list() call(s), the test expected call #${index + 1}`);
    call.next(orders);
    call.complete();
  }

  failList(index: number, error: Error): void {
    const call = this.listCalls[index];
    if (!call) throw new Error(`The API got ${this.listCalls.length} list() call(s), the test expected call #${index + 1}`);
    call.error(error);
  }

  respondCancel(index: number, order: Order): void {
    const call = this.cancelCalls[index];
    if (!call) throw new Error(`The API got ${this.cancelCalls.length} cancel() call(s), the test expected call #${index + 1}`);
    call.response.next(order);
    call.response.complete();
  }

  failCancel(index: number, error: Error): void {
    const call = this.cancelCalls[index];
    if (!call) throw new Error(`The API got ${this.cancelCalls.length} cancel() call(s), the test expected call #${index + 1}`);
    call.response.error(error);
  }
}

type PublicFacade = { [K in keyof OrdersFacade]: OrdersFacade[K] };

/** Fake OrdersFacade for component tests: writable signals and spies, no Store at all. */
export class FakeOrdersFacade implements PublicFacade {
  readonly orders = signal<Order[]>([]);
  readonly filter = signal<OrderFilter>('all');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly selected = signal<Order | null>(null);
  readonly cancelling = signal(false);
  readonly canCancel = signal(false);

  readonly open = vi.fn<() => void>();
  readonly setFilter = vi.fn<(filter: OrderFilter) => void>();
  readonly select = vi.fn<(id: number | null) => void>();
  readonly cancel = vi.fn<(id: number) => void>();
}

export const ORDERS: Order[] = [
  { id: 101, customer: 'Anna Petrova', total: 120, status: 'new' },
  { id: 102, customer: 'Ivan Sokolov', total: 45, status: 'paid' },
  { id: 103, customer: 'Maria Ivanova', total: 310, status: 'shipped' },
  { id: 104, customer: 'Oleg Smirnov', total: 80, status: 'paid' },
];
