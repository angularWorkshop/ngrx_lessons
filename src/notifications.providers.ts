import type { EnvironmentProviders, Provider } from '@angular/core';

import { NOTIFICATIONS } from './notifications';
import { NotificationsStore } from './notifications-store';

export function provideNotifications(): (Provider | EnvironmentProviders)[] {
  return [NotificationsStore, { provide: NOTIFICATIONS, useExisting: NotificationsStore }];
}
