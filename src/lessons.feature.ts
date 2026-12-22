import { createFeature, createReducer } from '@ngrx/store';

import type { Lesson } from './lessons.models';

/**
 * Уроки всех курсов. В настоящем приложении они приходят с сервера, здесь лежат сразу:
 * урок не про загрузку, а про то, как взять из адреса, какой урок открыт.
 *
 * Этот файл менять не нужно.
 */
export const LESSONS: Lesson[] = [
  { id: 3, courseId: 7, order: 2, title: 'computed and effect' },
  { id: 2, courseId: 7, order: 1, title: 'Signals basics' },
  { id: 5, courseId: 7, order: 3, title: 'Signal inputs' },
  { id: 11, courseId: 8, order: 1, title: 'Observables' },
  { id: 12, courseId: 8, order: 2, title: 'switchMap' },
];

export const lessonsFeature = createFeature({
  name: 'lessons',
  reducer: createReducer({ lessons: LESSONS }),
});
