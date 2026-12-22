import { ConfirmService, LessonsApi, type LessonText } from '../../src/lesson-text';

/** One save the test settles by hand. */
export interface PendingSave {
  text: LessonText;
  resolve(): Promise<void>;
  reject(error: Error): Promise<void>;
}

/** Fake LessonsApi: records every save and never answers on its own. */
export class FakeLessonsApi implements Pick<LessonsApi, 'save'> {
  readonly saves: PendingSave[] = [];

  save(text: LessonText): Promise<void> {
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
    if (!call) throw new Error(`The editor sent ${this.saves.length} save(s), the test expected save #${index + 1}`);
    return call;
  }
}

/** Fake ConfirmService: answers with what the test set and records the questions. */
export class FakeConfirm implements Pick<ConfirmService, 'ask'> {
  answer = false;
  readonly questions: string[] = [];

  ask(message: string): Promise<boolean> {
    this.questions.push(message);
    return Promise.resolve(this.answer);
  }
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}
