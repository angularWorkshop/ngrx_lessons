import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';

import { LearningApi } from './learning-api';
import { LearningApiActions, LessonsSearchActions } from './learning.actions';
import { errorText } from './learning.models';

export const searchLessons = createEffect(
  (actions$ = inject(Actions), api = inject(LearningApi)) =>
    actions$.pipe(
      ofType(LessonsSearchActions.queryChanged),
      switchMap(({ query }) =>
        api.search(query).pipe(
          map((lessons) => LearningApiActions.searchSucceeded({ lessons })),
          catchError((error: unknown) => of(LearningApiActions.searchFailed({ error: errorText(error) }))),
        ),
      ),
    ),
  { functional: true },
);
