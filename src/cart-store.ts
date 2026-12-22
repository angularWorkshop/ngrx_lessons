import { Injectable, computed, signal } from '@angular/core';

import type { CartLine, Product } from './products';

/**
 * Корзина магазина.
 *
 * TODO: сейчас это просто открытый сигнал, и компоненты пишут в него как хотят: товар
 * добавляется второй строкой, количество уходит в минус и выше остатка на складе.
 * Закрой состояние и перенеси правила сюда, в методы. Правила — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class CartStore {
  readonly lines = signal<CartLine[]>([]);
  readonly error = signal<string | null>(null);
  readonly count = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));

  quantityOf(productId: number): number {
    return this.lines().find((line) => line.productId === productId)?.quantity ?? 0;
  }

  add(product: Product): void {}

  setQuantity(productId: number, quantity: number): void {}

  remove(productId: number): void {}

  clear(): void {}
}
