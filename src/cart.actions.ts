import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { Product } from './cart.models';

/**
 * Действия страницы корзины.
 *
 * TODO: каждое действие здесь должно описывать то, что сделал пользователь.
 */
export const CartPageActions = createActionGroup({
  source: 'Cart Page',
  events: {
    'Item Added': props<{ product: Product }>(),
    'Item Removed': props<{ productId: number }>(),
    'Quantity Changed': props<{ productId: number; quantity: number }>(),
    Cleared: emptyProps(),
    'Total Recalculated': emptyProps(),
  },
});
