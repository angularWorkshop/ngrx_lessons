import { signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import type { CartLine, Course } from './courses';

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

/**
 * Корзина на SignalStore.
 *
 * TODO: перенеси сюда корзину из src/cart.service.ts. Наружу стор отдаёт то же, что и сервис:
 * сигналы items, promoCode, promoError, вычисляемые count, subtotal, discount, total
 * и методы add, setSeats, remove, applyPromo, clear. Сейчас здесь только заглушки нужной формы.
 * Правила — в задании к уроку.
 */
export const CartStore = signalStore(
  withState(initialCartState),
  withComputed(() => ({
    count: () => 0,
    subtotal: () => 0,
    discount: () => 0,
    total: () => 0,
  })),
  withMethods(() => ({
    add(course: Course): void {},
    setSeats(courseId: number, seats: number): void {},
    remove(courseId: number): void {},
    applyPromo(code: string): void {},
    clear(): void {},
  })),
);
