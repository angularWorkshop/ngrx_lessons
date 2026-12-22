import type { EnvironmentProviders, Provider } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideRouterStore, routerReducer } from '@ngrx/router-store';
import { provideState, provideStore } from '@ngrx/store';

import { routes } from './app.routes';
import { lessonsFeature } from './lessons.feature';

export const appProviders: (Provider | EnvironmentProviders)[] = [
  provideRouter(routes),
  provideStore({ router: routerReducer }),
  provideState(lessonsFeature),
  provideRouterStore(),
];
