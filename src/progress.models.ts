export interface Course {
  id: number;
  title: string;
  lessonIds: number[];
}

export interface CourseProgress {
  title: string;
  done: number;
  total: number;
  percent: number;
}

/**
 * Состояние фичи «прогресс»: курсы, пройденные уроки по id курса и тема оформления.
 *
 * Этот файл менять не нужно.
 */
export interface ProgressState {
  courses: Course[];
  completed: Record<number, number[]>;
  theme: 'dark' | 'light';
}

export const initialProgressState: ProgressState = {
  courses: [],
  completed: {},
  theme: 'dark',
};
