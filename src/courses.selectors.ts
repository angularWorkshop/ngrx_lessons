import { createSelector } from '@ngrx/store';

import { coursesFeature } from './courses.feature';
import type { Course, CourseCard, CourseStats } from './courses.models';

/**
 * Селекторы списка курсов.
 *
 * TODO: собери три селектора из селекторов полей фичи и готовых filterCourses и buildStats
 * из course-math.ts. Каждый должен пересчитываться, только когда поменялись нужные ему данные.
 * Правила — в задании.
 */
export const selectFilteredCourses = createSelector(coursesFeature.selectCoursesState, (): Course[] => []);

export const selectCourseCards = createSelector(coursesFeature.selectCoursesState, (): CourseCard[] => []);

export const selectCourseStats = createSelector(
  coursesFeature.selectCoursesState,
  (): CourseStats => ({ total: 0, enrolled: 0, lessonsLeft: 0 }),
);
