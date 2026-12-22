import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { PAYMENTS, type Payment } from './catalog-data';
import { withPagination } from './pagination.feature';

export const PAYMENTS_PAGE_SIZE = 5;

/**
 * Платежи студентов для бухгалтерии.
 *
 * TODO: та же фича пагинации, что и в каталоге. Дай ей total, покажи платежи текущей страницы,
 * а после add открывай последнюю страницу, где появился новый платёж.
 */
export const PaymentsStore = signalStore(
  { providedIn: 'root' },
  withState({ payments: PAYMENTS as Payment[] }),
  withPagination(PAYMENTS_PAGE_SIZE),
  withComputed(({ payments }) => ({
    visiblePayments: computed(() => payments()),
  })),
  withMethods((store) => ({
    add(payment: Payment): void {
      patchState(store, ({ payments }) => ({ payments: [...payments, payment] }));
    },
  })),
);
