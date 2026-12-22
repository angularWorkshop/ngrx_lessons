import { LessonsApi, type Lesson } from '../../src/lessons-api';

/** One call to the fake API: the test decides when and how it ends. */
export interface PendingCall {
  id: number;
  signal: AbortSignal;
  resolve(lesson: Lesson): Promise<void>;
  reject(error: Error): Promise<void>;
}

/** Fake LessonsApi: records every call and never answers on its own. */
export class FakeLessonsApi implements Pick<LessonsApi, 'lesson'> {
  readonly calls: PendingCall[] = [];

  lesson(id: number, signal: AbortSignal): Promise<Lesson> {
    return new Promise<Lesson>((resolve, reject) => {
      this.calls.push({
        id,
        signal,
        // Settle the promise, then let the store pick up the result before the test checks anything.
        resolve: async (lesson) => {
          resolve(lesson);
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

  last(): PendingCall {
    return this.call(this.calls.length - 1);
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

export const lesson = (id: number, title: string, minutes = 30): Lesson => ({ id, title, minutes });
