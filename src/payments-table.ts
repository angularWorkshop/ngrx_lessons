import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { PAGE_SIZE, PAYMENTS, type Payment } from './payments';

export type SortColumn = 'date' | 'amount';
export type SortDir = 'asc' | 'desc';

function compare(a: Payment, b: Payment, column: SortColumn): number {
  const byColumn = column === 'amount' ? a.amount - b.amount : a.date.localeCompare(b.date);
  return byColumn !== 0 ? byColumn : a.id - b.id;
}

/**
 * Таблица оплат: страница, сортировка и поиск живут в адресе.
 *
 * TODO: таблица читает адрес, но номер страницы берётся как есть, а методы ничего не делают.
 * Проверь номер страницы и допиши goToPage, sortBy и search так, чтобы кнопка «Назад»
 * возвращала прежнюю страницу и сортировку, но не проходила по каждой букве поиска.
 */
@Injectable()
export class PaymentsTable {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly params = toSignal(this.route.queryParamMap, { requireSync: true });

  readonly query = computed(() => (this.params().get('q') ?? '').trim());
  readonly sort = computed<SortColumn>(() => (this.params().get('sort') === 'amount' ? 'amount' : 'date'));
  readonly dir = computed<SortDir>(() => (this.params().get('dir') === 'asc' ? 'asc' : 'desc'));

  private readonly matching = computed(() => {
    const text = this.query().toLowerCase();
    const column = this.sort();
    const sign = this.dir() === 'asc' ? 1 : -1;
    return PAYMENTS.filter((payment) => payment.student.toLowerCase().includes(text)).sort(
      (a, b) => sign * compare(a, b, column),
    );
  });

  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.matching().length / PAGE_SIZE)));
  readonly page = computed(() => Number(this.params().get('page') ?? 1));
  readonly rows = computed(() => this.matching().slice((this.page() - 1) * PAGE_SIZE, this.page() * PAGE_SIZE));

  goToPage(page: number): Promise<boolean> {
    return Promise.resolve(false);
  }

  sortBy(column: SortColumn): Promise<boolean> {
    return Promise.resolve(false);
  }

  search(q: string): Promise<boolean> {
    return Promise.resolve(false);
  }
}
