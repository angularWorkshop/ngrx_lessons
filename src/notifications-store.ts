import { signalStore, withState } from '@ngrx/signals';

import type { Notification } from './notifications';

interface NotificationsState {
  items: Notification[];
  status: 'idle' | 'loading' | 'loaded' | 'error';
  error: string | null;
}

const initialState: NotificationsState = { items: [], status: 'idle', error: null };

/**
 * Уведомления на SignalStore: замена старой реализации из notifications.store-legacy.ts.
 *
 * TODO: повтори поведение старой реализации, включая реакцию на выход из аккаунта,
 * и подключи этот стор в notifications.providers.ts вместо старого. Правила — в задании к уроку.
 */
export const NotificationsStore = signalStore(withState(initialState));
