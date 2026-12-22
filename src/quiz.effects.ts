import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of } from 'rxjs';

import { LearningApi } from './learning-api';
import { LearningApiActions, QuizPageActions } from './learning.actions';
import { errorText } from './learning.models';

export const submitQuiz = createEffect(
  (actions$ = inject(Actions), api = inject(LearningApi)) =>
    actions$.pipe(
      ofType(QuizPageActions.submitClicked),
      exhaustMap(({ answers }) =>
        api.submitQuiz(answers).pipe(
          map(({ score }) => LearningApiActions.quizSubmitted({ score })),
          catchError((error: unknown) => of(LearningApiActions.quizSubmitFailed({ error: errorText(error) }))),
        ),
      ),
    ),
  { functional: true },
);
