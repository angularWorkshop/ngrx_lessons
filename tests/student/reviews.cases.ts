import type { Action } from '@ngrx/store';
import type { Observable } from 'rxjs';

import { ReviewsApiActions, ReviewsPageActions } from '../../src/reviews.actions';
import { reviewsFeature } from '../../src/reviews.feature';
import type { Review } from '../../src/reviews.models';
import type { StudentCase } from '../student-case';
import type { ReviewsContext } from './context';

const anna: Review = { id: 71, author: 'Anna Petrova', text: 'Clear examples, good pace.', status: 'pending' };

/** Subscribes to an effect and returns the array its actions land in. */
const collect = (effect$: Observable<Action>): Action[] => {
  const dispatched: Action[] = [];
  effect$.subscribe((action) => dispatched.push(action));
  return dispatched;
};

export const cases: StudentCase<ReviewsContext>[] = [
  {
    name: 'Opened asks for the reviews of the course from the store',
    run: ({ actions$, api, loadReviews$ }) => {
      const dispatched = collect(loadReviews$);
      actions$.next(ReviewsPageActions.opened());
      expect(api.lists).toHaveLength(1);
      expect(api.listRequest(0).courseId).toBe(7);
      expect(dispatched).toEqual([]);
    },
  },
  {
    name: 'an answer becomes Reviews Loaded with the course id',
    run: ({ actions$, api, loadReviews$ }) => {
      const dispatched = collect(loadReviews$);
      actions$.next(ReviewsPageActions.opened());
      api.listRequest(0).respond([anna]);
      expect(dispatched).toEqual([ReviewsApiActions.reviewsLoaded({ courseId: 7, reviews: [anna] })]);
    },
  },
  // TODO: add checks for the rest of the behavior rules from the task.
  // Each check gets its own fresh context. MockStore runs no reducers: to change what the effect
  // reads from the store, use store.overrideSelector(reviewsFeature.selectCourseId, 8) and store.refreshState().
  // The checks must pass on the real effects and catch every broken copy in tests/unit/mutants/.
];
