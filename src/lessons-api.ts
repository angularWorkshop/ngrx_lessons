import { Injectable } from '@angular/core';

export interface Lesson {
  id: number;
  title: string;
  minutes: number;
}

const LESSONS: Lesson[] = [
  { id: 1, title: 'Signals and computed', minutes: 25 },
  { id: 2, title: 'Service store', minutes: 40 },
  { id: 3, title: 'Request race', minutes: 35 },
];

/**
 * Уроки курса. Сервера в StackBlitz нет, поэтому ответ собирается здесь же, с задержкой как у сети: 800 мс.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class LessonsApi {
  lesson(id: number, signal: AbortSignal): Promise<Lesson> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const found = LESSONS.find((lesson) => lesson.id === id);
        if (found) resolve({ ...found });
        else reject(new Error(`Lesson ${id} not found`));
      }, 800);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Request aborted', 'AbortError'));
      });
    });
  }
}
