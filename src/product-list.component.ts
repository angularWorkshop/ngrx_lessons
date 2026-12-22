import { Component, inject } from '@angular/core';

import { CartStore } from './cart-store';
import { PRODUCTS, type Product } from './products';

/**
 * Витрина.
 *
 * TODO: компонент сам пишет в корзину. Пусть он только читает стор и вызывает его методы.
 */
@Component({
  selector: 'app-product-list',
  template: `
    <ul>
      @for (product of products; track product.id) {
        <li>
          {{ product.title }}
          <span [attr.data-testid]="'in-cart-' + product.id">In cart: {{ cart.quantityOf(product.id) }}</span>
          <button [attr.data-testid]="'add-' + product.id" (click)="add(product)">Add to cart</button>
        </li>
      }
    </ul>
  `,
})
export class ProductListComponent {
  protected readonly cart = inject(CartStore);
  protected readonly products = PRODUCTS;

  protected add(product: Product): void {
    this.cart.lines.update((lines) => [...lines, { productId: product.id, title: product.title, quantity: 1 }]);
  }
}
