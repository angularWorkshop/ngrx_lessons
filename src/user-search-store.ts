import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';

import { UsersApi, type User } from './users-api';

export interface UserSearchState {
  query: string;
  users: User[];
  loading: boolean;
  error: string | null;
}

export const SEARCH_DELAY_MS = 300;

/**
 * Стор поиска пользователей.
 *
 * TODO: сейчас каждый вызов search сразу уходит на сервер и ни один запрос не отменяется:
 * на каждую букву по запросу, а ответы приходят вперемешку. Сделай search через rxMethod:
 * запрос уходит через 300 мс после последнего вызова, старый запрос отменяется,
 * ошибка не ломает поиск. Правила — в задании к уроку.
 */
export const UserSearchStore = signalStore(
  withState<UserSearchState>({ query: '', users: [], loading: false, error: null }),
  withMethods((store, api = inject(UsersApi)) => ({
    search(query: string): void {
      patchState(store, { query, loading: true, error: null });
      api.search(query).subscribe({
        next: (users) => patchState(store, { users, loading: false }),
        error: (error: Error) => patchState(store, { loading: false, error: error.message }),
      });
    },
  })),
);
