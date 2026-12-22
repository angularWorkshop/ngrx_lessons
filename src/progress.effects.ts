import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';

import { LearningApi } from './learning-api';
import { LearningApiActions, LessonPlayerActions } from './learning.actions';
import { errorText } from './learning.models';

/**
 * Эффект сохранения прогресса.
 *
 * TODO: отметки «урок пройден» уходят на сервер все сразу и подтверждаются в случайном порядке.
 * Выбери оператор, который подходит сохранению. Правила — в задании.
 */
export const saveProgress = createEffect(
  (actions$ = inject(Actions), api = inject(LearningApi)) =>
    actions$.pipe(
      ofType(LessonPlayerActions.lessonCompleted),
      mergeMap(({ lessonId }) =>
        api.markCompleted(lessonId).pipe(
          map(() => LearningApiActions.progressSaved({ lessonId })),
          catchError((error: unknown) => of(LearningApiActions.progressSaveFailed({ lessonId, error: errorText(error) }))),
        ),
      ),
    ),
  { functional: true },
);
