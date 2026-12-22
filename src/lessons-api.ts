import { Injectable } from '@angular/core';
import { Observable, timer, map } from 'rxjs';

export type CourseId = 'angular' | 'rxjs' | 'ngrx';

export interface Lesson {
  id: number;
  title: string;
}

const LESSONS: Record<CourseId, Lesson[]> = {
  angular: [
    { id: 1, title: 'Components' },
    { id: 2, title: 'Signals' },
    { id: 3, title: 'Services' },
  ],
  rxjs: [
    { id: 4, title: 'Observables' },
    { id: 5, title: 'Operators' },
  ],
  ngrx: [],
};

/**
 * Уроки курса. Сервера в StackBlitz нет: ответ приходит через 500 мс.
 * Как у HttpClient, каждый subscribe — это отдельный запрос.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class LessonsApi {
  lessons(courseId: CourseId): Observable<Lesson[]> {
    return timer(500).pipe(map(() => [...LESSONS[courseId]]));
  }
}
