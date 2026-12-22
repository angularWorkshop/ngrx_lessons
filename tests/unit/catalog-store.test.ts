import { TestBed } from '@angular/core/testing';
import type { Observable } from 'rxjs';

import { CatalogPageComponent } from '../../src/catalog-page.component';
import { CatalogStore } from '../../src/catalog-store';

/** Subscribes and collects every value the stream emits. */
function record<T>(stream: Observable<T>): T[] {
  const values: T[] = [];
  stream.subscribe((v) => values.push(v));
  return values;
}

const titles = (store: CatalogStore) => {
  let result: string[] = [];
  store.visible$.subscribe((courses) => (result = courses.map((c) => c.title))).unsubscribe();
  return result;
};

describe('CatalogStore: state in a BehaviorSubject', () => {
  it('a new subscriber gets the current state at once, even after changes', () => {
    const store = TestBed.inject(CatalogStore);
    store.setQuery('angular');
    const states = record(store.state$);
    expect(states).toHaveLength(1);
    expect(states[0]?.query).toBe('angular');
    expect(store.snapshot.query).toBe('angular');
  });

  it('the public streams are read-only: none of them is the subject itself', () => {
    const store = TestBed.inject(CatalogStore);
    const streams = [store.state$, store.query$, store.level$, store.favoriteIds$, store.favoritesCount$, store.visible$];
    for (const stream of streams) expect('next' in stream).toBe(false);
  });

  it('every change creates a new state object and leaves the old one untouched', () => {
    const store = TestBed.inject(CatalogStore);
    const before = store.snapshot;
    const beforeIds = before.favoriteIds;
    store.toggleFavorite(2);
    expect(store.snapshot).not.toBe(before);
    expect(store.snapshot.favoriteIds).not.toBe(beforeIds);
    expect(beforeIds).toEqual([]);
    expect(before.query).toBe('');
  });

  it('toggleFavorite adds the id, a second toggle removes it', () => {
    const store = TestBed.inject(CatalogStore);
    store.toggleFavorite(2);
    store.toggleFavorite(4);
    expect(store.snapshot.favoriteIds).toEqual([2, 4]);
    store.toggleFavorite(2);
    expect(store.snapshot.favoriteIds).toEqual([4]);
  });
});

describe('CatalogStore: select', () => {
  it('select emits only when its slice changes', () => {
    const store = TestBed.inject(CatalogStore);
    const queries = record(store.select((s) => s.query));
    store.setLevel('advanced');
    store.toggleFavorite(1);
    store.setQuery('rx');
    store.setQuery('rx');
    expect(queries).toEqual(['', 'rx']);
  });

  it('favoritesCount$ does not emit on search or level changes', () => {
    const store = TestBed.inject(CatalogStore);
    const counts = record(store.favoritesCount$);
    store.setQuery('ng');
    store.setLevel('beginner');
    store.toggleFavorite(3);
    store.toggleFavorite(5);
    expect(counts).toEqual([0, 1, 2]);
  });

  it('visible$ filters by level and by the trimmed query, ignoring case', () => {
    const store = TestBed.inject(CatalogStore);
    expect(titles(store)).toHaveLength(5);
    store.setLevel('beginner');
    expect(titles(store)).toEqual(['Angular Signals', 'Angular Forms', 'Testing Angular']);
    store.setQuery('  FORMS ');
    expect(titles(store)).toEqual(['Angular Forms']);
    store.setLevel('advanced');
    expect(titles(store)).toEqual([]);
  });

  it('visible$ does not emit when only favorites change', () => {
    const store = TestBed.inject(CatalogStore);
    const lists = record(store.visible$);
    store.toggleFavorite(1);
    store.toggleFavorite(1);
    expect(lists).toHaveLength(1);
  });
});

describe('CatalogPageComponent', () => {
  function render() {
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const find = <T extends HTMLElement>(testId: string) => el.querySelector<T>(`[data-testid="${testId}"]`);
    const rows = () => [...el.querySelectorAll('[data-testid="course"]')].map((li) => li.firstChild?.textContent?.trim());
    const update = () => fixture.detectChanges();
    return { el, find, rows, update };
  }

  it('shows the courses, filters by the search box and the level, and shows the empty state', () => {
    const page = render();
    expect(page.rows()).toHaveLength(5);
    const input = page.find<HTMLInputElement>('query')!;
    input.value = 'angular';
    input.dispatchEvent(new Event('input'));
    page.update();
    expect(page.rows()).toEqual(['Angular Signals', 'Angular Forms', 'Testing Angular']);
    const select = page.find<HTMLSelectElement>('level')!;
    select.value = 'advanced';
    select.dispatchEvent(new Event('change'));
    page.update();
    expect(page.rows()).toEqual([]);
    expect(page.find('empty')?.textContent?.trim()).toBe('No courses found');
  });

  it('the star button toggles a favorite and the counter follows', () => {
    const page = render();
    expect(page.find('favorites')?.textContent?.trim()).toBe('Favorites: 0');
    expect(page.find('fav-2')?.textContent?.trim()).toBe('☆');
    page.find('fav-2')!.click();
    page.update();
    expect(page.find('fav-2')?.textContent?.trim()).toBe('★');
    expect(page.find('favorites')?.textContent?.trim()).toBe('Favorites: 1');
    expect(TestBed.inject(CatalogStore).snapshot.favoriteIds).toEqual([2]);
  });
});
