import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { CartPageActions } from './cart.actions';
import type { CartItem } from './cart.models';

export interface CartState {
  items: CartItem[];
}

export const initialCartState: CartState = { items: [] };

export const cartFeature = createFeature({
  name: 'cart',
  reducer: createReducer(
    initialCartState,
    on(CartPageActions.itemAdded, (state, { product }) => {
      const existing = state.items.find((item) => item.productId === product.id);
      if (!existing) {
        const item: CartItem = { productId: product.id, title: product.title, price: product.price, quantity: 1 };
        return { ...state, items: [...state.items, item] };
      }
      return {
        ...state,
        items: state.items.map((item) => (item === existing ? { ...item, quantity: item.quantity + 1 } : item)),
      };
    }),
    on(CartPageActions.itemRemoved, (state, { productId }) => ({
      ...state,
      items: state.items.filter((item) => item.productId !== productId),
    })),
    on(CartPageActions.quantityChanged, (state, { productId, quantity }) => ({
      ...state,
      items:
        quantity <= 0
          ? state.items.filter((item) => item.productId !== productId)
          : state.items.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
    })),
    on(CartPageActions.cleared, (state) => ({ ...state, items: [] })),
  ),
  extraSelectors: ({ selectItems }) => ({
    selectTotal: createSelector(selectItems, (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0)),
    selectCount: createSelector(selectItems, (items) => items.reduce((sum, item) => sum + item.quantity, 0)),
  }),
});
