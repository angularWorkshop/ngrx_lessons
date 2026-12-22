import { Selector, createPropertySelectors, createSelector } from '@ngxs/store';

import { CoursesState, ProgressState, type Course, type CoursesStateModel, type ProgressStateModel } from './learning.state';

export interface CourseCard {
  id: number;
  title: string;
  done: number;
  total: number;
  percent: number;
}

const courses = createPropertySelectors<CoursesStateModel>(CoursesState);
const progress = createPropertySelectors<ProgressStateModel>(ProgressState);

const percentOf = (done: number, total: number): number => (total === 0 ? 0 : Math.round((done / total) * 100));

export class CourseSelectors {
  static readonly query = courses.query;
  static readonly hideCompleted = courses.hideCompleted;

  @Selector([courses.items, progress.done])
  static courseCards(items: Course[], done: Record<number, number>): CourseCard[] {
    return items.map((course) => {
      const count = Math.min(done[course.id] ?? 0, course.lessons);
      return { id: course.id, title: course.title, done: count, total: course.lessons, percent: percentOf(count, course.lessons) };
    });
  }

  @Selector([CourseSelectors.courseCards, courses.query, courses.hideCompleted])
  static visibleCards(cards: CourseCard[], query: string, hideCompleted: boolean): CourseCard[] {
    const text = query.trim().toLowerCase();
    return cards
      .filter((card) => card.title.toLowerCase().includes(text))
      .filter((card) => !hideCompleted || card.percent < 100)
      .toSorted((a, b) => a.title.localeCompare(b.title));
  }

  @Selector([CourseSelectors.courseCards])
  static totalPercent(cards: CourseCard[]): number {
    const done = cards.reduce((sum, card) => sum + card.done, 0);
    const total = cards.reduce((sum, card) => sum + card.total, 0);
    return percentOf(done, total);
  }

  static courseById(id: number) {
    return createSelector([CourseSelectors.courseCards], (cards: CourseCard[]) => cards.find((card) => card.id === id) ?? null);
  }
}
