import { Observable, Subject } from 'rxjs';

import { CoursesApi, ReviewsApi, type Course } from '../../src/api';

/** Fake CoursesApi: every list() call waits until the test answers it. */
export class FakeCoursesApi implements Pick<CoursesApi, 'list'> {
  readonly calls: { respond(courses: Course[]): void; fail(error: Error): void }[] = [];

  list(): Observable<Course[]> {
    return new Observable<Course[]>((subscriber) => {
      const response = new Subject<Course[]>();
      this.calls.push({
        respond: (courses) => {
          response.next(courses);
          response.complete();
        },
        fail: (error) => response.error(error),
      });
      const sub = response.subscribe(subscriber);
      return () => sub.unsubscribe();
    });
  }

  call(index: number) {
    const call = this.calls[index];
    if (!call) throw new Error(`The store made ${this.calls.length} request(s), the test expected request #${index + 1}`);
    return call;
  }
}

/** Fake ReviewsApi: submit() returns a promise the test settles. */
export class FakeReviewsApi implements Pick<ReviewsApi, 'submit'> {
  resolve: () => Promise<void> = async () => undefined;
  reject: (error: Error) => Promise<void> = async () => undefined;

  submit(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.resolve = async () => {
        resolve();
        await flush();
      };
      this.reject = async (error) => {
        reject(error);
        await flush();
      };
    });
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) await Promise.resolve();
}
