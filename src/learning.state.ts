import { Injectable } from '@angular/core';
import { Action, State, type StateContext } from '@ngxs/store';

export interface Course {
  id: number;
  title: string;
  lessons: number;
}

export interface CoursesStateModel {
  items: Course[];
  query: string;
  hideCompleted: boolean;
}

export interface ProgressStateModel {
  /** Сколько уроков пройдено: id курса → число уроков. Курса без прогресса здесь нет. */
  done: Record<number, number>;
}

export class SetCourses {
  static readonly type = '[Courses] Set';
  constructor(readonly items: Course[]) {}
}

export class SetQuery {
  static readonly type = '[Courses] Set Query';
  constructor(readonly query: string) {}
}

export class ToggleHideCompleted {
  static readonly type = '[Courses] Toggle Hide Completed';
}

export class CompleteLesson {
  static readonly type = '[Progress] Complete Lesson';
  constructor(readonly courseId: number) {}
}

const COURSES: Course[] = [
  { id: 1, title: 'TypeScript', lessons: 12 },
  { id: 2, title: 'Angular', lessons: 3 },
  { id: 3, title: 'RxJS', lessons: 8 },
  { id: 4, title: 'Git', lessons: 4 },
];

/**
 * Курсы студента и строка поиска. Этот файл менять не нужно.
 */
@State<CoursesStateModel>({
  name: 'courses',
  defaults: { items: COURSES, query: '', hideCompleted: false },
})
@Injectable()
export class CoursesState {
  @Action(SetCourses)
  setCourses(ctx: StateContext<CoursesStateModel>, action: SetCourses): void {
    ctx.patchState({ items: action.items });
  }

  @Action(SetQuery)
  setQuery(ctx: StateContext<CoursesStateModel>, action: SetQuery): void {
    ctx.patchState({ query: action.query });
  }

  @Action(ToggleHideCompleted)
  toggleHideCompleted(ctx: StateContext<CoursesStateModel>): void {
    ctx.patchState({ hideCompleted: !ctx.getState().hideCompleted });
  }
}

/**
 * Прогресс по курсам. Этот файл менять не нужно.
 */
@State<ProgressStateModel>({
  name: 'progress',
  defaults: { done: { 1: 6, 4: 4 } },
})
@Injectable()
export class ProgressState {
  @Action(CompleteLesson)
  completeLesson(ctx: StateContext<ProgressStateModel>, action: CompleteLesson): void {
    const { done } = ctx.getState();
    ctx.patchState({ done: { ...done, [action.courseId]: (done[action.courseId] ?? 0) + 1 } });
  }
}
