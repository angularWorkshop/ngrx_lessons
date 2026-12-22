import { Injectable } from '@angular/core';

export interface Course {
  id: number;
  title: string;
}

const COURSES: Course[] = [
  { id: 1, title: 'Angular signals' },
  { id: 2, title: 'RxJS basics' },
  { id: 3, title: 'NgRx Store' },
  { id: 4, title: 'Testing Angular' },
];

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * API каталога и API записи на курсы. Сервера в StackBlitz нет, поэтому ответы собираются здесь же,
 * с задержкой как у сети. В тестах вместо них ненастоящие API, которым тест сам говорит, когда и чем ответить.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class CoursesApi {
  async list(): Promise<Course[]> {
    await wait(500);
    return COURSES;
  }
}

@Injectable({ providedIn: 'root' })
export class EnrollmentApi {
  private readonly enrolled = new Set([2]);

  async loadEnrolled(): Promise<number[]> {
    await wait(400);
    return [...this.enrolled];
  }

  async enroll(courseId: number): Promise<void> {
    await wait(600);
    if (courseId === 4) throw new Error('Course is full');
    this.enrolled.add(courseId);
  }
}
