import { Component, inject } from '@angular/core';

import { CartStore } from './cart-store';

@Component({
  selector: 'app-cart-panel',
  template: `
    <ul>
      @for (line of cart.lines(); track line.productId) {
        <li data-testid="line">
          {{ line.title }}
          <input
            type="number"
            [attr.data-testid]="'qty-' + line.productId"
            [value]="line.quantity"
            (change)="setQuantity(line.productId, $event)"
          />
          <button [attr.data-testid]="'remove-' + line.productId" (click)="cart.remove(line.productId)">Remove</button>
        </li>
      }
    </ul>
    @if (cart.error(); as error) {
      <p data-testid="cart-error">{{ error }}</p>
    }
    <p data-testid="count">Items: {{ cart.count() }}</p>
    <button data-testid="clear" (click)="cart.clear()">Clear cart</button>
  `,
})
export class CartPanelComponent {
  protected readonly cart = inject(CartStore);

  protected setQuantity(productId: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.cart.setQuantity(productId, Number.parseFloat(input.value));
    input.value = String(this.cart.quantityOf(productId));
  }
}
