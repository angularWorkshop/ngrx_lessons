export type Level = 'all' | 'beginner' | 'advanced';

export interface Course {
  id: number;
  title: string;
  level: Exclude<Level, 'all'>;
}

export const COURSES: Course[] = [
  { id: 1, title: 'Angular Signals', level: 'beginner' },
  { id: 2, title: 'RxJS Operators', level: 'advanced' },
  { id: 3, title: 'Angular Forms', level: 'beginner' },
  { id: 4, title: 'NgRx Effects', level: 'advanced' },
  { id: 5, title: 'Testing Angular', level: 'beginner' },
];
