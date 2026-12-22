import { computed, type Signal } from '@angular/core';
import { patchState, signalStoreFeature, type, withComputed, withMethods, withState } from '@ngrx/signals';

export interface PaginationState {
  page: number;
  pageSize: number;
}

export function withPagination<_>(pageSize: number) {
  return signalStoreFeature(
    { props: type<{ total: Signal<number> }>() },
    withState<PaginationState>({ page: 1, pageSize }),
    withComputed(({ total, page, pageSize }) => {
      const pageCount = computed(() => Math.max(1, Math.ceil(total() / pageSize())));
      const currentPage = computed(() => Math.min(page(), pageCount()));
      return {
        pageCount,
        currentPage,
        pageStart: computed(() => (currentPage() - 1) * pageSize()),
        hasPrevious: computed(() => currentPage() > 1),
        hasNext: computed(() => currentPage() < pageCount()),
      };
    }),
    withMethods((store) => {
      const goToPage = (page: number): void => {
        if (!Number.isFinite(page)) return;
        patchState(store, { page: Math.min(Math.max(Math.floor(page), 1), store.pageCount()) });
      };
      return {
        goToPage,
        nextPage: (): void => goToPage(store.currentPage() + 1),
        previousPage: (): void => goToPage(store.currentPage() - 1),
        setPageSize(size: number): void {
          if (!Number.isInteger(size) || size < 1) return;
          patchState(store, { pageSize: size, page: 1 });
        },
      };
    }),
  );
}

export function resetPage(): Pick<PaginationState, 'page'> {
  return { page: 1 };
}
