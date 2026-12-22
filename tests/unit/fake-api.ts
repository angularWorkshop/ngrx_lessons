import { AnswersApi } from '../../src/answers-api';

/** One save the test settles by hand. */
export interface PendingSave {
  text: string;
  resolve(): Promise<void>;
  reject(error: Error): Promise<void>;
}

/** Fake AnswersApi: records every save and never answers on its own. */
export class FakeAnswersApi implements Pick<AnswersApi, 'save'> {
  readonly saves: PendingSave[] = [];

  save(text: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.saves.push({
        text,
        resolve: async () => {
          resolve();
          await flush();
        },
        reject: async (error) => {
          reject(error);
          await flush();
        },
      });
    });
  }

  call(index: number): PendingSave {
    const call = this.saves[index];
    if (!call) throw new Error(`The draft sent ${this.saves.length} save(s), the test expected save #${index + 1}`);
    return call;
  }

  texts(): string[] {
    return this.saves.map((save) => save.text);
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}
