import { httpResource } from '@angular/common/http';
import { Injectable, computed, linkedSignal, signal } from '@angular/core';

import { MIN_QUERY_LENGTH, PAGE_SIZE, type StudentsPage } from './student';

@Injectable({ providedIn: 'root' })
export class StudentsStore {
  private readonly _query = signal('');
  private readonly _page = signal(1);

  readonly query = this._query.asReadonly();
  readonly page = this._page.asReadonly();

  private readonly search = computed(() => this._query().trim());
  readonly queryTooShort = computed(() => this.search().length < MIN_QUERY_LENGTH);

  private readonly studentsResource = httpResource<StudentsPage>(() =>
    this.queryTooShort()
      ? undefined
      : { url: '/api/students', params: { q: this.search(), page: this._page(), size: PAGE_SIZE } },
  );

  readonly students = computed(() => (this.studentsResource.hasValue() ? this.studentsResource.value().items : []));
  private readonly knownPageCount = linkedSignal<number | undefined, number>({
    source: () => {
      if (this.studentsResource.hasValue()) return Math.ceil(this.studentsResource.value().total / PAGE_SIZE);
      return this.studentsResource.isLoading() ? undefined : 0;
    },
    computation: (count, previous) => count ?? previous?.value ?? 0,
  });
  readonly pageCount = this.knownPageCount.asReadonly();
  readonly loading = computed(() => this.studentsResource.isLoading());
  readonly failed = computed(() => this.studentsResource.status() === 'error');

  setQuery(query: string): void {
    this._query.set(query);
    this._page.set(1);
  }

  nextPage(): void {
    if (this._page() < this.pageCount()) this._page.update((page) => page + 1);
  }

  prevPage(): void {
    if (this._page() > 1) this._page.update((page) => page - 1);
  }
}
