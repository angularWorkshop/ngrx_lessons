import { Injectable } from '@angular/core';
import { Action, State, type StateContext } from '@ngxs/store';

export interface LessonStateModel {
  lessonId: number | null;
  title: string;
}

export class OpenLesson {
  static readonly type = '[Lesson] Open';
  constructor(
    readonly lessonId: number,
    readonly title: string,
  ) {}
}

/**
 * Открытый урок. Его каждый раз берут из адреса страницы, сохранять его не нужно.
 *
 * Этот файл менять не нужно.
 */
@State<LessonStateModel>({ name: 'lesson', defaults: { lessonId: null, title: '' } })
@Injectable()
export class LessonState {
  @Action(OpenLesson)
  open(ctx: StateContext<LessonStateModel>, action: OpenLesson): void {
    ctx.setState({ lessonId: action.lessonId, title: action.title });
  }
}
