import { AssignmentsApi, type Assignment } from '../../src/assignments-api';

/** One call to the fake API: the test decides when and how it ends. */
export interface PendingCall {
  resolve(items: Assignment[]): Promise<void>;
  reject(error: unknown): Promise<void>;
}

/** Fake AssignmentsApi: records every call and never answers on its own. */
export class FakeAssignmentsApi implements Pick<AssignmentsApi, 'list'> {
  readonly calls: PendingCall[] = [];

  list(): Promise<Assignment[]> {
    return new Promise<Assignment[]>((resolve, reject) => {
      this.calls.push({
        // Settle the promise, then let the store's await continue before the test checks anything.
        resolve: async (items) => {
          resolve(items);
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
  for (let i = 0; i < 5; i++) await Promise.resolve();
}

export const assignment = (id: number, title: string): Assignment => ({ id, title, due: '2027-01-10' });
