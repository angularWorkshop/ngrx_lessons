import type { EnvironmentProviders, Provider } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';

import { NOTIFICATIONS } from './notifications';
import {
  NotificationsFacade,
  loadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationsFeature,
} from './notifications.store-legacy';

/**
 * Подключение уведомлений к приложению. Сейчас — старая реализация на NgRx Store.
 *
 * TODO: переключи токен NOTIFICATIONS на NotificationsStore, когда он будет готов.
 */
export function provideNotifications(): (Provider | EnvironmentProviders)[] {
  return [
    provideState(notificationsFeature),
    provideEffects({ loadNotifications, markNotificationRead, markAllNotificationsRead }),
    NotificationsFacade,
    { provide: NOTIFICATIONS, useExisting: NotificationsFacade },
  ];
}
