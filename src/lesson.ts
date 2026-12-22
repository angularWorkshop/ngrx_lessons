export interface Lesson {
  id: number;
  title: string;
  done: boolean;
}

export type LessonFilter = 'all' | 'todo' | 'done';

export interface Progress {
  done: number;
  total: number;
  percent: number;
}

/** Same lesson with the same data: the old object can stay in the state. */
export function sameLesson(a: Lesson, b: Lesson): boolean {
  return a.id === b.id && a.title === b.title && a.done === b.done;
}
