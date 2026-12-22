import { AuthorsApi, type Author } from '../../src/authors-api';

/** One call to the fake API: the test decides when and how it ends. */
export interface PendingCall {
  id: number;
  resolve(author: Author): Promise<void>;
  reject(error: Error): Promise<void>;
}

/** Fake AuthorsApi: records every call and never answers on its own. */
export class FakeAuthorsApi implements Pick<AuthorsApi, 'author'> {
  readonly calls: PendingCall[] = [];

  author(id: number): Promise<Author> {
    return new Promise<Author>((resolve, reject) => {
      this.calls.push({
        id,
        // Settle the promise, then let every waiting caller continue before the test checks anything.
        resolve: async (author) => {
          resolve(author);
          await flush();
        },
        reject: async (error) => {
          reject(error);
          await flush();
        },
      });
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
