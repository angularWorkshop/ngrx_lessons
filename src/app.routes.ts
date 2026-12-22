import type { EnvironmentProviders } from '@angular/core';
import { type Routes, provideRouter } from '@angular/router';

import { LessonPageComponent } from './lesson-page.component';

/**
 * Маршруты приложения.
 *
 * TODO: включи привязку параметров маршрута ко входам компонента.
 */
export const routes: Routes = [{ path: 'courses/:courseId/lessons/:lessonId', component: LessonPageComponent }];

export const appRouter: EnvironmentProviders = provideRouter(routes);
