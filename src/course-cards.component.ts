import { Component, Input, type OnInit, inject } from '@angular/core';

import { AuthorStore } from './author-store';

export interface CatalogCourse {
  id: number;
  title: string;
  authorId: number;
}

export const CATALOG: CatalogCourse[] = [
  { id: 1, title: 'Angular basics', authorId: 10 },
  { id: 2, title: 'RxJS in practice', authorId: 20 },
  { id: 3, title: 'Signals in depth', authorId: 10 },
];

/**
 * Карточка курса: сама просит у стора своего автора, как только появляется на странице.
 *
 * Этот файл менять не нужно.
 */
@Component({
  selector: 'app-course-card',
  template: `
    <li>
      {{ course.title }} ·
      @if (store.authors()[course.authorId]; as author) {
        <span data-testid="author">{{ author.name }}</span>
      } @else if (store.errors()[course.authorId]) {
        <span data-testid="author-error">Author unavailable</span>
      } @else {
        <span data-testid="author-loading">Loading…</span>
      }
    </li>
  `,
})
export class CourseCardComponent implements OnInit {
  protected readonly store = inject(AuthorStore);
  @Input({ required: true }) course!: CatalogCourse;

  ngOnInit(): void {
    void this.store.load(this.course.authorId);
  }
}

@Component({
  selector: 'app-course-list',
  imports: [CourseCardComponent],
  template: `
    <ul>
      @for (course of courses; track course.id) {
        <app-course-card [course]="course" />
      }
    </ul>
  `,
})
export class CourseListComponent {
  protected readonly courses = CATALOG;
}
