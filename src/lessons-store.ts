import { computed, effect, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';

import { LessonsApi } from './lessons-api';
import type { Lesson, LessonFilter, Progress } from './lesson';

interface LessonsState {
  lessons: Lesson[];
  visible: Lesson[];
  query: string;
  filter: LessonFilter;
}

const initialState: LessonsState = { lessons: [], visible: [], query: '', filter: 'all' };

/**
 * Стор списка уроков курса.
 *
 * TODO: на экране всё верно, но список и шапка пересчитываются и перерисовываются чаще, чем нужно,
 * а после поиска список на мгновение показывает старые строки. Найди лишнюю работу здесь
 * и в lesson-list.component.ts. Правила — в задании к уроку.
 */
export const LessonsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ lessons }) => ({
    progress: computed((): Progress => {
      const total = lessons().length;
      const done = lessons().filter((lesson) => lesson.done).length;
      return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
    }),
  })),
  withMethods((store, api = inject(LessonsApi)) => ({
    async load(): Promise<void> {
      const lessons = await api.list();
      patchState(store, { lessons });
    },
    setQuery(query: string): void {
      patchState(store, { query });
    },
    setFilter(filter: LessonFilter): void {
      patchState(store, { filter });
    },
    toggle(id: number): void {
      patchState(store, ({ lessons }) => ({
        lessons: lessons.map((lesson) => ({ ...lesson, done: lesson.id === id ? !lesson.done : lesson.done })),
      }));
    },
  })),
  withHooks({
    onInit(store) {
      effect(() => {
        const text = store.query().trim().toLowerCase();
        const show = store.filter();
        patchState(store, {
          visible: store
            .lessons()
            .filter(
              (lesson) =>
                (show === 'all' || lesson.done === (show === 'done')) && lesson.title.toLowerCase().includes(text),
            ),
        });
      });
    },
  }),
);
