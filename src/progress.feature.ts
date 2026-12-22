import { createFeature, createReducer, on } from '@ngrx/store';

import { LayoutActions, LessonPageActions, ProgressApiActions } from './progress.actions';
import { initialProgressState } from './progress.models';

/**
 * Фича «прогресс»: редьюсер и селекторы полей selectCourses, selectCompleted, selectTheme.
 * Пройденный урок добавляется новым массивом только в свой курс, массивы других курсов не меняются.
 *
 * Этот файл менять не нужно.
 */
export const progressFeature = createFeature({
  name: 'progress',
  reducer: createReducer(
    initialProgressState,
    on(ProgressApiActions.coursesLoaded, (state, { courses }) => ({ ...state, courses })),
    on(LessonPageActions.lessonCompleted, (state, { courseId, lessonId }) => {
      const done = state.completed[courseId] ?? [];
      if (done.includes(lessonId)) return state;
      return { ...state, completed: { ...state.completed, [courseId]: [...done, lessonId] } };
    }),
    on(LayoutActions.themeToggled, (state) => ({ ...state, theme: state.theme === 'dark' ? ('light' as const) : ('dark' as const) })),
  ),
});
