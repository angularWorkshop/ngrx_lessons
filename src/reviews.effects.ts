import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatLatestFrom } from '@ngrx/operators';
import { Store } from '@ngrx/store';
import { catchError, concatMap, filter, map, of, switchMap } from 'rxjs';

import { ReviewsApi } from './reviews-api';
import { ReviewsApiActions, ReviewsPageActions } from './reviews.actions';
import { reviewsFeature } from './reviews.feature';
import type { Decision } from './reviews.models';

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/**
 * Эффекты модерации отзывов. Код рабочий, менять его не нужно:
 * в этом уроке ты пишешь к нему проверки. Правила поведения — в задании к уроку.
 */
export const loadReviews = createEffect(
  (actions$ = inject(Actions), store = inject(Store), api = inject(ReviewsApi)) =>
    actions$.pipe(
      ofType(ReviewsPageActions.opened, ReviewsPageActions.courseSelected),
      concatLatestFrom(() => [store.select(reviewsFeature.selectCourseId), store.select(reviewsFeature.selectLoadedCourseId)]),
      map(([, courseId, loadedCourseId]) => (courseId === loadedCourseId ? null : courseId)),
      filter((courseId): courseId is number => courseId !== null),
      switchMap((courseId) =>
        api.list(courseId).pipe(
          map((reviews) => ReviewsApiActions.reviewsLoaded({ courseId, reviews })),
          catchError((error: unknown) => of(ReviewsApiActions.reviewsLoadFailed({ error: message(error) }))),
        ),
      ),
    ),
  { functional: true },
);

export const moderateReview = createEffect(
  (actions$ = inject(Actions), api = inject(ReviewsApi)) =>
    actions$.pipe(
      ofType(ReviewsPageActions.approveClicked, ReviewsPageActions.rejectClicked),
      map(({ type, id }) => {
        const decision: Decision = type === ReviewsPageActions.approveClicked.type ? 'approved' : 'rejected';
        return { id, decision };
      }),
      concatMap(({ id, decision }) =>
        api.moderate(id, decision).pipe(
          map(() => ReviewsApiActions.reviewModerated({ id, decision })),
          catchError((error: unknown) => of(ReviewsApiActions.moderationFailed({ id, error: message(error) }))),
        ),
      ),
    ),
  { functional: true },
);
