export type Level = 'beginner' | 'advanced';
export type LevelFilter = Level | 'all';

export interface Course {
  id: number;
  title: string;
  level: Level;
  lessons: number;
}

/** Строка списка: курс и отметка «записан». */
export interface CourseCard {
  id: number;
  title: string;
  level: Level;
  enrolled: boolean;
}

export interface CourseStats {
  total: number;
  enrolled: number;
  lessonsLeft: number;
}

/**
 * Состояние фичи «курсы».
 *
 * Этот файл менять не нужно.
 */
export interface CoursesState {
  courses: Course[];
  query: string;
  level: LevelFilter;
  enrolledIds: number[];
  sidebarOpen: boolean;
}

export const initialCoursesState: CoursesState = {
  courses: [],
  query: '',
  level: 'all',
  enrolledIds: [],
  sidebarOpen: false,
};
