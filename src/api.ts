import { Injectable } from '@angular/core';
import { Observable, map, timer } from 'rxjs';

export interface Course {
  id: number;
  title: string;
  lessons: number;
}

const COURSES: Course[] = [
  { id: 1, title: 'Angular Basics', lessons: 12 },
  { id: 2, title: 'RxJS in Practice', lessons: 9 },
  { id: 3, title: 'State Management', lessons: 15 },
];

/**
 * API админки курсов. Сервера в StackBlitz нет: ответы собираются здесь же с задержкой как у сети.
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class CoursesApi {
  list(): Observable<Course[]> {
    return timer(500).pipe(map(() => COURSES));
  }
}

@Injectable({ providedIn: 'root' })
export class ReviewsApi {
  submit(courseId: number, text: string): Promise<void> {
    return new Promise((resolve, reject) =>
      setTimeout(() => (text.trim() ? resolve() : reject(new Error(`Empty review for course ${courseId}`))), 300),
    );
  }
}
