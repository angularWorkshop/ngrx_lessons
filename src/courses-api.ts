import { Injectable } from '@angular/core';

export interface CourseCard {
  id: number;
  title: string;
  /** Пройдено уроков, в процентах: от 0 до 100. */
  progress: number;
}

const MY_COURSES: CourseCard[] = [
  { id: 1, title: 'Angular basics', progress: 100 },
  { id: 2, title: 'RxJS in practice', progress: 40 },
  { id: 3, title: 'TypeScript generics', progress: 0 },
];

/**
 * Курсы студента для дашборда. Сервера в StackBlitz нет, поэтому ответ собирается здесь же,
 * с задержкой как у сети: 700 мс. Каждый третий запрос падает с ошибкой «Server unavailable»,
 * чтобы было на чём проверить кнопку «Retry».
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class CoursesApi {
  private requests = 0;

  myCourses(signal: AbortSignal): Promise<CourseCard[]> {
    const failing = ++this.requests % 3 === 0;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (failing) reject(new Error('Server unavailable'));
        else resolve(MY_COURSES.map((course) => ({ ...course })));
      }, 700);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Request aborted', 'AbortError'));
      });
    });
  }
}
