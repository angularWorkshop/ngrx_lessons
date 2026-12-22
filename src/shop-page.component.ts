import { Component } from '@angular/core';

import { CartPanelComponent } from './cart-panel.component';
import { ProductListComponent } from './product-list.component';

/**
 * Страница магазина: витрина и корзина рядом. Этот файл менять не нужно.
 */
@Component({
  selector: 'app-shop-page',
  imports: [ProductListComponent, CartPanelComponent],
  template: `
    <app-product-list />
    <app-cart-panel />
  `,
})
export class ShopPageComponent {}
