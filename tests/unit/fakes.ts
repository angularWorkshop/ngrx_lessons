import { CoursesApi, EnrollmentApi, type Course } from '../../src/api';

/** A call the test answers by hand. */
export class Pending<T> {
  readonly promise: Promise<T>;
  private settle!: { resolve: (value: T) => void; reject: (error: Error) => void };

  constructor(readonly args: unknown[] = []) {
    this.promise = new Promise<T>((resolve, reject) => (this.settle = { resolve, reject }));
  }

  async resolve(value: T): Promise<void> {
    this.settle.resolve(value);
    await flush();
  }

  async reject(error: Error): Promise<void> {
    this.settle.reject(error);
    await flush();
  }
}

function nth<T>(calls: Pending<T>[], index: number, name: string): Pending<T> {
  const call = calls[index];
  if (!call) throw new Error(`The API got ${calls.length} ${name}() call(s), the test expected call #${index + 1}`);
  return call;
}

export class FakeCoursesApi implements Pick<CoursesApi, 'list'> {
  readonly calls: Pending<Course[]>[] = [];

  list(): Promise<Course[]> {
    const call = new Pending<Course[]>();
    this.calls.push(call);
    return call.promise;
  }

  call(index: number): Pending<Course[]> {
    return nth(this.calls, index, 'list');
  }
}

export class FakeEnrollmentApi implements Pick<EnrollmentApi, 'loadEnrolled' | 'enroll'> {
  readonly loadCalls: Pending<number[]>[] = [];
  readonly enrollCalls: Pending<void>[] = [];

  loadEnrolled(): Promise<number[]> {
    const call = new Pending<number[]>();
    this.loadCalls.push(call);
    return call.promise;
  }

  enroll(courseId: number): Promise<void> {
    const call = new Pending<void>([courseId]);
    this.enrollCalls.push(call);
    return call.promise;
  }

  load(index: number): Pending<number[]> {
    return nth(this.loadCalls, index, 'loadEnrolled');
  }

  enrollCall(index: number): Pending<void> {
    return nth(this.enrollCalls, index, 'enroll');
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

export const COURSES: Course[] = [
  { id: 1, title: 'Angular signals' },
  { id: 2, title: 'RxJS basics' },
  { id: 3, title: 'NgRx Store' },
  { id: 4, title: 'Testing Angular' },
];
