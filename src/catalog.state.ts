import { Injectable, inject } from '@angular/core';
import { Action, Selector, State, type StateContext } from '@ngxs/store';
import { EMPTY, type Observable, catchError, tap } from 'rxjs';

import { AddToCart, LoadCatalog } from './catalog.actions';
import { ProductsApi, type Product } from './products-api';

export type LoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

export interface CatalogStateModel {
  products: Product[];
  status: LoadStatus;
  error: string | null;
  cart: number[];
}

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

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
  load(ctx: StateContext<CatalogStateModel>): Observable<Product[]> {
    ctx.patchState({ status: 'loading', error: null });
    return this.api.getProducts().pipe(
      tap((products) => ctx.patchState({ products, status: 'loaded' })),
      catchError((error: unknown) => {
        ctx.patchState({ status: 'error', error: messageOf(error) });
        return EMPTY;
      }),
    );
  }

  @Action(AddToCart)
  addToCart(ctx: StateContext<CatalogStateModel>, action: AddToCart): Observable<void> {
    return this.api.addToCart(action.productId).pipe(
      tap(() => ctx.patchState({ cart: [...ctx.getState().cart, action.productId] })),
    );
  }
}
