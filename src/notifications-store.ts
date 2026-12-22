import { computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Actions, ofType } from '@ngrx/effects';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, catchError, exhaustMap, mergeMap, pipe, switchMap, tap } from 'rxjs';

import { AuthActions } from './auth.actions';
import { NotificationsApi } from './notifications-api';
import { errorText, setRead, type Notification } from './notifications';

interface NotificationsState {
  items: Notification[];
  status: 'idle' | 'loading' | 'loaded' | 'error';
  error: string | null;
}

const initialState: NotificationsState = { items: [], status: 'idle', error: null };

export const NotificationsStore = signalStore(
  withState(initialState),
  withComputed(({ items, status }) => ({
    unreadCount: computed(() => items().filter((item) => !item.read).length),
    loading: computed(() => status() === 'loading'),
  })),
  withMethods((store, api = inject(NotificationsApi)) => ({
    open: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { status: 'loading', error: null })),
        switchMap(() =>
          api.list().pipe(
            tap((items) => patchState(store, { items, status: 'loaded' })),
            catchError((error: unknown) => {
              patchState(store, { status: 'error', error: errorText(error) });
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
    markRead: rxMethod<number>(
      pipe(
        tap((id) => patchState(store, ({ items }) => ({ items: setRead(items, id, true), error: null }))),
        mergeMap((id) =>
          api.markRead(id).pipe(
            catchError((error: unknown) => {
              patchState(store, ({ items }) => ({ items: setRead(items, id, false), error: errorText(error) }));
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
    markAllRead: rxMethod<void>(
      exhaustMap(() =>
        api.markAllRead().pipe(
          tap(() => patchState(store, ({ items }) => ({ items: items.map((item) => ({ ...item, read: true })) }))),
          catchError((error: unknown) => {
            patchState(store, { error: errorText(error) });
            return EMPTY;
          }),
        ),
      ),
    ),
  })),
  withHooks({
    onInit(store) {
      inject(Actions)
        .pipe(ofType(AuthActions.loggedOut), takeUntilDestroyed())
        .subscribe(() => patchState(store, initialState));
    },
  }),
);
