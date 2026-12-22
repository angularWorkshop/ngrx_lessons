export interface CourseLesson {
  id: number;
  title: string;
}

/** Уроки курса «RxJS для Angular». Этот файл менять не нужно. */
export const COURSE_LESSONS: CourseLesson[] = [
  { id: 1, title: 'Streams and subscriptions' },
  { id: 2, title: 'Operators' },
  { id: 3, title: 'Subjects' },
  { id: 4, title: 'Error handling' },
];
