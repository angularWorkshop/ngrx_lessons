import { computed } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { getState, patchState, signalStore, withComputed, withState } from '@ngrx/signals';
import { unprotected } from '@ngrx/signals/testing';

import { CatalogPageComponent } from '../../src/catalog-page.component';
import { CoursesCatalogStore } from '../../src/courses-catalog-store';
import { PaymentsStore } from '../../src/payments-store';
import { resetPage, withPagination } from '../../src/pagination.feature';

const ListStore = signalStore(
  withState({ count: 23 }),
  withComputed(({ count }) => ({ total: computed(() => count()) })),
  withPagination(10),
);

function setupList() {
  TestBed.configureTestingModule({ providers: [ListStore] });
  return TestBed.inject(ListStore);
}

const pageInfo = (store: ReturnType<typeof setupList>) => ({
  page: store.currentPage(),
  pageCount: store.pageCount(),
  pageStart: store.pageStart(),
  hasPrevious: store.hasPrevious(),
  hasNext: store.hasNext(),
});

describe('withPagination', () => {
  it('adds page and pageSize to the state and computes the pages from total', () => {
    const store = setupList();
    expect(getState(store)).toEqual({ count: 23, page: 1, pageSize: 10 });
    expect(pageInfo(store)).toEqual({ page: 1, pageCount: 3, pageStart: 0, hasPrevious: false, hasNext: true });
  });

  it('an empty list still has one page', () => {
    const store = setupList();
    patchState(unprotected(store), { count: 0 });
    expect(pageInfo(store)).toEqual({ page: 1, pageCount: 1, pageStart: 0, hasPrevious: false, hasNext: false });
  });

  it('nextPage and previousPage move one page and stop at the ends', () => {
    const store = setupList();
    store.nextPage();
    expect(pageInfo(store)).toMatchObject({ page: 2, pageStart: 10, hasPrevious: true, hasNext: true });
    store.nextPage();
    store.nextPage();
    expect(getState(store).page).toBe(3);
    expect(store.hasNext()).toBe(false);
    store.previousPage();
    store.previousPage();
    store.previousPage();
    expect(getState(store).page).toBe(1);
  });

  it('goToPage keeps the page between 1 and pageCount and drops fractions', () => {
    const store = setupList();
    store.goToPage(9);
    expect(getState(store).page).toBe(3);
    store.goToPage(-2);
    expect(getState(store).page).toBe(1);
    store.goToPage(2.7);
    expect(getState(store).page).toBe(2);
  });

  it('setPageSize changes the size and returns to page 1, a size below 1 is ignored', () => {
    const store = setupList();
    store.goToPage(3);
    store.setPageSize(5);
    expect(getState(store)).toMatchObject({ page: 1, pageSize: 5 });
    expect(store.pageCount()).toBe(5);
    store.setPageSize(0);
    expect(getState(store).pageSize).toBe(5);
  });

  it('when total shrinks, the current page follows the last page', () => {
    const store = setupList();
    store.goToPage(3);
    patchState(unprotected(store), { count: 12 });
    expect(pageInfo(store)).toEqual({ page: 2, pageCount: 2, pageStart: 10, hasPrevious: true, hasNext: false });
  });

  it('resetPage returns the update { page: 1 } for patchState', () => {
    expect(resetPage()).toEqual({ page: 1 });
  });
});

describe('the feature in two stores', () => {
  it('CoursesCatalogStore shows 3 courses per page', () => {
    const store = TestBed.inject(CoursesCatalogStore);
    expect(store.visibleCourses().map((c) => c.id)).toEqual([1, 2, 3]);
    expect(store.pageCount()).toBe(3);
    store.goToPage(3);
    expect(store.visibleCourses().map((c) => c.id)).toEqual([7, 8]);
  });

  it('setQuery filters by title, case-insensitive, and returns to page 1', () => {
    const store = TestBed.inject(CoursesCatalogStore);
    store.goToPage(2);
    store.setQuery('  angular ');
    expect(store.matching()).toHaveLength(4);
    expect(store.currentPage()).toBe(1);
    expect(store.visibleCourses().map((c) => c.title)).toEqual(['Angular Basics', 'Angular Signals', 'Angular Forms']);
  });

  it('PaymentsStore pages by 5, and each store keeps its own page', () => {
    const catalog = TestBed.inject(CoursesCatalogStore);
    const payments = TestBed.inject(PaymentsStore);
    catalog.goToPage(2);
    expect(payments.currentPage()).toBe(1);
    expect(payments.visiblePayments().map((p) => p.id)).toEqual([101, 102, 103, 104, 105]);
    payments.nextPage();
    expect(payments.visiblePayments().map((p) => p.id)).toEqual([106, 107]);
    expect(catalog.currentPage()).toBe(2);
  });

  it('PaymentsStore.add appends a payment and opens the last page', () => {
    const payments = TestBed.inject(PaymentsStore);
    for (let id = 108; id <= 111; id++) payments.add({ id, student: 'New student', amount: 29 });
    expect(payments.pageCount()).toBe(3);
    expect(payments.currentPage()).toBe(3);
    expect(payments.visiblePayments().map((p) => p.id)).toEqual([111]);
  });
});

describe('CatalogPageComponent', () => {
  it('shows the page number and pages with Previous and Next, disabled at the ends', () => {
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const [previous, next] = [...el.querySelectorAll('nav button')] as HTMLButtonElement[];
    const titles = () => [...el.querySelectorAll('[data-testid="course"]')].map((li) => li.textContent?.trim());
    const page = () => el.querySelector('[data-testid="page"]')?.textContent?.trim();

    expect(page()).toBe('Page 1 of 3');
    expect(previous?.disabled).toBe(true);
    next?.click();
    next?.click();
    fixture.detectChanges();
    expect(page()).toBe('Page 3 of 3');
    expect(titles()).toEqual(['Angular Router', 'CSS Grid Layouts']);
    expect(next?.disabled).toBe(true);
    expect(previous?.disabled).toBe(false);

    const input = el.querySelector('input[aria-label="Search courses"]') as HTMLInputElement;
    input.value = 'rxjs';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page()).toBe('Page 1 of 1');
    expect(titles()).toEqual(['RxJS in Practice']);
  });
});
