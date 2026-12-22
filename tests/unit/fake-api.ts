import { CommentsApi } from '../../src/comments-api';

/** One call to the fake API: the test decides when and how it ends. */
export interface PendingCall {
  method: 'setLike' | 'remove';
  id: number;
  liked?: boolean;
  resolve(): Promise<void>;
  reject(error?: Error): Promise<void>;
}

/** Fake CommentsApi: records every call and never answers on its own. */
export class FakeCommentsApi implements Pick<CommentsApi, 'setLike' | 'remove'> {
  readonly calls: PendingCall[] = [];

  setLike(id: number, liked: boolean): Promise<void> {
    return this.record({ method: 'setLike', id, liked });
  }

  remove(id: number): Promise<void> {
    return this.record({ method: 'remove', id });
  }

  call(index: number): PendingCall {
    const call = this.calls[index];
    if (!call) throw new Error(`The store made ${this.calls.length} request(s), the test expected request #${index + 1}`);
    return call;
  }

  private record(info: Pick<PendingCall, 'method' | 'id' | 'liked'>): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.calls.push({
        ...info,
        // Settle the promise, then let the store's await continue before the test checks anything.
        resolve: async () => {
          resolve();
          await flush();
        },
        reject: async (error = new Error('Server unavailable')) => {
          reject(error);
          await flush();
        },
      });
    });
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) await Promise.resolve();
}
