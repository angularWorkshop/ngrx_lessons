import { Component, inject } from '@angular/core';

import { CartStore } from './cart-store';

@Component({
  selector: 'app-cart-page',
  template: `
    <ul>
      @for (line of store.items(); track line.courseId) {
        <li>
          <span data-testid="line">{{ line.title }} × {{ line.seats }}</span>
          <button type="button" (click)="store.remove(line.courseId)">Remove</button>
        </li>
      }
    </ul>
    <input #code aria-label="Promo code" />
    <button type="button" (click)="store.applyPromo(code.value)">Apply</button>
    @if (store.promoError(); as error) {
      <p data-testid="promo-error">{{ error }}</p>
    }
    <p data-testid="count">Seats: {{ store.count() }}</p>
    <p data-testid="total">Total: {{ store.total() }}</p>
  `,
})
export class CartPageComponent {
  protected readonly store = inject(CartStore);
}
