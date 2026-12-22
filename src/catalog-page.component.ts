import { Component, inject, type OnInit } from '@angular/core';
import { patchState } from '@ngrx/signals';

import { CatalogStore } from './catalog-store';
import { EnrollmentStore } from './enrollment-store';

/**
 * Страница каталога.
 *
 * TODO: см. подсказку в enrollment-store.ts.
 */
@Component({
  selector: 'app-catalog-page',
  template: `
    <input aria-label="Search courses" [value]="catalog.query()" (input)="catalog.setQuery($any($event.target).value)" />
    @if (enrollment.error(); as error) {
      <p data-testid="error">Could not enroll: {{ error }}</p>
    }
    <ul>
      @for (card of catalog.cards(); track card.id) {
        <li [attr.data-course]="card.id">
          <span class="title">{{ card.title }}</span>
          @if (card.enrolled) {
            <span class="state">Enrolled</span>
          } @else if (card.enrolling) {
            <span class="state">Enrolling…</span>
          } @else {
            <button type="button" (click)="enroll(card.id)">Enroll</button>
          }
        </li>
      }
    </ul>
  `,
})
export class CatalogPageComponent implements OnInit {
  protected readonly catalog = inject(CatalogStore);
  protected readonly enrollment = inject(EnrollmentStore);

  ngOnInit(): void {
    void this.enrollment.load();
  }

  protected enroll(courseId: number): void {
    patchState(this.enrollment, ({ enrolledIds }) => ({ enrolledIds: [...enrolledIds, courseId] }));
    this.catalog.markEnrolled(courseId);
  }
}
