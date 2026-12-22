export type Level = 'beginner' | 'intermediate' | 'advanced';

export const LEVELS: Level[] = ['beginner', 'intermediate', 'advanced'];

export interface CourseSettings {
  title: string;
  price: number;
  level: Level;
}

export const EMPTY_SETTINGS: CourseSettings = { title: '', price: 0, level: 'beginner' };

/** Те же ли настройки по значению. Этот файл менять не нужно. */
export function sameSettings(a: CourseSettings, b: CourseSettings): boolean {
  return a.title === b.title && a.price === b.price && a.level === b.level;
}
