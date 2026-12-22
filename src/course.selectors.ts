import { Selector, createSelector } from '@ngxs/store';

import { CoursesState, type CoursesStateModel } from './learning.state';

export interface CourseCard {
  id: number;
  title: string;
  done: number;
  total: number;
  percent: number;
}

/**
 * Селекторы страницы «Мои курсы».
 *
 * TODO: сейчас это заглушки. Карточки не знают о прогрессе из ProgressState, поиск, сортировка
 * и общий прогресс не работают, а courseCards пересчитывается на каждый символ в поиске.
 * Собери селекторы из узких кусков состояния. Правила — в задании к уроку.
 */
export class CourseSelectors {
  @Selector([CoursesState])
  static query(state: CoursesStateModel): string {
    return state.query;
  }

  @Selector([CoursesState])
  static hideCompleted(state: CoursesStateModel): boolean {
    return state.hideCompleted;
  }

  @Selector([CoursesState])
  static courseCards(state: CoursesStateModel): CourseCard[] {
    return state.items.map((course) => ({ id: course.id, title: course.title, done: 0, total: course.lessons, percent: 0 }));
  }

  @Selector([CourseSelectors.courseCards])
  static visibleCards(cards: CourseCard[]): CourseCard[] {
    return cards;
  }

  @Selector([CourseSelectors.courseCards])
  static totalPercent(_cards: CourseCard[]): number {
    return 0;
  }

  static courseById(_id: number) {
    return createSelector([CourseSelectors.courseCards], (_cards: CourseCard[]): CourseCard | null => null);
  }
}
