import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { Product } from './cart.models';

export const CartPageActions = createActionGroup({
  source: 'Cart Page',
  events: {
    'Item Added': props<{ product: Product }>(),
    'Item Removed': props<{ productId: number }>(),
    'Quantity Changed': props<{ productId: number; quantity: number }>(),
    Cleared: emptyProps(),
  },
});
