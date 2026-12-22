import { Injectable } from '@angular/core';
import { type Observable, Subject, map } from 'rxjs';

import { COURSES, type Course, type Level } from './courses';

export interface CatalogState {
  courses: Course[];
  query: string;
  level: Level;
  favoriteIds: number[];
}

/**
 * Стор каталога курсов на RxJS.
 *
 * TODO: состояние лежит в обычном поле, а наружу отдан Subject. Новый подписчик ничего не получает,
 * пока кто-нибудь не изменит состояние; любой код снаружи может вызвать state$.next();
 * выборки шлют значение на каждое изменение, даже если их часть не поменялась;
 * toggleFavorite меняет массив на месте. Переведи стор на BehaviorSubject с выборкой полей.
 * Правила — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class CatalogStore {
  private state: CatalogState = { courses: COURSES, query: '', level: 'all', favoriteIds: [] };

  readonly state$ = new Subject<CatalogState>();

  readonly query$ = this.select((s) => s.query);
  readonly level$ = this.select((s) => s.level);
  readonly favoriteIds$ = this.select((s) => s.favoriteIds);
  readonly favoritesCount$ = this.select((s) => s.favoriteIds.length);

  readonly visible$: Observable<Course[]> = this.state$.pipe(
    map((s) => s.courses.filter((c) => (s.level === 'all' || c.level === s.level) && c.title.includes(s.query))),
  );

  get snapshot(): CatalogState {
    return this.state;
  }

  select<T>(project: (state: CatalogState) => T): Observable<T> {
    return this.state$.pipe(map(project));
  }

  setQuery(query: string): void {
    this.state.query = query;
    this.state$.next(this.state);
  }

  setLevel(level: Level): void {
    this.state.level = level;
    this.state$.next(this.state);
  }

  toggleFavorite(id: number): void {
    const ids = this.state.favoriteIds;
    const index = ids.indexOf(id);
    if (index >= 0) ids.splice(index, 1);
    else ids.push(id);
    this.state$.next(this.state);
  }
}
