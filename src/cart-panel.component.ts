import { Component, inject } from '@angular/core';

import { CartStore } from './cart-store';

/**
 * Корзина справа.
 *
 * TODO: компонент сам правит строки корзины. Пусть он только читает стор и вызывает его методы.
 */
@Component({
  selector: 'app-cart-panel',
  template: `
    <ul>
      @for (line of cart.lines(); track $index) {
        <li data-testid="line">
          {{ line.title }}
          <input
            type="number"
            [attr.data-testid]="'qty-' + line.productId"
            [value]="line.quantity"
            (change)="setQuantity(line.productId, $event)"
          />
          <button [attr.data-testid]="'remove-' + line.productId" (click)="remove(line.productId)">Remove</button>
        </li>
      }
    </ul>
    @if (cart.error(); as error) {
      <p data-testid="cart-error">{{ error }}</p>
    }
    <p data-testid="count">Items: {{ cart.count() }}</p>
    <button data-testid="clear" (click)="cart.lines.set([])">Clear cart</button>
  `,
})
export class CartPanelComponent {
  protected readonly cart = inject(CartStore);

  protected setQuantity(productId: number, event: Event): void {
    const quantity = Number((event.target as HTMLInputElement).value);
    this.cart.lines.update((lines) => lines.map((line) => (line.productId === productId ? { ...line, quantity } : line)));
  }

  protected remove(productId: number): void {
    this.cart.lines.update((lines) => lines.filter((line) => line.productId !== productId));
  }
}
