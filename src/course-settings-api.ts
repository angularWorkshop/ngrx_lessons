import { Injectable } from '@angular/core';

import type { CourseSettings } from './course-settings';

const COURSES = new Map<string, CourseSettings>([
  ['angular-basics', { title: 'Angular basics', price: 49, level: 'beginner' }],
  ['rxjs-in-depth', { title: 'RxJS in depth', price: 79, level: 'advanced' }],
]);

/**
 * Настройки курса в админке. Сервера в StackBlitz нет: ответ приходит с задержкой, как по сети.
 * Сервер сохраняет название без пробелов по краям и возвращает то, что сохранил.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class CourseSettingsApi {
  load(courseId: string): Promise<CourseSettings> {
    return new Promise((resolve, reject) =>
      setTimeout(() => {
        const course = COURSES.get(courseId);
        if (course) resolve({ ...course });
        else reject(new Error(`Course ${courseId} not found`));
      }, 400),
    );
  }

  save(courseId: string, settings: CourseSettings): Promise<CourseSettings> {
    return new Promise((resolve) =>
      setTimeout(() => {
        const stored = { ...settings, title: settings.title.trim() };
        COURSES.set(courseId, stored);
        resolve({ ...stored });
      }, 600),
    );
  }
}
