import { Component, inject } from '@angular/core';

import { CoursesCatalogStore } from './courses-catalog-store';

/**
 * Страница каталога.
 *
 * TODO: под списком добавь <nav> с кнопками Previous и Next (выключены на краях)
 * и <span data-testid="page">Page N of M</span> между ними.
 */
@Component({
  selector: 'app-catalog-page',
  template: `
    <input aria-label="Search courses" [value]="store.query()" (input)="store.setQuery($any($event.target).value)" />
    <ul>
      @for (course of store.visibleCourses(); track course.id) {
        <li data-testid="course">{{ course.title }}</li>
      }
    </ul>
  `,
})
export class CatalogPageComponent {
  protected readonly store = inject(CoursesCatalogStore);
}
