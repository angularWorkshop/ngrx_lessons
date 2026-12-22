import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { PAYMENTS, type Payment } from './catalog-data';
import { withPagination } from './pagination.feature';

export const PAYMENTS_PAGE_SIZE = 5;

export const PaymentsStore = signalStore(
  { providedIn: 'root' },
  withState({ payments: PAYMENTS as Payment[] }),
  withComputed(({ payments }) => ({
    total: computed(() => payments().length),
  })),
  withPagination(PAYMENTS_PAGE_SIZE),
  withComputed(({ payments, pageStart, pageSize }) => ({
    visiblePayments: computed(() => payments().slice(pageStart(), pageStart() + pageSize())),
  })),
  withMethods((store) => ({
    add(payment: Payment): void {
      patchState(store, ({ payments }) => ({ payments: [...payments, payment] }));
      store.goToPage(store.pageCount());
    },
  })),
);
