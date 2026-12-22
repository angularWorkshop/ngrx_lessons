export type CourseLevel = 'beginner' | 'advanced';

export interface CatalogCourse {
  id: number;
  title: string;
  level: CourseLevel;
  free: boolean;
}

/** Каталог курсов. Сервера нет: в этом уроке важен адрес страницы, а не загрузка. Этот файл менять не нужно. */
export const COURSES: CatalogCourse[] = [
  { id: 1, title: 'Angular basics', level: 'beginner', free: true },
  { id: 2, title: 'Angular forms', level: 'beginner', free: false },
  { id: 3, title: 'RxJS in practice', level: 'advanced', free: false },
  { id: 4, title: 'Signals in depth', level: 'advanced', free: true },
  { id: 5, title: 'TypeScript basics', level: 'beginner', free: true },
];
