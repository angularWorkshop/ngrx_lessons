import type { EnvironmentProviders, Provider } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideState, provideStore } from '@ngrx/store';

import { routes } from './app.routes';
import { lessonsFeature } from './lessons.feature';

/**
 * TODO: стор ничего не знает об адресе. Подключи роутер к стору через @ngrx/router-store:
 * состояние роутера должно лежать в сторе под ключом router и обновляться при каждой навигации.
 */
export const appProviders: (Provider | EnvironmentProviders)[] = [
  provideRouter(routes),
  provideStore(),
  provideState(lessonsFeature),
];
