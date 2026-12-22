import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatLatestFrom } from '@ngrx/operators';
import { Store } from '@ngrx/store';
import { catchError, filter, map, of, switchMap } from 'rxjs';

import { ReviewsApi } from '../../../src/reviews-api';
import { ReviewsApiActions, ReviewsPageActions } from '../../../src/reviews.actions';
import { moderateReview } from '../../../src/reviews.effects';
import { reviewsFeature } from '../../../src/reviews.feature';
import type { ReviewsEffects } from '../../student/context';

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

// Broken copy of loadReviews: the course is read from the store once, when the effect starts.
export const readsCourseOnce: ReviewsEffects = {
  moderateReview,
  loadReviews: createEffect(
    (actions$ = inject(Actions), store = inject(Store), api = inject(ReviewsApi)) => {
      const courseId = store.selectSignal(reviewsFeature.selectCourseId)();
      return actions$.pipe(
        ofType(ReviewsPageActions.opened, ReviewsPageActions.courseSelected),
        concatLatestFrom(() => store.select(reviewsFeature.selectLoadedCourseId)),
        map(([, loadedCourseId]) => (courseId === loadedCourseId ? null : courseId)),
        filter((id): id is number => id !== null),
        switchMap((id) =>
          api.list(id).pipe(
            map((reviews) => ReviewsApiActions.reviewsLoaded({ courseId: id, reviews })),
            catchError((error: unknown) => of(ReviewsApiActions.reviewsLoadFailed({ error: message(error) }))),
          ),
        ),
      );
    },
    { functional: true },
  ),
};
