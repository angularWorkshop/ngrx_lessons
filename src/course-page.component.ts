import { Component } from '@angular/core';

import { LessonCountComponent } from './lesson-count.component';
import { LessonListComponent } from './lesson-list.component';

/** Страница курса: счётчик уроков в шапке и список. Этот файл менять не нужно. */
@Component({
  selector: 'app-course-page',
  imports: [LessonCountComponent, LessonListComponent],
  template: `
    <header><app-lesson-count /></header>
    <app-lesson-list />
  `,
})
export class CoursePageComponent {}
