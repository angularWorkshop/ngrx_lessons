import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, catchError, debounceTime, distinctUntilChanged, map, pipe, switchMap, tap } from 'rxjs';

import { UsersApi, type User } from './users-api';

export interface UserSearchState {
  query: string;
  users: User[];
  loading: boolean;
  error: string | null;
}

export const SEARCH_DELAY_MS = 300;

export const UserSearchStore = signalStore(
  withState<UserSearchState>({ query: '', users: [], loading: false, error: null }),
  withMethods((store, api = inject(UsersApi)) => ({
    search: rxMethod<string>(
      pipe(
        tap((query) => patchState(store, { query })),
        map((query) => query.trim()),
        debounceTime(SEARCH_DELAY_MS),
        distinctUntilChanged(),
        switchMap((query) => {
          if (!query) {
            patchState(store, { users: [], loading: false, error: null });
            return EMPTY;
          }
          patchState(store, { loading: true, error: null });
          return api.search(query).pipe(
            tap((users) => patchState(store, { users, loading: false })),
            catchError((error: unknown) => {
              patchState(store, { loading: false, error: error instanceof Error ? error.message : String(error) });
              return EMPTY;
            }),
          );
        }),
      ),
    ),
  })),
);
