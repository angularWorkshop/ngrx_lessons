import { Component } from '@angular/core';

import { LessonSidebarComponent } from './lesson-sidebar.component';
import { LessonViewComponent } from './lesson-view.component';

/**
 * Страница курса: слева список уроков, справа открытый урок. Этот файл менять не нужно.
 */
@Component({
  selector: 'app-course-page',
  imports: [LessonSidebarComponent, LessonViewComponent],
  template: `
    <app-lesson-sidebar />
    <app-lesson-view />
  `,
})
export class CoursePageComponent {}
