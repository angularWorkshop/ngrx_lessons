import { Injectable, type Signal, computed } from '@angular/core';
import { BehaviorSubject, type Observable, distinctUntilChanged, map } from 'rxjs';

import { COURSE_LESSONS } from './course-lessons';

export interface ProgressState {
  readonly lessonIds: readonly number[];
  readonly completedIds: readonly number[];
  readonly lastOpenedId: number | null;
}

const INITIAL_STATE: ProgressState = {
  lessonIds: COURSE_LESSONS.map((lesson) => lesson.id),
  completedIds: [],
  lastOpenedId: null,
};

function percentOf(state: ProgressState): number {
  if (state.lessonIds.length === 0) return 0;
  return Math.round((state.completedIds.length / state.lessonIds.length) * 100);
}

/**
 * Прогресс студента по курсу.
 *
 * TODO: стор написан на BehaviorSubject. Новые компоненты хотят сигналы, а старый код
 * (ProgressAnalytics, LessonChecklistComponent) читает state$, percent$, select и snapshot
 * и переписываться не будет. Переведи состояние на сигнал и сохрани старый API.
 * Сигналы ниже — заглушки. Правила — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class ProgressStore {
  private readonly subject = new BehaviorSubject<ProgressState>(INITIAL_STATE);

  readonly state: Signal<ProgressState> = computed(() => INITIAL_STATE);
  readonly completedIds: Signal<readonly number[]> = computed(() => []);
  readonly lastOpenedId: Signal<number | null> = computed(() => null);
  readonly percent: Signal<number> = computed(() => 0);

  readonly state$: Observable<ProgressState> = this.subject.asObservable();
  readonly completedIds$ = this.select((state) => state.completedIds);
  readonly percent$ = this.select(percentOf);

  get snapshot(): ProgressState {
    return this.subject.value;
  }

  select<T>(project: (state: ProgressState) => T): Observable<T> {
    return this.state$.pipe(map(project), distinctUntilChanged());
  }

  open(lessonId: number): void {
    const state = this.subject.value;
    if (state.lastOpenedId !== lessonId) this.subject.next({ ...state, lastOpenedId: lessonId });
  }

  complete(lessonId: number): void {
    const state = this.subject.value;
    if (!state.completedIds.includes(lessonId)) {
      this.subject.next({ ...state, completedIds: [...state.completedIds, lessonId] });
    }
  }

  reopen(lessonId: number): void {
    const state = this.subject.value;
    if (state.completedIds.includes(lessonId)) {
      this.subject.next({ ...state, completedIds: state.completedIds.filter((id) => id !== lessonId) });
    }
  }
}
