import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, type Params } from '@angular/router';

import { PAGE_SIZE, PAYMENTS, type Payment } from './payments';

export type SortColumn = 'date' | 'amount';
export type SortDir = 'asc' | 'desc';

function parsePage(raw: string | null): number {
  if (raw === null || !/^\d+$/.test(raw)) return 1;
  return Math.max(1, Number(raw));
}

function compare(a: Payment, b: Payment, column: SortColumn): number {
  const byColumn = column === 'amount' ? a.amount - b.amount : a.date.localeCompare(b.date);
  return byColumn !== 0 ? byColumn : a.id - b.id;
}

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
  readonly page = computed(() => Math.min(parsePage(this.params().get('page')), this.pageCount()));
  readonly rows = computed(() => this.matching().slice((this.page() - 1) * PAGE_SIZE, this.page() * PAGE_SIZE));

  goToPage(page: number): Promise<boolean> {
    const target = Math.min(Math.max(1, Math.trunc(page)), this.pageCount());
    return this.navigate({ page: target === 1 ? null : target });
  }

  sortBy(column: SortColumn): Promise<boolean> {
    const dir: SortDir = column === this.sort() && this.dir() === 'desc' ? 'asc' : 'desc';
    return this.navigate({ sort: column === 'date' ? null : column, dir: dir === 'desc' ? null : dir, page: null });
  }

  search(q: string): Promise<boolean> {
    return this.navigate({ q: q.trim() || null, page: null }, true);
  }

  private navigate(queryParams: Params, replaceUrl = false): Promise<boolean> {
    return this.router.navigate([], { relativeTo: this.route, queryParams, queryParamsHandling: 'merge', replaceUrl });
  }
}
