import type { Lesson, LessonTab } from './lessons.models';

/**
 * TODO: сейчас это заглушки. Собери селекторы из адреса и фичи уроков:
 * id из адреса — целое положительное число или null, вкладка из ?tab= — одна из LESSON_TABS или 'video'.
 * Уроки курса и текущий урок выводятся из этих значений, а не из адреса целиком.
 */
export const selectCourseId = (_state: object): number | null => null;

export const selectLessonId = (_state: object): number | null => null;

export const selectTab = (_state: object): LessonTab => 'video';

export const selectCourseLessons = (_state: object): Lesson[] => [];

export const selectCurrentLesson = (_state: object): Lesson | null => null;

export const selectNextLessonId = (_state: object): number | null => null;
