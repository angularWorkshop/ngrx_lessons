import { Injectable } from '@angular/core';
import { BehaviorSubject, type Observable, combineLatest, distinctUntilChanged, map } from 'rxjs';

import { COURSES, type Course, type Level } from './courses';

export interface CatalogState {
  courses: Course[];
  query: string;
  level: Level;
  favoriteIds: number[];
}

const INITIAL_STATE: CatalogState = { courses: COURSES, query: '', level: 'all', favoriteIds: [] };

@Injectable({ providedIn: 'root' })
export class CatalogStore {
  private readonly subject = new BehaviorSubject<CatalogState>(INITIAL_STATE);

  readonly state$: Observable<CatalogState> = this.subject.asObservable();

  readonly query$ = this.select((s) => s.query);
  readonly level$ = this.select((s) => s.level);
  readonly favoriteIds$ = this.select((s) => s.favoriteIds);
  readonly favoritesCount$ = this.select((s) => s.favoriteIds.length);

  readonly visible$: Observable<Course[]> = combineLatest([
    this.select((s) => s.courses),
    this.query$,
    this.level$,
  ]).pipe(
    map(([courses, query, level]) => {
      const needle = query.trim().toLowerCase();
      return courses.filter(
        (c) => (level === 'all' || c.level === level) && c.title.toLowerCase().includes(needle),
      );
    }),
  );

  get snapshot(): CatalogState {
    return this.subject.value;
  }

  select<T>(project: (state: CatalogState) => T): Observable<T> {
    return this.state$.pipe(map(project), distinctUntilChanged());
  }

  setQuery(query: string): void {
    this.patch({ query });
  }

  setLevel(level: Level): void {
    this.patch({ level });
  }

  toggleFavorite(id: number): void {
    const ids = this.snapshot.favoriteIds;
    this.patch({ favoriteIds: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] });
  }

  private patch(change: Partial<CatalogState>): void {
    this.subject.next({ ...this.subject.value, ...change });
  }
}
