import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store, createActionGroup, createFeature, createReducer, createSelector, emptyProps, on, props } from '@ngrx/store';
import { catchError, exhaustMap, map, mergeMap, of, switchMap } from 'rxjs';

import { AuthActions } from './auth.actions';
import { NotificationsApi } from './notifications-api';
import { errorText, setRead, type Notification, type Notifications } from './notifications';

/**
 * Старая реализация уведомлений на NgRx Store: действия, редьюсер, селекторы, эффекты и фасад.
 * Это образец поведения, которое надо сохранить при переезде. После переезда файл не используется.
 *
 * Этот файл менять не нужно.
 */
export const NotificationsActions = createActionGroup({
  source: 'Notifications',
  events: {
    Opened: emptyProps(),
    'Read Marked': props<{ id: number }>(),
    'All Read Marked': emptyProps(),
    Loaded: props<{ items: Notification[] }>(),
    'Load Failed': props<{ error: string }>(),
    'Read Failed': props<{ id: number; error: string }>(),
    'All Read Saved': emptyProps(),
    'All Read Failed': props<{ error: string }>(),
  },
});

export interface NotificationsState {
  items: Notification[];
  status: 'idle' | 'loading' | 'loaded' | 'error';
  error: string | null;
}

export const initialNotificationsState: NotificationsState = { items: [], status: 'idle', error: null };

export const notificationsFeature = createFeature({
  name: 'notifications',
  reducer: createReducer(
    initialNotificationsState,
    on(NotificationsActions.opened, (state): NotificationsState => ({ ...state, status: 'loading', error: null })),
    on(NotificationsActions.loaded, (state, { items }): NotificationsState => ({ ...state, items, status: 'loaded' })),
    on(NotificationsActions.loadFailed, (state, { error }): NotificationsState => ({ ...state, status: 'error', error })),
    on(NotificationsActions.readMarked, (state, { id }): NotificationsState => ({ ...state, items: setRead(state.items, id, true), error: null })),
    on(NotificationsActions.readFailed, (state, { id, error }): NotificationsState => ({ ...state, items: setRead(state.items, id, false), error })),
    on(NotificationsActions.allReadSaved, (state): NotificationsState => ({ ...state, items: state.items.map((item) => ({ ...item, read: true })) })),
    on(NotificationsActions.allReadFailed, (state, { error }): NotificationsState => ({ ...state, error })),
    on(AuthActions.loggedOut, (): NotificationsState => initialNotificationsState),
  ),
  extraSelectors: ({ selectItems, selectStatus }) => ({
    selectUnreadCount: createSelector(selectItems, (items) => items.filter((item) => !item.read).length),
    selectLoading: createSelector(selectStatus, (status) => status === 'loading'),
  }),
});

export const loadNotifications = createEffect(
  (actions$ = inject(Actions), api = inject(NotificationsApi)) =>
    actions$.pipe(
      ofType(NotificationsActions.opened),
      switchMap(() =>
        api.list().pipe(
          map((items) => NotificationsActions.loaded({ items })),
          catchError((error: unknown) => of(NotificationsActions.loadFailed({ error: errorText(error) }))),
        ),
      ),
    ),
  { functional: true },
);

export const markNotificationRead = createEffect(
  (actions$ = inject(Actions), api = inject(NotificationsApi)) =>
    actions$.pipe(
      ofType(NotificationsActions.readMarked),
      mergeMap(({ id }) =>
        api.markRead(id).pipe(
          mergeMap(() => []),
          catchError((error: unknown) => of(NotificationsActions.readFailed({ id, error: errorText(error) }))),
        ),
      ),
    ),
  { functional: true },
);

export const markAllNotificationsRead = createEffect(
  (actions$ = inject(Actions), api = inject(NotificationsApi)) =>
    actions$.pipe(
      ofType(NotificationsActions.allReadMarked),
      exhaustMap(() =>
        api.markAllRead().pipe(
          map(() => NotificationsActions.allReadSaved()),
          catchError((error: unknown) => of(NotificationsActions.allReadFailed({ error: errorText(error) }))),
        ),
      ),
    ),
  { functional: true },
);

@Injectable()
export class NotificationsFacade implements Notifications {
  private readonly store = inject(Store);

  readonly items = this.store.selectSignal(notificationsFeature.selectItems);
  readonly unreadCount = this.store.selectSignal(notificationsFeature.selectUnreadCount);
  readonly loading = this.store.selectSignal(notificationsFeature.selectLoading);
  readonly error = this.store.selectSignal(notificationsFeature.selectError);

  open(): void {
    this.store.dispatch(NotificationsActions.opened());
  }

  markRead(id: number): void {
    this.store.dispatch(NotificationsActions.readMarked({ id }));
  }

  markAllRead(): void {
    this.store.dispatch(NotificationsActions.allReadMarked());
  }
}
