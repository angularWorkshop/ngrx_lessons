export interface Course {
  id: number;
  title: string;
}

export interface Payment {
  id: number;
  student: string;
  amount: number;
}

/** Каталог курсов. Этот файл менять не нужно. */
export const COURSES: Course[] = [
  { id: 1, title: 'Angular Basics' },
  { id: 2, title: 'RxJS in Practice' },
  { id: 3, title: 'Angular Signals' },
  { id: 4, title: 'TypeScript Generics' },
  { id: 5, title: 'Angular Forms' },
  { id: 6, title: 'Testing with Vitest' },
  { id: 7, title: 'Angular Router' },
  { id: 8, title: 'CSS Grid Layouts' },
];

/** Платежи студентов. Этот файл менять не нужно. */
export const PAYMENTS: Payment[] = [
  { id: 101, student: 'Anna Petrova', amount: 49 },
  { id: 102, student: 'Boris Kim', amount: 29 },
  { id: 103, student: 'Maria Ivanova', amount: 49 },
  { id: 104, student: 'Dmitry Anisimov', amount: 99 },
  { id: 105, student: 'Elena Sokolova', amount: 29 },
  { id: 106, student: 'Ivan Orlov', amount: 49 },
  { id: 107, student: 'Olga Smirnova', amount: 99 },
];
