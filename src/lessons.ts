export interface Lesson {
  id: number;
  title: string;
}

/**
 * Уроки курса по порядку. Этот файл менять не нужно.
 */
export const LESSONS: readonly Lesson[] = [
  { id: 1, title: 'Components' },
  { id: 2, title: 'Templates' },
  { id: 3, title: 'Signals' },
  { id: 4, title: 'Services' },
  { id: 5, title: 'Routing' },
];
