import { Component, inject } from '@angular/core';

import { CatalogFilters, type LevelFilter } from './catalog-filters';

/**
 * Страница каталога.
 *
 * TODO: поля фильтров не показывают текущие значения: открой ссылку с фильтрами, и поле поиска
 * пустое, а список уже отфильтрован. Привяжи поля к фильтрам, добавь кнопку сброса
 * и сообщение о пустом результате. Тексты и data-testid — в задании.
 */
@Component({
  selector: 'app-catalog-page',
  providers: [CatalogFilters],
  template: `
    <input aria-label="Search courses" (change)="catalog.setSearch($any($event.target).value)" />
    <select aria-label="Level" (change)="setLevel($any($event.target).value)">
      @for (option of levels; track option.value) {
        <option [value]="option.value">{{ option.label }}</option>
      }
    </select>
    <label>
      <input type="checkbox" aria-label="Free only" (change)="catalog.setFree($any($event.target).checked)" />
      Free only
    </label>

    <p data-testid="count">{{ catalog.visibleCourses().length }} courses</p>
    <ul>
      @for (course of catalog.visibleCourses(); track course.id) {
        <li>{{ course.title }}</li>
      }
    </ul>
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
