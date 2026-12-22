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

// Broken copy of loadReviews: it asks the server again even when the reviews of this course are loaded.
export const ignoresLoadedCourse: ReviewsEffects = {
  moderateReview,
  loadReviews: createEffect(
    (actions$ = inject(Actions), store = inject(Store), api = inject(ReviewsApi)) =>
      actions$.pipe(
        ofType(ReviewsPageActions.opened, ReviewsPageActions.courseSelected),
        concatLatestFrom(() => store.select(reviewsFeature.selectCourseId)),
        map(([, courseId]) => courseId),
        filter((courseId): courseId is number => courseId !== null),
        switchMap((courseId) =>
          api.list(courseId).pipe(
            map((reviews) => ReviewsApiActions.reviewsLoaded({ courseId, reviews })),
            catchError((error: unknown) => of(ReviewsApiActions.reviewsLoadFailed({ error: message(error) }))),
          ),
        ),
      ),
    { functional: true },
  ),
};
