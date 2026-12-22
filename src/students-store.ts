import { Injectable, computed, signal } from '@angular/core';

import { MIN_QUERY_LENGTH, type Student } from './student';

/**
 * Стор страницы «Студенты» в админке.
 *
 * TODO: запрос и номер страницы уже лежат в сигналах, а на сервер ничего не уходит.
 * Загружай студентов через httpResource так, чтобы каждая смена параметров отменяла
 * запрос, который ещё идёт, и чтобы лишних запросов не было. Правила — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class StudentsStore {
  private readonly _query = signal('');
  private readonly _page = signal(1);

  readonly query = this._query.asReadonly();
  readonly page = this._page.asReadonly();

  readonly queryTooShort = computed(() => this._query().trim().length < MIN_QUERY_LENGTH);

  readonly students = computed<Student[]>(() => []);
  readonly pageCount = computed(() => 0);
  readonly loading = computed(() => false);
  readonly failed = computed(() => false);

  setQuery(query: string): void {
    this._query.set(query);
  }

  nextPage(): void {}

  prevPage(): void {}
}
