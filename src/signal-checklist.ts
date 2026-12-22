import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { LESSONS, filterLessons, toggleLesson, type Lesson, type LessonFilter } from './checklist';

interface ChecklistState {
  lessons: Lesson[];
  filter: LessonFilter;
}

export const SignalChecklist = signalStore(
  withState<ChecklistState>({ lessons: LESSONS, filter: 'all' }),
  withComputed(({ lessons, filter }) => ({
    visible: computed(() => filterLessons(lessons(), filter())),
    remaining: computed(() => lessons().filter((lesson) => !lesson.done).length),
  })),
  withMethods((store) => ({
    toggle(id: number): void {
      patchState(store, ({ lessons }) => ({ lessons: toggleLesson(lessons, id) }));
    },
    setFilter(filter: LessonFilter): void {
      patchState(store, { filter });
    },
  })),
);
