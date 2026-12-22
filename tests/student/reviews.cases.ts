import type { Action } from '@ngrx/store';
import type { Observable } from 'rxjs';

import { ReviewsApiActions, ReviewsPageActions } from '../../src/reviews.actions';
import { reviewsFeature } from '../../src/reviews.feature';
import type { Review } from '../../src/reviews.models';
import type { StudentCase } from '../student-case';
import type { ReviewsContext } from './context';

const anna: Review = { id: 71, author: 'Anna Petrova', text: 'Clear examples, good pace.', status: 'pending' };
const maria: Review = { id: 81, author: 'Maria Ivanova', text: 'Too fast in the second half.', status: 'pending' };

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
  {
    name: 'no request when the reviews of this course are already loaded',
    run: ({ actions$, store, api, loadReviews$ }) => {
      store.overrideSelector(reviewsFeature.selectLoadedCourseId, 7);
      const dispatched = collect(loadReviews$);
      actions$.next(ReviewsPageActions.opened());
      expect(api.lists).toHaveLength(0);
      expect(dispatched).toEqual([]);
    },
  },
  {
    name: 'the course is read from the store at every action',
    run: ({ actions$, store, api, loadReviews$ }) => {
      collect(loadReviews$);
      store.overrideSelector(reviewsFeature.selectCourseId, 8);
      store.refreshState();
      actions$.next(ReviewsPageActions.courseSelected({ courseId: 8 }));
      expect(api.listRequest(0).courseId).toBe(8);
    },
  },
  {
    name: 'a failed request becomes Reviews Load Failed with the error text, and the effect still loads after it',
    run: ({ actions$, store, api, loadReviews$ }) => {
      const dispatched = collect(loadReviews$);
      actions$.next(ReviewsPageActions.opened());
      api.listRequest(0).fail(new Error('Course 7 not found'));
      expect(dispatched).toEqual([ReviewsApiActions.reviewsLoadFailed({ error: 'Course 7 not found' })]);
      store.overrideSelector(reviewsFeature.selectCourseId, 8);
      store.refreshState();
      actions$.next(ReviewsPageActions.courseSelected({ courseId: 8 }));
      api.listRequest(1).respond([maria]);
      expect(dispatched.at(-1)).toEqual(ReviewsApiActions.reviewsLoaded({ courseId: 8, reviews: [maria] }));
    },
  },
  {
    name: 'a new course cancels the request in flight; its late answer is not dispatched',
    run: ({ actions$, store, api, loadReviews$ }) => {
      const dispatched = collect(loadReviews$);
      actions$.next(ReviewsPageActions.opened());
      store.overrideSelector(reviewsFeature.selectCourseId, 8);
      store.refreshState();
      actions$.next(ReviewsPageActions.courseSelected({ courseId: 8 }));
      expect(api.listRequest(0).canceled).toBe(true);
      api.listRequest(1).respond([maria]);
      api.listRequest(0).respond([anna]);
      expect(dispatched).toEqual([ReviewsApiActions.reviewsLoaded({ courseId: 8, reviews: [maria] })]);
    },
  },
  {
    name: 'Approve Clicked sends approved, Reject Clicked sends rejected; a failure keeps the review id',
    run: ({ actions$, api, moderateReview$ }) => {
      const dispatched = collect(moderateReview$);
      actions$.next(ReviewsPageActions.rejectClicked({ id: 71 }));
      expect(api.moderationRequest(0)).toMatchObject({ id: 71, decision: 'rejected' });
      api.moderationRequest(0).respond();
      actions$.next(ReviewsPageActions.approveClicked({ id: 81 }));
      expect(api.moderationRequest(1)).toMatchObject({ id: 81, decision: 'approved' });
      api.moderationRequest(1).fail(new Error('Review 81 was deleted'));
      expect(dispatched).toEqual([
        ReviewsApiActions.reviewModerated({ id: 71, decision: 'rejected' }),
        ReviewsApiActions.moderationFailed({ id: 81, error: 'Review 81 was deleted' }),
      ]);
    },
  },
  {
    name: 'decisions go to the server one at a time, in click order',
    run: ({ actions$, api, moderateReview$ }) => {
      collect(moderateReview$);
      actions$.next(ReviewsPageActions.approveClicked({ id: 71 }));
      actions$.next(ReviewsPageActions.rejectClicked({ id: 81 }));
      expect(api.moderations).toHaveLength(1);
      api.moderationRequest(0).respond();
      expect(api.moderations).toHaveLength(2);
      expect(api.moderationRequest(1).id).toBe(81);
    },
  },
];
