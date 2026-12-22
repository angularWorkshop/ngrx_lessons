import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import type { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable, Subject } from 'rxjs';

import { ReviewsApi } from '../../src/reviews-api';
import { loadReviews, moderateReview } from '../../src/reviews.effects';
import { initialReviewsState } from '../../src/reviews.models';
import { FakeReviewsApi } from './fake-api';

/** The effects under test: the real ones from src/reviews.effects.ts or a broken copy. */
export interface ReviewsEffects {
  loadReviews: () => Observable<Action>;
  moderateReview: () => Observable<Action>;
}

/** What every check receives. */
export interface ReviewsContext {
  /** the stream the effects listen to: actions$.next(action) is a dispatched action */
  actions$: Subject<Action>;
  /** MockStore: no reducers run; the state is { reviews: { ...initialReviewsState, courseId: 7 } } */
  store: MockStore;
  api: FakeReviewsApi;
  /** the output of each effect: subscribe to see the actions it dispatches */
  loadReviews$: Observable<Action>;
  moderateReview$: Observable<Action>;
}

let previousStore: MockStore | undefined;

/**
 * Builds a new TestBed module for one check: provideMockActions instead of the real Actions,
 * provideMockStore instead of Store, FakeReviewsApi instead of ReviewsApi.
 * The effects are created inside the injection context, so their inject() calls get these fakes.
 * Selectors overridden by the previous check are reset first: overrideSelector outlives TestBed.
 */
export function makeContext(effects: ReviewsEffects = { loadReviews, moderateReview }): ReviewsContext {
  previousStore?.resetSelectors();
  TestBed.resetTestingModule();
  const actions$ = new Subject<Action>();
  const api = new FakeReviewsApi();
  TestBed.configureTestingModule({
    providers: [
      provideMockActions(() => actions$),
      provideMockStore({ initialState: { reviews: { ...initialReviewsState, courseId: 7 } } }),
      { provide: ReviewsApi, useValue: api },
    ],
  });
  const store = TestBed.inject(MockStore);
  previousStore = store;
  return {
    actions$,
    store,
    api,
    loadReviews$: TestBed.runInInjectionContext(() => effects.loadReviews()),
    moderateReview$: TestBed.runInInjectionContext(() => effects.moderateReview()),
  };
}
