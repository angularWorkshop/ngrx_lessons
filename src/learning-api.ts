import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';

import type { Lesson } from './learning.models';

const LESSONS: Lesson[] = [
  { id: 1, title: 'Signals' },
  { id: 2, title: 'Signal inputs' },
  { id: 3, title: 'Resource' },
  { id: 4, title: 'Router' },
];

/**
 * API учебной платформы. Сервера в StackBlitz нет, ответы собираются здесь же с задержкой как у сети.
 * В тестах вместо него ненастоящий API: тест сам решает, когда и чем ответит каждый запрос.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class LearningApi {
  search(query: string): Observable<Lesson[]> {
    const text = query.toLowerCase();
    return of(LESSONS.filter((lesson) => lesson.title.toLowerCase().includes(text))).pipe(delay(400));
  }

  markCompleted(lessonId: number): Observable<void> {
    return of(lessonId).pipe(
      delay(300),
      map(() => undefined),
    );
  }

  submitQuiz(answers: number[]): Observable<{ score: number }> {
    return of({ score: answers.length * 10 }).pipe(delay(800));
  }
}
