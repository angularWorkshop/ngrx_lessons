import { Observable, of } from 'rxjs';

import { LessonApi, type Lesson } from '../../src/lesson-api';

/**
 * Fake LessonApi. Every call is written to log: 'join 7', 'getLesson 7', 'countViewers 7', 'leave 7'.
 * getLesson waits until the test settles it; countViewers answers at once with `viewers`.
 */
export class FakeLessonApi implements Pick<LessonApi, 'getLesson' | 'join' | 'leave' | 'countViewers'> {
  readonly log: string[] = [];
  viewers = 0;
  private pending: { resolve(lesson: Lesson): void; reject(error: Error): void }[] = [];

  getLesson(id: number): Promise<Lesson> {
    this.log.push(`getLesson ${id}`);
    return new Promise<Lesson>((resolve, reject) => this.pending.push({ resolve, reject }));
  }

  join(id: number): void {
    this.log.push(`join ${id}`);
  }

  leave(id: number): void {
    this.log.push(`leave ${id}`);
  }

  countViewers(id: number): Observable<number> {
    this.log.push(`countViewers ${id}`);
    return of(this.viewers);
  }

  count(prefix: string): number {
    return this.log.filter((entry) => entry.startsWith(prefix)).length;
  }

  async resolveLesson(lesson: Lesson): Promise<void> {
    const call = this.pending.shift();
    if (!call) throw new Error('The store did not call getLesson');
    call.resolve(lesson);
    await flush();
  }

  async rejectLesson(error: Error): Promise<void> {
    const call = this.pending.shift();
    if (!call) throw new Error('The store did not call getLesson');
    call.reject(error);
    await flush();
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) await Promise.resolve();
}
