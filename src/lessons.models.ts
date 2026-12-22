/**
 * Урок курса. order — место урока в курсе, начиная с 1.
 *
 * Этот файл менять не нужно.
 */
export interface Lesson {
  id: number;
  courseId: number;
  order: number;
  title: string;
}

/** Вкладки страницы урока, они же значения query-параметра tab. */
export type LessonTab = 'video' | 'notes' | 'quiz';

export const LESSON_TABS: readonly LessonTab[] = ['video', 'notes', 'quiz'];
