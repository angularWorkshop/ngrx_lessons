import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, mergeMap, map, of } from 'rxjs';

import { ReviewsApi } from '../../../src/reviews-api';
import { ReviewsApiActions, ReviewsPageActions } from '../../../src/reviews.actions';
import { loadReviews } from '../../../src/reviews.effects';
import type { Decision } from '../../../src/reviews.models';
import type { ReviewsEffects } from '../../student/context';

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

// Broken copy of moderateReview: mergeMap sends every decision at once, the server may get them in any order.
export const moderatesInParallel: ReviewsEffects = {
  loadReviews,
  moderateReview: createEffect(
    (actions$ = inject(Actions), api = inject(ReviewsApi)) =>
      actions$.pipe(
        ofType(ReviewsPageActions.approveClicked, ReviewsPageActions.rejectClicked),
        map(({ type, id }) => {
          const decision: Decision = type === ReviewsPageActions.approveClicked.type ? 'approved' : 'rejected';
          return { id, decision };
        }),
        mergeMap(({ id, decision }) =>
          api.moderate(id, decision).pipe(
            map(() => ReviewsApiActions.reviewModerated({ id, decision })),
            catchError((error: unknown) => of(ReviewsApiActions.moderationFailed({ id, error: message(error) }))),
          ),
        ),
      ),
    { functional: true },
  ),
};
