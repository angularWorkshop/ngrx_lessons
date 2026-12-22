import { inject, type EnvironmentProviders, type Provider } from '@angular/core';
import { provideState, provideStore } from '@ngrx/store';

import { CHECKLIST, type Checklist } from './checklist';
import { ServiceChecklist } from './service-checklist';
import { SignalChecklist } from './signal-checklist';
import { StoreChecklist, checklistFeature } from './store-checklist';

/**
 * Как каждая реализация подключается к приложению. Компонент получает её через токен CHECKLIST.
 * Функция useFactory объявлена с типом Checklist: если реализация не подходит под интерфейс, tsc скажет об этом здесь.
 *
 * Этот файл менять не нужно.
 */
export function provideServiceChecklist(): (Provider | EnvironmentProviders)[] {
  return [ServiceChecklist, { provide: CHECKLIST, useFactory: (): Checklist => inject(ServiceChecklist) }];
}

export function provideSignalChecklist(): (Provider | EnvironmentProviders)[] {
  return [SignalChecklist, { provide: CHECKLIST, useFactory: (): Checklist => inject(SignalChecklist) }];
}

export function provideStoreChecklist(): (Provider | EnvironmentProviders)[] {
  return [
    provideStore(),
    provideState(checklistFeature),
    StoreChecklist,
    { provide: CHECKLIST, useFactory: (): Checklist => inject(StoreChecklist) },
  ];
}
