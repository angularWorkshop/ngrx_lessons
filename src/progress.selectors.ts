import { createSelector } from '@ngrx/store';

import { calcProgress } from './calc-progress';
import { progressFeature } from './progress.feature';

const NO_LESSONS: number[] = [];

export const selectCourseProgress = (courseId: number) => {
  const selectCourse = createSelector(progressFeature.selectCourses, (courses) =>
    courses.find((course) => course.id === courseId),
  );
  const selectDoneIds = createSelector(progressFeature.selectCompleted, (completed) => completed[courseId] ?? NO_LESSONS);
  return createSelector(selectCourse, selectDoneIds, (course, doneIds) => (course ? calcProgress(course, doneIds) : null));
};

export type CourseProgressSelector = ReturnType<typeof selectCourseProgress>;
