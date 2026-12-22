import { Component, inject } from '@angular/core';

import { CoursesCatalogStore } from './courses-catalog-store';

@Component({
  selector: 'app-catalog-page',
  template: `
    <input aria-label="Search courses" [value]="store.query()" (input)="store.setQuery($any($event.target).value)" />
    <ul>
      @for (course of store.visibleCourses(); track course.id) {
        <li data-testid="course">{{ course.title }}</li>
      }
    </ul>
    <nav>
      <button type="button" [disabled]="!store.hasPrevious()" (click)="store.previousPage()">Previous</button>
      <span data-testid="page">Page {{ store.currentPage() }} of {{ store.pageCount() }}</span>
      <button type="button" [disabled]="!store.hasNext()" (click)="store.nextPage()">Next</button>
    </nav>
  `,
})
export class CatalogPageComponent {
  protected readonly store = inject(CoursesCatalogStore);
}
