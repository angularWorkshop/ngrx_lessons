import { Injectable } from '@angular/core';

export interface LessonDetails {
  courseId: number;
  id: number;
  title: string;
  content: string;
  notes: string;
}

/**
 * Урок курса. Сервера в StackBlitz нет, поэтому урок собирается здесь же, с задержкой как у сети: 400 мс.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class LessonsApi {
  lesson(courseId: number, lessonId: number, signal: AbortSignal): Promise<LessonDetails> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        resolve({
          courseId,
          id: lessonId,
          title: `Lesson ${lessonId}`,
          content: `Theory of lesson ${lessonId} in course ${courseId}`,
          notes: 'No notes yet',
        });
      }, 400);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Request aborted', 'AbortError'));
      });
    });
  }
}
