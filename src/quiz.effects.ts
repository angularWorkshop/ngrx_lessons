import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';

import { LearningApi } from './learning-api';
import { LearningApiActions, QuizPageActions } from './learning.actions';
import { errorText } from './learning.models';

/**
 * Эффект отправки теста.
 *
 * TODO: каждый клик по «Отправить» уходит на сервер, даже если первый ответ ещё не пришёл.
 * Выбери оператор, который подходит отправке формы. Правила — в задании.
 */
export const submitQuiz = createEffect(
  (actions$ = inject(Actions), api = inject(LearningApi)) =>
    actions$.pipe(
      ofType(QuizPageActions.submitClicked),
      mergeMap(({ answers }) =>
        api.submitQuiz(answers).pipe(
          map(({ score }) => LearningApiActions.quizSubmitted({ score })),
          catchError((error: unknown) => of(LearningApiActions.quizSubmitFailed({ error: errorText(error) }))),
        ),
      ),
    ),
  { functional: true },
);
