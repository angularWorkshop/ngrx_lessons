import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Каркас курса: шапка и место для страницы урока.
 *
 * Этот файл менять не нужно.
 */
@Component({
  selector: 'app-course-layout',
  imports: [RouterOutlet],
  template: `
    <header>Course</header>
    <router-outlet />
  `,
})
export class CourseLayoutComponent {}
