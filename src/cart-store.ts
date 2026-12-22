import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { PROMO_CODES, type CartLine, type Course } from './courses';

export interface CartState {
  items: CartLine[];
  promoCode: string | null;
  promoError: string | null;
}

export const initialCartState: CartState = {
  items: [],
  promoCode: null,
  promoError: null,
};

export const CartStore = signalStore(
  { providedIn: 'root' },
  withState(initialCartState),
  withComputed(({ items, promoCode }) => {
    const subtotal = () => items().reduce((sum, line) => sum + line.price * line.seats, 0);
    const discount = () => {
      const code = promoCode();
      const percent = code ? (PROMO_CODES[code] ?? 0) : 0;
      return Math.round((subtotal() * percent) / 100);
    };
    return {
      count: () => items().reduce((sum, line) => sum + line.seats, 0),
      subtotal,
      discount,
      total: () => subtotal() - discount(),
    };
  }),
  withMethods((store) => ({
    add(course: Course): void {
      patchState(store, ({ items }) => ({
        items: items.some((line) => line.courseId === course.id)
          ? items.map((line) => (line.courseId === course.id ? { ...line, seats: line.seats + 1 } : line))
          : [...items, { courseId: course.id, title: course.title, price: course.price, seats: 1 }],
      }));
    },
    setSeats(courseId: number, seats: number): void {
      patchState(store, ({ items }) => ({
        items:
          seats <= 0
            ? items.filter((line) => line.courseId !== courseId)
            : items.map((line) => (line.courseId === courseId ? { ...line, seats } : line)),
      }));
    },
    remove(courseId: number): void {
      patchState(store, ({ items }) => ({ items: items.filter((line) => line.courseId !== courseId) }));
    },
    applyPromo(code: string): void {
      const normalized = code.trim().toUpperCase();
      if (normalized in PROMO_CODES) patchState(store, { promoCode: normalized, promoError: null });
      else patchState(store, { promoError: `Unknown promo code: ${normalized}` });
    },
    clear(): void {
      patchState(store, initialCartState);
    },
  })),
);
