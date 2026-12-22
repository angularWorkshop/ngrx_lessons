import { Component, inject } from '@angular/core';

import { CatalogFilters, type LevelFilter } from './catalog-filters';

@Component({
  selector: 'app-catalog-page',
  providers: [CatalogFilters],
  template: `
    <input
      aria-label="Search courses"
      [value]="catalog.filters().q"
      (change)="catalog.setSearch($any($event.target).value)"
    />
    <select aria-label="Level" (change)="setLevel($any($event.target).value)">
      @for (option of levels; track option.value) {
        <option [value]="option.value" [selected]="catalog.filters().level === option.value">{{ option.label }}</option>
      }
    </select>
    <label>
      <input
        type="checkbox"
        aria-label="Free only"
        [checked]="catalog.filters().free"
        (change)="catalog.setFree($any($event.target).checked)"
      />
      Free only
    </label>
    <button type="button" data-testid="reset" (click)="catalog.reset()">Reset filters</button>

    <p data-testid="count">{{ catalog.visibleCourses().length }} courses</p>
    <ul>
      @for (course of catalog.visibleCourses(); track course.id) {
        <li>{{ course.title }}</li>
      }
    </ul>
    @if (catalog.visibleCourses().length === 0) {
      <p data-testid="empty">No courses match</p>
    }
  `,
})
export class CatalogPageComponent {
  protected readonly catalog = inject(CatalogFilters);
  protected readonly levels: { value: LevelFilter; label: string }[] = [
    { value: 'all', label: 'All levels' },
    { value: 'beginner', label: 'Beginner' },
    { value: 'advanced', label: 'Advanced' },
  ];

  protected setLevel(level: LevelFilter): void {
    void this.catalog.setLevel(level);
  }
}
