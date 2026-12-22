import { Injectable } from '@angular/core';

import type { Lesson } from './lesson';

const LESSONS: Lesson[] = [
  { id: 1, title: 'Where state lives', done: true },
  { id: 2, title: 'Signal service store', done: true },
  { id: 3, title: 'Request race', done: false },
  { id: 4, title: 'Optimistic update', done: false },
  { id: 5, title: 'SignalStore basics', done: false },
];

/**
 * Уроки курса. Сервера в StackBlitz нет, поэтому ответ собирается здесь же, с задержкой как у сети.
 * Как настоящий сервер, каждый ответ — новые объекты, даже если данные не изменились.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class LessonsApi {
  list(): Promise<Lesson[]> {
    return new Promise((resolve) => setTimeout(() => resolve(LESSONS.map((lesson) => ({ ...lesson }))), 400));
  }
}
