import { computed } from '@angular/core';
import { signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { LESSONS, type Lesson, type LessonFilter } from './checklist';

interface ChecklistState {
  lessons: Lesson[];
  filter: LessonFilter;
}

/**
 * Реализация 2: тот же чек-лист на SignalStore (S07).
 *
 * TODO: состояние объявлено, а вычисления и методы — заглушки. Повтори поведение ServiceChecklist
 * из service-checklist.ts. Готовые функции из checklist.ts переезжают без изменений.
 */
export const SignalChecklist = signalStore(
  withState<ChecklistState>({ lessons: LESSONS, filter: 'all' }),
  withComputed(({ lessons }) => ({
    visible: computed(() => lessons()),
    remaining: computed(() => 0),
  })),
  withMethods(() => ({
    toggle(_id: number): void {},
    setFilter(_filter: LessonFilter): void {},
  })),
);
