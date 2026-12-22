import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CatalogStore } from './catalog-store';
import type { Level } from './courses';

@Component({
  selector: 'app-catalog-page',
  imports: [AsyncPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <input
      data-testid="query"
      placeholder="Search courses"
      [value]="store.query$ | async"
      (input)="store.setQuery($any($event.target).value)"
    />
    <select data-testid="level" [value]="store.level$ | async" (change)="setLevel($any($event.target).value)">
      <option value="all">All levels</option>
      <option value="beginner">Beginner</option>
      <option value="advanced">Advanced</option>
    </select>
    <p data-testid="favorites">Favorites: {{ store.favoritesCount$ | async }}</p>

    @let favorites = (store.favoriteIds$ | async) ?? [];
    <ul>
      @for (course of store.visible$ | async; track course.id) {
        <li data-testid="course">
          {{ course.title }}
          <button [attr.data-testid]="'fav-' + course.id" (click)="store.toggleFavorite(course.id)">
            {{ favorites.includes(course.id) ? '★' : '☆' }}
          </button>
        </li>
      } @empty {
        <li data-testid="empty">No courses found</li>
      }
    </ul>
  `,
})
export class CatalogPageComponent {
  protected readonly store = inject(CatalogStore);

  protected setLevel(level: Level): void {
    this.store.setLevel(level);
  }
}
