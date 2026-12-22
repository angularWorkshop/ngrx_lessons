import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { CartPageActions } from './cart.actions';
import type { CartItem } from './cart.models';

/**
 * Фича «корзина».
 *
 * TODO: корзина вроде работает, но в Store время от времени падает TypeError, кнопки перестают
 * реагировать, а итог отстаёт от списка. Найди, где редьюсер меняет старое состояние и где
 * в состоянии лежит то, что можно посчитать. Правила — в задании.
 */
export interface CartState {
  items: CartItem[];
  total: number;
}

export const initialCartState: CartState = { items: [], total: 0 };

export const cartFeature = createFeature({
  name: 'cart',
  reducer: createReducer(
    initialCartState,
    on(CartPageActions.itemAdded, (state, { product }) => {
      const existing = state.items.find((item) => item.productId === product.id);
      if (existing) {
        existing.quantity += 1;
        return { ...state };
      }
      const item: CartItem = { productId: product.id, title: product.title, price: product.price, quantity: 1 };
      return { ...state, items: [...state.items, item] };
    }),
    on(CartPageActions.itemRemoved, (state, { productId }) => {
      const index = state.items.findIndex((item) => item.productId === productId);
      if (index >= 0) state.items.splice(index, 1);
      return { ...state, items: state.items };
    }),
    on(CartPageActions.quantityChanged, (state, { productId, quantity }) => ({
      ...state,
      items:
        quantity <= 0
          ? state.items.filter((item) => item.productId !== productId)
          : state.items.map((item) => {
              if (item.productId === productId) item.quantity = quantity;
              return item;
            }),
    })),
    on(CartPageActions.cleared, (state) => ({ ...state, items: [], total: 0 })),
    on(CartPageActions.totalRecalculated, (state) => ({
      ...state,
      total: state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    })),
  ),
  extraSelectors: ({ selectItems }) => ({
    selectCount: createSelector(selectItems, (items) => items.reduce((sum, item) => sum + item.quantity, 0)),
  }),
});
