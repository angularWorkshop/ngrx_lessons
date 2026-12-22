import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

import { LessonsApi } from './lessons-api';
import { sameLesson, type Lesson, type LessonFilter, type Progress } from './lesson';

interface LessonsState {
  lessons: Lesson[];
  query: string;
  filter: LessonFilter;
}

const initialState: LessonsState = { lessons: [], query: '', filter: 'all' };

function keepUnchanged(current: Lesson[], fresh: Lesson[]): Lesson[] {
  const byId = new Map(current.map((lesson) => [lesson.id, lesson]));
  return fresh.map((lesson) => {
    const old = byId.get(lesson.id);
    return old && sameLesson(old, lesson) ? old : lesson;
  });
}

const sameProgress = (a: Progress, b: Progress): boolean => a.done === b.done && a.total === b.total;

export const LessonsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ lessons, query, filter }) => ({
    visible: computed(() => {
      const text = query().trim().toLowerCase();
      const show = filter();
      return lessons().filter(
        (lesson) =>
          (show === 'all' || lesson.done === (show === 'done')) && lesson.title.toLowerCase().includes(text),
      );
    }),
    progress: computed(
      (): Progress => {
        const total = lessons().length;
        const done = lessons().filter((lesson) => lesson.done).length;
        return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
      },
      { equal: sameProgress },
    ),
  })),
  withMethods((store, api = inject(LessonsApi)) => ({
    async load(): Promise<void> {
      const fresh = await api.list();
      patchState(store, ({ lessons }) => ({ lessons: keepUnchanged(lessons, fresh) }));
    },
    setQuery(query: string): void {
      patchState(store, { query });
    },
    setFilter(filter: LessonFilter): void {
      patchState(store, { filter });
    },
    toggle(id: number): void {
      patchState(store, ({ lessons }) => ({
        lessons: lessons.map((lesson) => (lesson.id === id ? { ...lesson, done: !lesson.done } : lesson)),
      }));
    },
  })),
);
