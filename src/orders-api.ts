import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';

import type { Order } from './orders.models';

const ORDERS: Order[] = [
  { id: 101, customer: 'Anna Petrova', total: 120, status: 'new' },
  { id: 102, customer: 'Ivan Sokolov', total: 45, status: 'paid' },
  { id: 103, customer: 'Maria Ivanova', total: 310, status: 'shipped' },
  { id: 104, customer: 'Oleg Smirnov', total: 80, status: 'paid' },
];

/**
 * API заказов. Сервера в StackBlitz нет, поэтому ответ собирается здесь же, с задержкой как у сети.
 * В тестах вместо него ненастоящий API, которому тест сам говорит, когда и чем ответить.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class OrdersApi {
  list(): Observable<Order[]> {
    return of(ORDERS).pipe(delay(500));
  }

  cancel(id: number): Observable<Order> {
    const order = ORDERS.find((item) => item.id === id);
    if (!order) return throwError(() => new Error(`Order ${id} not found`));
    return of({ ...order, status: 'cancelled' as const }).pipe(delay(400));
  }
}
