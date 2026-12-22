import { CoursesApi, type CourseCard } from '../../src/courses-api';

/** One call to the fake API: the test decides when and how it ends. */
export interface PendingCall {
  signal: AbortSignal;
  resolve(courses: CourseCard[]): Promise<void>;
  reject(error: Error): Promise<void>;
}

/** Fake CoursesApi: records every call and never answers on its own. */
export class FakeCoursesApi implements Pick<CoursesApi, 'myCourses'> {
  readonly calls: PendingCall[] = [];

  myCourses(signal: AbortSignal): Promise<CourseCard[]> {
    return new Promise<CourseCard[]>((resolve, reject) => {
      this.calls.push({
        signal,
        // Settle the promise, then let the resource pick up the result before the test checks anything.
        resolve: async (courses) => {
          resolve(courses);
          await flush();
        },
        reject: async (error) => {
          reject(error);
          await flush();
        },
      });
      signal.addEventListener('abort', () => reject(new DOMException('Request aborted', 'AbortError')));
    });
  }

  call(index: number): PendingCall {
    const call = this.calls[index];
    if (!call) throw new Error(`The store made ${this.calls.length} request(s), the test expected request #${index + 1}`);
    return call;
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

export const course = (id: number, title: string, progress: number): CourseCard => ({ id, title, progress });
