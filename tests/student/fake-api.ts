import { GradesApi, type Grade } from '../../src/grades-api';

/** One call to the fake API: the check decides when and how it ends. */
export interface PendingCall {
  studentId: number;
  resolve(grades: Grade[]): Promise<void>;
  reject(error?: unknown): Promise<void>;
}

/**
 * Fake GradesApi: records every call and never answers on its own.
 * Answer a call with `await api.call(0).resolve([...])` or `await api.call(0).reject(new Error('...'))`.
 * The await matters: the store continues after its own await, and resolve/reject wait for that.
 */
export class FakeGradesApi implements Pick<GradesApi, 'forStudent'> {
  readonly calls: PendingCall[] = [];

  forStudent(studentId: number): Promise<Grade[]> {
    return new Promise<Grade[]>((resolve, reject) => {
      this.calls.push({
        studentId,
        resolve: async (grades) => {
          resolve(grades);
          await flush();
        },
        reject: async (error = new Error('Server unavailable')) => {
          reject(error);
          await flush();
        },
      });
    });
  }

  call(index: number): PendingCall {
    const call = this.calls[index];
    if (!call) throw new Error(`The store made ${this.calls.length} request(s), the check expected request #${index + 1}`);
    return call;
  }
}

async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) await Promise.resolve();
}
