import type { EnvironmentProviders, Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import { getState } from '@ngrx/signals';
import { Store, provideState, provideStore } from '@ngrx/store';
import { Subject, type Observable } from 'rxjs';

import { AuthActions } from '../../src/auth.actions';
import { NotificationsApi } from '../../src/notifications-api';
import { NotificationsPanelComponent } from '../../src/notifications-panel.component';
import { NOTIFICATIONS, type Notification } from '../../src/notifications';
import { NotificationsStore } from '../../src/notifications-store';
import { provideNotifications } from '../../src/notifications.providers';
import {
  NotificationsActions,
  NotificationsFacade,
  loadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationsFeature,
} from '../../src/notifications.store-legacy';

/** Fake NotificationsApi: every call returns a Subject the test answers through. */
class FakeNotificationsApi implements Pick<NotificationsApi, 'list' | 'markRead' | 'markAllRead'> {
  readonly lists: Subject<Notification[]>[] = [];
  readonly reads: { id: number; response: Subject<void> }[] = [];
  readonly readAlls: Subject<void>[] = [];

  list(): Observable<Notification[]> {
    const response = new Subject<Notification[]>();
    this.lists.push(response);
    return response.asObservable();
  }

  markRead(id: number): Observable<void> {
    const response = new Subject<void>();
    this.reads.push({ id, response });
    return response.asObservable();
  }

  markAllRead(): Observable<void> {
    const response = new Subject<void>();
    this.readAlls.push(response);
    return response.asObservable();
  }
}

function nth<T>(calls: T[], index: number): T {
  const call = calls[index];
  if (!call) throw new Error(`The API got ${calls.length} call(s), the test expected call #${index + 1}`);
  return call;
}

function answer<T>(calls: Subject<T>[], index: number, value: T): void {
  const call = nth(calls, index);
  call.next(value);
  call.complete();
}

function fail<T>(calls: Subject<T>[], index: number, message: string): void {
  nth(calls, index).error(new Error(message));
}

const ITEMS: Notification[] = [
  { id: 1, text: 'New lesson: Signals in services', read: false },
  { id: 2, text: 'Your homework was reviewed', read: false },
  { id: 3, text: 'Course certificate is ready', read: true },
];

type Providers = (Provider | EnvironmentProviders)[];

/** The same behavior tests run on the old implementation and on the new one. */
const IMPLEMENTATIONS: { name: string; providers: () => Providers }[] = [
  {
    name: 'before the move (NgRx Store)',
    providers: () => [
      provideState(notificationsFeature),
      provideEffects({ loadNotifications, markNotificationRead, markAllNotificationsRead }),
      NotificationsFacade,
      { provide: NOTIFICATIONS, useExisting: NotificationsFacade },
    ],
  },
  {
    name: 'after the move (SignalStore)',
    providers: () => [NotificationsStore, { provide: NOTIFICATIONS, useExisting: NotificationsStore }],
  },
];

function setup(providers: Providers) {
  const api = new FakeNotificationsApi();
  TestBed.configureTestingModule({
    providers: [provideStore(), provideEffects(), ...providers, { provide: NotificationsApi, useValue: api }],
  });
  return { api, notifications: TestBed.inject(NOTIFICATIONS), store: TestBed.inject(Store) };
}

describe.each(IMPLEMENTATIONS)('$name', ({ providers }) => {
  function loaded() {
    const ctx = setup(providers());
    ctx.notifications.open();
    answer(ctx.api.lists, 0, ITEMS);
    return ctx;
  }

  it('open() loads the list: loading while the request runs, then items and unreadCount', () => {
    const { api, notifications } = setup(providers());
    notifications.open();
    expect(notifications.loading()).toBe(true);
    expect(api.lists).toHaveLength(1);
    answer(api.lists, 0, ITEMS);
    expect(notifications.items()).toEqual(ITEMS);
    expect(notifications.unreadCount()).toBe(2);
    expect(notifications.loading()).toBe(false);
  });

  it('a failed load goes to error, and the next open() clears it', () => {
    const { api, notifications } = setup(providers());
    notifications.open();
    fail(api.lists, 0, 'Server unavailable');
    expect(notifications.error()).toBe('Server unavailable');
    expect(notifications.loading()).toBe(false);
    notifications.open();
    expect(notifications.error()).toBeNull();
    expect(api.lists).toHaveLength(2);
  });

  it('a second open() drops the first request: its late answer changes nothing', () => {
    const { api, notifications } = setup(providers());
    notifications.open();
    notifications.open();
    expect(nth(api.lists, 0).observed).toBe(false);
    answer(api.lists, 1, [nth(ITEMS, 2)]);
    answer(api.lists, 0, ITEMS);
    expect(notifications.items()).toEqual([ITEMS[2]]);
  });

  it('markRead(id) marks the item at once; a failure rolls back only that item, and markRead keeps working', () => {
    const { api, notifications } = loaded();
    notifications.markRead(1);
    notifications.markRead(2);
    expect(notifications.unreadCount()).toBe(0);
    expect(api.reads.map((call) => call.id)).toEqual([1, 2]);
    nth(api.reads, 0).response.error(new Error('Could not save'));
    expect(notifications.items().map((item) => item.read)).toEqual([false, true, true]);
    expect(notifications.error()).toBe('Could not save');
    nth(api.reads, 1).response.complete();
    notifications.markRead(1);
    expect(api.reads.map((call) => call.id)).toEqual([1, 2, 1]);
    expect(notifications.unreadCount()).toBe(0);
    expect(notifications.error()).toBeNull();
  });

  it('markAllRead(): repeated clicks while it runs send one request; a failure keeps the items, the next click tries again', () => {
    const { api, notifications } = loaded();
    notifications.markAllRead();
    notifications.markAllRead();
    expect(api.readAlls).toHaveLength(1);
    expect(notifications.unreadCount()).toBe(2);
    fail(api.readAlls, 0, 'Try again later');
    expect(notifications.unreadCount()).toBe(2);
    expect(notifications.error()).toBe('Try again later');
    notifications.markAllRead();
    answer(api.readAlls, 1, undefined);
    expect(notifications.unreadCount()).toBe(0);
  });

  it('[Auth] Logged Out from the Store clears the notifications', () => {
    const { notifications, store } = loaded();
    store.dispatch(AuthActions.loggedOut());
    expect(notifications.items()).toEqual([]);
    expect(notifications.unreadCount()).toBe(0);
    expect(notifications.error()).toBeNull();
  });
});

describe('provideNotifications() after the move', () => {
  it('NOTIFICATIONS is the SignalStore, with the same state shape as the old reducer', () => {
    const { notifications } = setup(provideNotifications());
    expect(notifications).toBeInstanceOf(NotificationsStore);
    expect(getState(TestBed.inject(NotificationsStore))).toEqual({ items: [], status: 'idle', error: null });
  });

  it('the global Store has no notifications slice and old actions start nothing', () => {
    const { api, store } = setup(provideNotifications());
    store.dispatch(NotificationsActions.opened());
    expect(Object.keys(store.selectSignal((state) => state)())).not.toContain('notifications');
    expect(api.lists).toHaveLength(0);
  });

  it('the panel works on the SignalStore without changes: opens once, shows the counter, Read and Mark all as read', () => {
    const { api, notifications } = setup(provideNotifications());
    expect(notifications).toBeInstanceOf(NotificationsStore);
    const fixture = TestBed.createComponent(NotificationsPanelComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(api.lists).toHaveLength(1);
    expect(el.querySelector('[data-testid="loading"]')).not.toBeNull();
    answer(api.lists, 0, ITEMS);
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="bell"]')?.textContent?.trim()).toBe('Unread: 2');
    (el.querySelector('[data-id="1"] button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="bell"]')?.textContent?.trim()).toBe('Unread: 1');
    (el.querySelector('[data-testid="read-all"]') as HTMLButtonElement).click();
    answer(api.readAlls, 0, undefined);
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="bell"]')?.textContent?.trim()).toBe('Unread: 0');
    expect(el.querySelectorAll('li.unread')).toHaveLength(0);
  });
});
