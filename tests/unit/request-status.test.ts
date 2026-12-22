import { TestBed } from '@angular/core/testing';
import { getState, patchState, signalStore, withState } from '@ngrx/signals';
import { unprotected } from '@ngrx/signals/testing';

import { CoursesApi, ReviewsApi, type Course } from '../../src/api';
import { CoursesPageComponent } from '../../src/courses-page.component';
import { CoursesStore } from '../../src/courses-store';
import { setError, setFulfilled, setPending, withRequestStatus } from '../../src/request-status.feature';
import { ReviewsStore } from '../../src/reviews-store';
import { FakeCoursesApi, FakeReviewsApi } from './fakes';

const basics: Course = { id: 1, title: 'Angular Basics', lessons: 12 };
const rxjs: Course = { id: 2, title: 'RxJS in Practice', lessons: 9 };

describe('withRequestStatus', () => {
  const TestStore = signalStore(withState({ items: [] as string[] }), withRequestStatus());

  function setup() {
    TestBed.configureTestingModule({ providers: [TestStore] });
    return TestBed.inject(TestStore);
  }

  it('adds requestStatus: idle to the state, next to the store own state', () => {
    const store = setup();
    expect(getState(store)).toEqual({ items: [], requestStatus: 'idle' });
    expect(store.isPending()).toBe(false);
    expect(store.isFulfilled()).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('setPending, setFulfilled and setError return parts of the state for patchState', () => {
    expect(setPending()).toEqual({ requestStatus: 'pending' });
    expect(setFulfilled()).toEqual({ requestStatus: 'fulfilled' });
    expect(setError(new Error('Timeout'))).toEqual({ requestStatus: { error: 'Timeout' } });
    expect(setError('Offline')).toEqual({ requestStatus: { error: 'Offline' } });
  });

  it('isPending, isFulfilled and error follow requestStatus', () => {
    const store = setup();
    patchState(unprotected(store), setPending());
    expect([store.isPending(), store.isFulfilled(), store.error()]).toEqual([true, false, null]);
    patchState(unprotected(store), setFulfilled());
    expect([store.isPending(), store.isFulfilled(), store.error()]).toEqual([false, true, null]);
    patchState(unprotected(store), setError(new Error('Timeout')));
    expect([store.isPending(), store.isFulfilled(), store.error()]).toEqual([false, false, 'Timeout']);
  });
});

describe('CoursesStore', () => {
  function setup() {
    const api = new FakeCoursesApi();
    TestBed.configureTestingModule({ providers: [{ provide: CoursesApi, useValue: api }] });
    return { api, store: TestBed.inject(CoursesStore) };
  }

  it('load sets pending at once, then courses and fulfilled', () => {
    const { api, store } = setup();
    store.load();
    expect(store.requestStatus()).toBe('pending');
    api.call(0).respond([basics, rxjs]);
    expect(store.courses()).toEqual([basics, rxjs]);
    expect(store.requestStatus()).toBe('fulfilled');
  });

  it('load while a request is running is ignored: one request', () => {
    const { api, store } = setup();
    store.load();
    store.load();
    store.load();
    expect(api.calls).toHaveLength(1);
    api.call(0).respond([basics]);
    store.load();
    expect(api.calls).toHaveLength(2);
  });

  it('an error keeps the courses loaded before and goes to error', () => {
    const { api, store } = setup();
    store.load();
    api.call(0).respond([basics]);
    store.load();
    api.call(1).fail(new Error('Server unavailable'));
    expect(store.error()).toBe('Server unavailable');
    expect(store.isPending()).toBe(false);
    expect(store.courses()).toEqual([basics]);
  });

  it('after an error load works again', () => {
    const { api, store } = setup();
    store.load();
    api.call(0).fail(new Error('Server unavailable'));
    store.load();
    expect(api.calls).toHaveLength(2);
    expect(store.error()).toBeNull();
    expect(store.isPending()).toBe(true);
    api.call(1).respond([rxjs]);
    expect(store.courses()).toEqual([rxjs]);
  });
});

describe('ReviewsStore uses the same feature', () => {
  function setup() {
    const api = new FakeReviewsApi();
    TestBed.configureTestingModule({ providers: [{ provide: ReviewsApi, useValue: api }] });
    return { api, store: TestBed.inject(ReviewsStore) };
  }

  it('submit goes pending → fulfilled', async () => {
    const { api, store } = setup();
    void store.submit(1, 'Clear and short');
    expect(store.isPending()).toBe(true);
    await api.resolve();
    expect(store.isFulfilled()).toBe(true);
  });

  it('a failed submit shows the error', async () => {
    const { api, store } = setup();
    void store.submit(1, '');
    await api.reject(new Error('Empty review for course 1'));
    expect(store.error()).toBe('Empty review for course 1');
  });
});

describe('CoursesPageComponent', () => {
  function render() {
    const api = new FakeCoursesApi();
    TestBed.configureTestingModule({ providers: [{ provide: CoursesApi, useValue: api }] });
    const fixture = TestBed.createComponent(CoursesPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const text = (id: string) => el.querySelector(`[data-testid="${id}"]`)?.textContent?.trim();
    return { api, fixture, el, text };
  }

  it('loads the courses when it opens: Loading courses… then the list', () => {
    const { api, fixture, el, text } = render();
    expect(api.calls).toHaveLength(1);
    expect(text('loading')).toBe('Loading courses…');
    api.call(0).respond([basics, rxjs]);
    fixture.detectChanges();
    expect(text('loading')).toBeUndefined();
    expect([...el.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual([
      'Angular Basics (12 lessons)',
      'RxJS in Practice (9 lessons)',
    ]);
  });

  it('shows the error with Retry, Retry starts a new request', () => {
    const { api, fixture, el, text } = render();
    api.call(0).fail(new Error('Server unavailable'));
    fixture.detectChanges();
    expect(text('error')).toBe('Failed to load courses: Server unavailable');
    const retry = [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Retry');
    retry?.click();
    fixture.detectChanges();
    expect(api.calls).toHaveLength(2);
    expect(text('error')).toBeUndefined();
    expect(text('loading')).toBe('Loading courses…');
  });

  it('shows No courses yet only after an empty successful response', () => {
    const { api, fixture, text } = render();
    expect(text('empty')).toBeUndefined();
    api.call(0).respond([]);
    fixture.detectChanges();
    expect(text('empty')).toBe('No courses yet');
  });
});
