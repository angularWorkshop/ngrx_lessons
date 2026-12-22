import { Injectable, inject } from '@angular/core';
import { Action, Selector, State, type StateContext } from '@ngxs/store';

import { LoadCatalog } from './catalog.actions';
import { ProductsApi, type Product } from './products-api';

export type LoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

export interface CatalogStateModel {
  products: Product[];
  status: LoadStatus;
  error: string | null;
  cart: number[];
}

/**
 * Состояние каталога и корзины.
 *
 * TODO: загрузка подписывается на API внутри обработчика, поэтому NGXS не знает, когда она закончилась,
 * а ошибка запроса теряется и статус навсегда остаётся «loading». Обработчика AddToCart нет.
 * Сделай оба действия асинхронными по правилам из задания.
 */
@State<CatalogStateModel>({
  name: 'catalog',
  defaults: { products: [], status: 'idle', error: null, cart: [] },
})
@Injectable()
export class CatalogState {
  private readonly api = inject(ProductsApi);

  @Selector()
  static products(state: CatalogStateModel): Product[] {
    return state.products;
  }

  @Selector()
  static status(state: CatalogStateModel): LoadStatus {
    return state.status;
  }

  @Selector()
  static error(state: CatalogStateModel): string | null {
    return state.error;
  }

  @Selector()
  static cartCount(state: CatalogStateModel): number {
    return state.cart.length;
  }

  @Action(LoadCatalog)
  load(ctx: StateContext<CatalogStateModel>): void {
    ctx.patchState({ status: 'loading' });
    this.api.getProducts().subscribe((products) => ctx.patchState({ products, status: 'loaded' }));
  }
}
