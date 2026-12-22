import { Injectable, inject } from '@angular/core';
import { Store, createActionGroup, createFeature, createReducer, createSelector, on, props } from '@ngrx/store';

import { LESSONS, filterLessons, toggleLesson, type Checklist, type Lesson, type LessonFilter } from './checklist';

interface ChecklistState {
  lessons: Lesson[];
  filter: LessonFilter;
}

export const ChecklistActions = createActionGroup({
  source: 'Checklist',
  events: {
    'Lesson Toggled': props<{ id: number }>(),
    'Filter Changed': props<{ filter: LessonFilter }>(),
  },
});

export const checklistFeature = createFeature({
  name: 'checklist',
  reducer: createReducer<ChecklistState>(
    { lessons: LESSONS, filter: 'all' },
    on(ChecklistActions.lessonToggled, (state, { id }) => ({ ...state, lessons: toggleLesson(state.lessons, id) })),
    on(ChecklistActions.filterChanged, (state, { filter }) => ({ ...state, filter })),
  ),
  extraSelectors: ({ selectLessons, selectFilter }) => ({
    selectVisible: createSelector(selectLessons, selectFilter, filterLessons),
    selectRemaining: createSelector(selectLessons, (lessons) => lessons.filter((lesson) => !lesson.done).length),
  }),
});

@Injectable()
export class StoreChecklist implements Checklist {
  private readonly store = inject(Store);

  readonly lessons = this.store.selectSignal(checklistFeature.selectLessons);
  readonly filter = this.store.selectSignal(checklistFeature.selectFilter);
  readonly visible = this.store.selectSignal(checklistFeature.selectVisible);
  readonly remaining = this.store.selectSignal(checklistFeature.selectRemaining);

  toggle(id: number): void {
    this.store.dispatch(ChecklistActions.lessonToggled({ id }));
  }

  setFilter(filter: LessonFilter): void {
    this.store.dispatch(ChecklistActions.filterChanged({ filter }));
  }
}
