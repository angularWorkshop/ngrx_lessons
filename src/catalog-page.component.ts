import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CatalogStore } from './catalog-store';

/**
 * Каталог курсов.
 *
 * TODO: страница показывает только список. Добавь поиск, выбор уровня, счётчик избранного,
 * звёздочку у каждого курса и пустое состояние. Тексты и data-testid — в задании к уроку.
 */
@Component({
  selector: 'app-catalog-page',
  imports: [AsyncPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul>
      @for (course of store.visible$ | async; track course.id) {
        <li data-testid="course">{{ course.title }}</li>
      }
    </ul>
  `,
})
export class CatalogPageComponent {
  protected readonly store = inject(CatalogStore);
}
