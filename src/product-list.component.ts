import { Component, inject } from '@angular/core';

import { CartStore } from './cart-store';
import { PRODUCTS } from './products';

@Component({
  selector: 'app-product-list',
  template: `
    <ul>
      @for (product of products; track product.id) {
        <li>
          {{ product.title }}
          <span [attr.data-testid]="'in-cart-' + product.id">In cart: {{ cart.quantityOf(product.id) }}</span>
          <button
            [attr.data-testid]="'add-' + product.id"
            [disabled]="cart.quantityOf(product.id) >= product.stock"
            (click)="cart.add(product)"
          >
            Add to cart
          </button>
        </li>
      }
    </ul>
  `,
})
export class ProductListComponent {
  protected readonly cart = inject(CartStore);
  protected readonly products = PRODUCTS;
}
