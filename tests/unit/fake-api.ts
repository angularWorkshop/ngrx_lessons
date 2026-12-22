import { LessonsApi, type LessonRow } from '../../src/lessons-api';

/** A call to the fake API that the test settles by hand. */
export interface Pending<T> {
  resolve(value: T): Promise<void>;
  reject(error: Error): Promise<void>;
}

export interface ListCall extends Pending<LessonRow[]> {
  signal: AbortSignal;
}

export interface RenameCall extends Pending<LessonRow> {
  id: number;
  title: string;
}

function pending<T>(resolve: (value: T) => void, reject: (error: unknown) => void): Pending<T> {
  return {
    // Settle the promise, then let the store continue before the test checks anything.
    resolve: async (value) => {
      resolve(value);
      await flush();
    },
    reject: async (error) => {
      reject(error);
      await flush();
    },
  };
}

/** Fake LessonsApi: records every call and never answers on its own. */
export class FakeLessonsApi implements Pick<LessonsApi, 'list' | 'rename'> {
  readonly lists: ListCall[] = [];
  readonly renames: RenameCall[] = [];

  list(signal: AbortSignal): Promise<LessonRow[]> {
    return new Promise<LessonRow[]>((resolve, reject) => {
      this.lists.push({ signal, ...pending(resolve, reject) });
      signal.addEventListener('abort', () => reject(new DOMException('Request aborted', 'AbortError')));
    });
  }

  rename(id: number, title: string): Promise<LessonRow> {
    return new Promise<LessonRow>((resolve, reject) => {
      this.renames.push({ id, title, ...pending(resolve, reject) });
    });
  }

  listCall(index: number): ListCall {
    const call = this.lists[index];
    if (!call) throw new Error(`The store loaded the list ${this.lists.length} time(s), the test expected load #${index + 1}`);
    return call;
  }

  renameCall(index: number): RenameCall {
    const call = this.renames[index];
    if (!call) throw new Error(`The store sent ${this.renames.length} rename(s), the test expected rename #${index + 1}`);
    return call;
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

export const row = (id: number, title: string, updatedAt = '2026-12-01T10:00:00Z'): LessonRow => ({ id, title, updatedAt });
