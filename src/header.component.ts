import { Component, computed, inject } from '@angular/core';

import { CatalogStore } from './catalog-store';
import { EnrollmentStore } from './enrollment-store';

/**
 * Шапка: сколько курсов у студента. Она есть на каждой странице, не только в каталоге.
 *
 * TODO: см. подсказку в enrollment-store.ts.
 */
@Component({
  selector: 'app-header',
  template: `<p data-testid="my-courses">My courses: {{ count() }}</p>`,
})
export class HeaderComponent {
  private readonly catalog = inject(CatalogStore);
  protected readonly count = computed(() => this.catalog.cards().filter((card) => card.enrolled).length);

  constructor() {
    void inject(EnrollmentStore).load();
  }
}
