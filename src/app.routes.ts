import type { EnvironmentProviders } from '@angular/core';
import { type Routes, provideRouter, withComponentInputBinding } from '@angular/router';

import { LessonPageComponent } from './lesson-page.component';

export const routes: Routes = [{ path: 'courses/:courseId/lessons/:lessonId', component: LessonPageComponent }];

export const appRouter: EnvironmentProviders = provideRouter(routes, withComponentInputBinding());
