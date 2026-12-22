import { createSelector } from '@ngrx/store';

import { buildStats, filterCourses } from './course-math';
import { coursesFeature } from './courses.feature';
import type { CourseCard } from './courses.models';

const { selectCourses, selectQuery, selectLevel, selectEnrolledIds } = coursesFeature;

export const selectFilteredCourses = createSelector(selectCourses, selectQuery, selectLevel, filterCourses);

export const selectCourseCards = createSelector(selectFilteredCourses, selectEnrolledIds, (courses, enrolledIds) =>
  courses.map(
    (course): CourseCard => ({
      id: course.id,
      title: course.title,
      level: course.level,
      enrolled: enrolledIds.includes(course.id),
    }),
  ),
);

export const selectCourseStats = createSelector(selectCourses, selectEnrolledIds, buildStats);
