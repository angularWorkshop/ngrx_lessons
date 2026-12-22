import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, concatMap, map, of } from 'rxjs';

import { LearningApi } from './learning-api';
import { LearningApiActions, LessonPlayerActions } from './learning.actions';
import { errorText } from './learning.models';

export const saveProgress = createEffect(
  (actions$ = inject(Actions), api = inject(LearningApi)) =>
    actions$.pipe(
      ofType(LessonPlayerActions.lessonCompleted),
      concatMap(({ lessonId }) =>
        api.markCompleted(lessonId).pipe(
          map(() => LearningApiActions.progressSaved({ lessonId })),
          catchError((error: unknown) => of(LearningApiActions.progressSaveFailed({ lessonId, error: errorText(error) }))),
        ),
      ),
    ),
  { functional: true },
);
