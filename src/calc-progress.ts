import type { Course, CourseProgress } from './progress.models';

/**
 * Прогресс по одному курсу. Тесты считают, сколько раз её вызвали.
 *
 * Этот файл менять не нужно.
 */
export function calcProgress(course: Course, doneIds: number[]): CourseProgress {
  const done = course.lessonIds.filter((id) => doneIds.includes(id)).length;
  const total = course.lessonIds.length;
  return { title: course.title, done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}
