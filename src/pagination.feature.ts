import { computed } from '@angular/core';
import { signalStoreFeature, withComputed, withMethods, withState } from '@ngrx/signals';

export interface PaginationState {
  page: number;
  pageSize: number;
}

/*
 * Фича «пагинация» для любого стора, где есть вычисляемое total — сколько всего элементов в списке.
 *
 * TODO: сейчас вычисления и методы — заглушки, а требование к стору не записано.
 * Правила — в задании к уроку. Неиспользуемый параметр типа <_> не убирай: зачем он, сказано в теории.
 */
export function withPagination<_>(pageSize: number) {
  return signalStoreFeature(
    withState<PaginationState>({ page: 1, pageSize }),
    withComputed(() => ({
      pageCount: computed(() => 1),
      currentPage: computed(() => 1),
      pageStart: computed(() => 0),
      hasPrevious: computed(() => false),
      hasNext: computed(() => false),
    })),
    withMethods(() => ({
      goToPage(page: number): void {},
      nextPage(): void {},
      previousPage(): void {},
      setPageSize(size: number): void {},
    })),
  );
}

export function resetPage(): Pick<PaginationState, 'page'> {
  return { page: 1 };
}
