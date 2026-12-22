import { InjectionToken, type Signal } from '@angular/core';

export interface Lesson {
  id: number;
  title: string;
  done: boolean;
}

export type LessonFilter = 'all' | 'todo' | 'done';

export const LESSONS: Lesson[] = [
  { id: 1, title: 'Signals', done: true },
  { id: 2, title: 'Service store', done: false },
  { id: 3, title: 'SignalStore', done: false },
  { id: 4, title: 'NgRx Store', done: false },
];

/**
 * То, что видит экран: одинаково для всех трёх реализаций.
 * Компонент знает только этот интерфейс и токен CHECKLIST.
 *
 * Этот файл менять не нужно.
 */
export interface Checklist {
  readonly visible: Signal<Lesson[]>;
  readonly lessons: Signal<Lesson[]>;
  readonly filter: Signal<LessonFilter>;
  readonly remaining: Signal<number>;
  toggle(id: number): void;
  setFilter(filter: LessonFilter): void;
}

export const CHECKLIST = new InjectionToken<Checklist>('CHECKLIST');

export function filterLessons(lessons: Lesson[], filter: LessonFilter): Lesson[] {
  if (filter === 'all') return lessons;
  return lessons.filter((lesson) => lesson.done === (filter === 'done'));
}

export function toggleLesson(lessons: Lesson[], id: number): Lesson[] {
  return lessons.map((lesson) => (lesson.id === id ? { ...lesson, done: !lesson.done } : lesson));
}
