import { getRouterSelectors } from '@ngrx/router-store';
import { createSelector } from '@ngrx/store';

import { lessonsFeature } from './lessons.feature';
import { LESSON_TABS, type LessonTab } from './lessons.models';

const { selectRouteParam, selectQueryParam } = getRouterSelectors();

const toId = (value: string | undefined): number | null => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export const selectCourseId = createSelector(selectRouteParam('courseId'), toId);

export const selectLessonId = createSelector(selectRouteParam('lessonId'), toId);

export const selectTab = createSelector(selectQueryParam('tab'), (tab): LessonTab =>
  LESSON_TABS.find((known) => known === tab) ?? 'video',
);

export const selectCourseLessons = createSelector(lessonsFeature.selectLessons, selectCourseId, (lessons, courseId) =>
  lessons.filter((lesson) => lesson.courseId === courseId).sort((a, b) => a.order - b.order),
);

export const selectCurrentLesson = createSelector(
  selectCourseLessons,
  selectLessonId,
  (lessons, lessonId) => lessons.find((lesson) => lesson.id === lessonId) ?? null,
);

export const selectNextLessonId = createSelector(selectCourseLessons, selectCurrentLesson, (lessons, current) => {
  if (!current) return null;
  return lessons[lessons.indexOf(current) + 1]?.id ?? null;
});
