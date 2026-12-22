import { CourseSettingsApi } from '../../src/course-settings-api';
import type { CourseSettings } from '../../src/course-settings';

/** One call to the fake API: the test decides when it answers. */
export interface PendingCall<T> {
  args: T;
  respond(settings: CourseSettings): Promise<void>;
}

/** Fake CourseSettingsApi: records every call and never answers on its own. */
export class FakeCourseSettingsApi implements Pick<CourseSettingsApi, 'load' | 'save'> {
  readonly loads: PendingCall<{ courseId: string }>[] = [];
  readonly saves: PendingCall<{ courseId: string; settings: CourseSettings }>[] = [];

  load(courseId: string): Promise<CourseSettings> {
    return new Promise((resolve) => {
      this.loads.push({ args: { courseId }, respond: settle(resolve) });
    });
  }

  save(courseId: string, settings: CourseSettings): Promise<CourseSettings> {
    return new Promise((resolve) => {
      this.saves.push({ args: { courseId, settings: { ...settings } }, respond: settle(resolve) });
    });
  }

  lastLoad() {
    return nth(this.loads, this.loads.length - 1, 'load');
  }

  lastSave() {
    return nth(this.saves, this.saves.length - 1, 'save');
  }
}

function settle(resolve: (settings: CourseSettings) => void) {
  // Answer, then let the store's await continue before the test checks anything.
  return async (settings: CourseSettings) => {
    resolve({ ...settings });
    await flush();
  };
}

function nth<T>(calls: T[], index: number, name: string): T {
  const call = calls[index];
  if (!call) throw new Error(`The store made no ${name} request, the test expected one`);
  return call;
}

export async function flush(): Promise<void> {
  for (let i = 0; i < 5; i++) await Promise.resolve();
}
