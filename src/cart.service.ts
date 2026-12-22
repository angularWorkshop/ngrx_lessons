import { Injectable, computed, signal } from '@angular/core';

import { PROMO_CODES, type CartLine, type Course } from './courses';

/**
 * Старый стор корзины на сервисе с сигналами, как в S02. Его логику переносят в CartStore.
 * После переезда приложение его не использует. Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<CartLine[]>([]);
  private readonly _promoCode = signal<string | null>(null);
  private readonly _promoError = signal<string | null>(null);

  readonly items = this._items.asReadonly();
  readonly promoCode = this._promoCode.asReadonly();
  readonly promoError = this._promoError.asReadonly();

  readonly count = computed(() => this._items().reduce((sum, line) => sum + line.seats, 0));
  readonly subtotal = computed(() => this._items().reduce((sum, line) => sum + line.price * line.seats, 0));
  readonly discount = computed(() => {
    const code = this._promoCode();
    const percent = code ? (PROMO_CODES[code] ?? 0) : 0;
    return Math.round((this.subtotal() * percent) / 100);
  });
  readonly total = computed(() => this.subtotal() - this.discount());

  add(course: Course): void {
    this._items.update((items) =>
      items.some((line) => line.courseId === course.id)
        ? items.map((line) => (line.courseId === course.id ? { ...line, seats: line.seats + 1 } : line))
        : [...items, { courseId: course.id, title: course.title, price: course.price, seats: 1 }],
    );
  }

  setSeats(courseId: number, seats: number): void {
    this._items.update((items) =>
      seats <= 0
        ? items.filter((line) => line.courseId !== courseId)
        : items.map((line) => (line.courseId === courseId ? { ...line, seats } : line)),
    );
  }

  remove(courseId: number): void {
    this._items.update((items) => items.filter((line) => line.courseId !== courseId));
  }

  applyPromo(code: string): void {
    const normalized = code.trim().toUpperCase();
    if (normalized in PROMO_CODES) {
      this._promoCode.set(normalized);
      this._promoError.set(null);
    } else {
      this._promoError.set(`Unknown promo code: ${normalized}`);
    }
  }

  clear(): void {
    this._items.set([]);
    this._promoCode.set(null);
    this._promoError.set(null);
  }
}
