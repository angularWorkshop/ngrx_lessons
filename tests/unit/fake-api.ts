import { LessonsApi, type LessonDetails } from '../../src/lessons-api';

/** One call to the fake API: the test decides when and how it ends. */
export interface PendingCall {
  courseId: number;
  lessonId: number;
  signal: AbortSignal;
  resolve(lesson: LessonDetails): Promise<void>;
  reject(error: Error): Promise<void>;
}

/** Fake LessonsApi: records every call and never answers on its own. */
export class FakeLessonsApi implements Pick<LessonsApi, 'lesson'> {
  readonly calls: PendingCall[] = [];

  lesson(courseId: number, lessonId: number, signal: AbortSignal): Promise<LessonDetails> {
    return new Promise<LessonDetails>((resolve, reject) => {
      this.calls.push({
        courseId,
        lessonId,
        signal,
        // Settle the promise, then let the resource pick up the result before the test checks anything.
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
    if (!call) throw new Error(`The page made ${this.calls.length} request(s), the test expected request #${index + 1}`);
    return call;
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

export const details = (courseId: number, id: number): LessonDetails => ({
  courseId,
  id,
  title: `Lesson ${id}`,
  content: `Theory of lesson ${id}`,
  notes: `Notes of lesson ${id}`,
});
