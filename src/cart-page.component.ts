import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { CartPageActions } from './cart.actions';
import { cartFeature } from './cart.feature';
import { PRODUCTS, type CartItem, type Product } from './cart.models';

/**
 * Страница корзины.
 *
 * TODO: проверь, сколько действий уходит в Store на один клик и описывает ли каждое из них
 * то, что сделал пользователь.
 */
@Component({
  selector: 'app-cart-page',
  template: `
    <section>
      @for (product of products; track product.id) {
        <button type="button" (click)="add(product)">Add {{ product.title }}</button>
      }
    </section>
    <ul>
      @for (item of items(); track item.productId) {
        <li>
          <span data-testid="cart-item">{{ item.title }} × {{ item.quantity }}</span>
          <button type="button" (click)="increment(item)">+1</button>
          <button type="button" (click)="remove(item)">Remove</button>
        </li>
      }
    </ul>
    <p data-testid="total">Total: {{ total() }}</p>
    <button type="button" (click)="clear()">Clear cart</button>
  `,
})
export class CartPageComponent {
  private readonly store = inject(Store);

  protected readonly products = PRODUCTS;
  protected readonly items = this.store.selectSignal(cartFeature.selectItems);
  protected readonly total = this.store.selectSignal(cartFeature.selectTotal);

  add(product: Product): void {
    this.store.dispatch(CartPageActions.itemAdded({ product }));
    this.store.dispatch(CartPageActions.totalRecalculated());
  }

  increment(item: CartItem): void {
    this.store.dispatch(CartPageActions.quantityChanged({ productId: item.productId, quantity: item.quantity + 1 }));
    this.store.dispatch(CartPageActions.totalRecalculated());
  }

  remove(item: CartItem): void {
    this.store.dispatch(CartPageActions.itemRemoved({ productId: item.productId }));
    this.store.dispatch(CartPageActions.totalRecalculated());
  }

  clear(): void {
    for (const item of this.items()) {
      this.store.dispatch(CartPageActions.itemRemoved({ productId: item.productId }));
    }
    this.store.dispatch(CartPageActions.totalRecalculated());
  }
}
