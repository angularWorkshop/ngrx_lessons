import { createSelector } from '@ngrx/store';

import { calcProgress } from './calc-progress';
import { progressFeature } from './progress.feature';

/**
 * Селектор прогресса по одному курсу.
 *
 * TODO: селектор правильно считает прогресс, но пересчитывает его после любого действия:
 * смена темы или урок в другом курсе снова зовут calcProgress. Сделай так, чтобы прогресс курса
 * пересчитывался, только когда поменялся сам курс или его пройденные уроки. Правила — в задании.
 */
export const selectCourseProgress = (courseId: number) =>
  createSelector(progressFeature.selectProgressState, (state) => {
    const course = state.courses.find((item) => item.id === courseId);
    return course ? calcProgress(course, state.completed[courseId] ?? []) : null;
  });

export type CourseProgressSelector = ReturnType<typeof selectCourseProgress>;
