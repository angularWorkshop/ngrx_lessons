import { Injectable, computed, signal } from '@angular/core';

import { PRODUCTS, type CartLine, type Product } from './products';

@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly _lines = signal<CartLine[]>([]);
  private readonly _error = signal<string | null>(null);

  readonly lines = this._lines.asReadonly();
  readonly error = this._error.asReadonly();
  readonly count = computed(() => this._lines().reduce((sum, line) => sum + line.quantity, 0));

  quantityOf(productId: number): number {
    return this._lines().find((line) => line.productId === productId)?.quantity ?? 0;
  }

  add(product: Product): void {
    const current = this.quantityOf(product.id);
    if (current >= product.stock) {
      this._error.set(`Only ${product.stock} left in stock`);
      return;
    }
    this._error.set(null);
    this._lines.update((lines) =>
      current === 0
        ? [...lines, { productId: product.id, title: product.title, quantity: 1 }]
        : lines.map((line) => (line.productId === product.id ? { ...line, quantity: current + 1 } : line)),
    );
  }

  setQuantity(productId: number, quantity: number): void {
    if (Number.isNaN(quantity) || !this.quantityOf(productId)) return;
    const wanted = Math.floor(quantity);
    if (wanted <= 0) {
      this.remove(productId);
      return;
    }
    const stock = PRODUCTS.find((product) => product.id === productId)?.stock ?? 0;
    const next = Math.min(wanted, stock);
    this._error.set(wanted > stock ? `Only ${stock} left in stock` : null);
    this._lines.update((lines) => lines.map((line) => (line.productId === productId ? { ...line, quantity: next } : line)));
  }

  remove(productId: number): void {
    this._error.set(null);
    this._lines.update((lines) => lines.filter((line) => line.productId !== productId));
  }

  clear(): void {
    this._error.set(null);
    this._lines.set([]);
  }
}
