import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';

import { LearningApi } from './learning-api';
import { LearningApiActions, LessonsSearchActions } from './learning.actions';
import { errorText } from './learning.models';

/**
 * Эффект поиска уроков.
 *
 * TODO: на каждую строку поиска уходит запрос, и все ответы попадают в Store в том порядке,
 * в каком пришли. Выбери оператор, который подходит поиску. Правила — в задании.
 */
export const searchLessons = createEffect(
  (actions$ = inject(Actions), api = inject(LearningApi)) =>
    actions$.pipe(
      ofType(LessonsSearchActions.queryChanged),
      mergeMap(({ query }) =>
        api.search(query).pipe(
          map((lessons) => LearningApiActions.searchSucceeded({ lessons })),
          catchError((error: unknown) => of(LearningApiActions.searchFailed({ error: errorText(error) }))),
        ),
      ),
    ),
  { functional: true },
);
