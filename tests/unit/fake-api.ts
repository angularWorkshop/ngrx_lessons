import { Observable, type Subscriber } from 'rxjs';

import { LessonsApi, type CourseId, type Lesson } from '../../src/lessons-api';

/** One subscription to the fake API: one request. The test decides when and how it ends. */
export interface PendingCall {
  courseId: CourseId;
  /** true once the store has unsubscribed or the request has finished. */
  readonly closed: boolean;
  respond(lessons: Lesson[]): void;
  fail(error: Error): void;
}

/** Fake LessonsApi: like HttpClient, every subscribe is a new request, and it never answers on its own. */
export class FakeLessonsApi implements Pick<LessonsApi, 'lessons'> {
  readonly calls: PendingCall[] = [];

  lessons(courseId: CourseId): Observable<Lesson[]> {
    return new Observable<Lesson[]>((subscriber: Subscriber<Lesson[]>) => {
      this.calls.push({
        courseId,
        get closed() {
          return subscriber.closed;
        },
        respond: (lessons) => {
          subscriber.next(lessons);
          subscriber.complete();
        },
        fail: (error) => subscriber.error(error),
      });
    });
  }

  call(index: number): PendingCall {
    const call = this.calls[index];
    if (!call) throw new Error(`The store made ${this.calls.length} request(s), the test expected request #${index + 1}`);
    return call;
  }
}
