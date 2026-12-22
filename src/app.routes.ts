import type { EnvironmentProviders } from '@angular/core';
import { type Routes, provideRouter } from '@angular/router';

import { BoardPageComponent } from './board-page.component';

/**
 * Маршруты: доска в пути, фильтры в query-параметрах: /boards/web?q=login&assignee=ann.
 * При переходе с /boards/web на /boards/mobile роутер не пересоздаёт BoardPageComponent,
 * а только меняет параметры в ActivatedRoute.
 *
 * Этот файл менять не нужно.
 */
export const routes: Routes = [{ path: 'boards/:boardId', component: BoardPageComponent }];

export const appRouter: EnvironmentProviders = provideRouter(routes);
