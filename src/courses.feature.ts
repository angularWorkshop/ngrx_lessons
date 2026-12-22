import { createFeature, createReducer, on } from '@ngrx/store';

import { CoursesApiActions, CoursesPageActions } from './courses.actions';
import { initialCoursesState } from './courses.models';

/**
 * Фича «курсы»: редьюсер и селекторы полей (selectCourses, selectQuery, selectLevel,
 * selectEnrolledIds, selectSidebarOpen), которые createFeature строит сам.
 *
 * Этот файл менять не нужно.
 */
export const coursesFeature = createFeature({
  name: 'courses',
  reducer: createReducer(
    initialCoursesState,
    on(CoursesApiActions.coursesLoaded, (state, { courses }) => ({ ...state, courses })),
    on(CoursesPageActions.queryChanged, (state, { query }) => ({ ...state, query })),
    on(CoursesPageActions.levelChanged, (state, { level }) => ({ ...state, level })),
    on(CoursesPageActions.sidebarToggled, (state) => ({ ...state, sidebarOpen: !state.sidebarOpen })),
    on(CoursesPageActions.enrolled, (state, { courseId }) =>
      state.enrolledIds.includes(courseId) ? state : { ...state, enrolledIds: [...state.enrolledIds, courseId] },
    ),
  ),
});
