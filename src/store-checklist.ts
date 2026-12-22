import { Injectable, inject } from '@angular/core';
import { Store, createActionGroup, createFeature, createReducer, createSelector, props } from '@ngrx/store';

import { LESSONS, type Checklist, type Lesson, type LessonFilter } from './checklist';

interface ChecklistState {
  lessons: Lesson[];
  filter: LessonFilter;
}

/**
 * Реализация 3: тот же чек-лист на NgRx Store (S08).
 *
 * TODO: действия объявлены, но редьюсер их не обрабатывает, селекторы — заглушки,
 * а StoreChecklist ничего не отправляет. Повтори поведение ServiceChecklist из service-checklist.ts.
 */
export const ChecklistActions = createActionGroup({
  source: 'Checklist',
  events: {
    'Lesson Toggled': props<{ id: number }>(),
    'Filter Changed': props<{ filter: LessonFilter }>(),
  },
});

export const checklistFeature = createFeature({
  name: 'checklist',
  reducer: createReducer<ChecklistState>({ lessons: LESSONS, filter: 'all' }),
  extraSelectors: ({ selectLessons }) => ({
    selectVisible: createSelector(selectLessons, (lessons) => lessons),
    selectRemaining: createSelector(selectLessons, () => 0),
  }),
});

@Injectable()
export class StoreChecklist implements Checklist {
  private readonly store = inject(Store);

  readonly lessons = this.store.selectSignal(checklistFeature.selectLessons);
  readonly filter = this.store.selectSignal(checklistFeature.selectFilter);
  readonly visible = this.store.selectSignal(checklistFeature.selectVisible);
  readonly remaining = this.store.selectSignal(checklistFeature.selectRemaining);

  toggle(_id: number): void {}

  setFilter(_filter: LessonFilter): void {}
}
