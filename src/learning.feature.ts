import { createFeature, createReducer, on } from '@ngrx/store';

import { LearningApiActions, QuizPageActions } from './learning.actions';
import { initialLearningState } from './learning.models';

/**
 * Фича «обучение»: редьюсер и селекторы полей.
 *
 * Этот файл менять не нужно.
 */
export const learningFeature = createFeature({
  name: 'learning',
  reducer: createReducer(
    initialLearningState,
    on(LearningApiActions.searchSucceeded, (state, { lessons }) => ({ ...state, results: lessons })),
    on(LearningApiActions.progressSaved, (state, { lessonId }) => ({ ...state, savedIds: [...state.savedIds, lessonId] })),
    on(QuizPageActions.submitClicked, (state) =>
      state.quizStatus === 'submitting' ? state : { ...state, quizStatus: 'submitting' as const, error: null },
    ),
    on(LearningApiActions.quizSubmitted, (state, { score }) => ({ ...state, quizStatus: 'submitted' as const, score })),
    on(LearningApiActions.quizSubmitFailed, (state, { error }) => ({ ...state, quizStatus: 'error' as const, error })),
  ),
});
