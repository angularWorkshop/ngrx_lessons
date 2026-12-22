import type { Routes } from '@angular/router';

import { CourseLayoutComponent } from './course-layout.component';
import { LessonPageComponent } from './lesson-page.component';

/**
 * Адрес урока: /courses/7/lessons/2?tab=notes.
 * courseId — параметр родительского маршрута с каркасом курса, lessonId — дочернего.
 *
 * Этот файл менять не нужно.
 */
export const routes: Routes = [
  {
    path: 'courses/:courseId',
    component: CourseLayoutComponent,
    children: [{ path: 'lessons/:lessonId', component: LessonPageComponent }],
  },
];
