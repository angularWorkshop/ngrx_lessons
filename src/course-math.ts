import type { Course, CourseStats, LevelFilter } from './courses.models';

/**
 * Фильтр и сортировка каталога. На настоящем каталоге из тысяч курсов это дорогая работа,
 * поэтому звать её стоит, только когда поменялись курсы, строка поиска или уровень.
 * Возвращает новый массив, исходный не меняет.
 *
 * Этот файл менять не нужно.
 */
export function filterCourses(courses: Course[], query: string, level: LevelFilter): Course[] {
  const text = query.trim().toLowerCase();
  return courses
    .filter((course) => level === 'all' || course.level === level)
    .filter((course) => course.title.toLowerCase().includes(text))
    .sort((a, b) => a.title.localeCompare(b.title));
}

/** Сводка: сколько курсов всего, на сколько записан студент и сколько уроков в них. */
export function buildStats(courses: Course[], enrolledIds: number[]): CourseStats {
  const enrolled = courses.filter((course) => enrolledIds.includes(course.id));
  return {
    total: courses.length,
    enrolled: enrolled.length,
    lessonsLeft: enrolled.reduce((sum, course) => sum + course.lessons, 0),
  };
}
