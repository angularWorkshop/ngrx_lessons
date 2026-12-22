import { Injectable, computed, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { type Observable, distinctUntilChanged, map } from 'rxjs';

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

@Injectable({ providedIn: 'root' })
export class ProgressStore {
  private readonly _state = signal<ProgressState>(INITIAL_STATE);

  readonly state = this._state.asReadonly();
  readonly completedIds = computed(() => this._state().completedIds);
  readonly lastOpenedId = computed(() => this._state().lastOpenedId);
  readonly percent = computed(() => percentOf(this._state()));

  readonly state$: Observable<ProgressState> = toObservable(this._state);
  readonly completedIds$: Observable<readonly number[]> = toObservable(this.completedIds);
  readonly percent$: Observable<number> = toObservable(this.percent);

  get snapshot(): ProgressState {
    return this._state();
  }

  select<T>(project: (state: ProgressState) => T): Observable<T> {
    return this.state$.pipe(map(project), distinctUntilChanged());
  }

  open(lessonId: number): void {
    this._state.update((state) => (state.lastOpenedId === lessonId ? state : { ...state, lastOpenedId: lessonId }));
  }

  complete(lessonId: number): void {
    this._state.update((state) =>
      state.completedIds.includes(lessonId) ? state : { ...state, completedIds: [...state.completedIds, lessonId] },
    );
  }

  reopen(lessonId: number): void {
    this._state.update((state) =>
      state.completedIds.includes(lessonId)
        ? { ...state, completedIds: state.completedIds.filter((id) => id !== lessonId) }
        : state,
    );
  }
}
