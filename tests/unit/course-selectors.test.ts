import { TestBed } from '@angular/core/testing';
import { Store, provideStore } from '@ngxs/store';

import { CourseSelectors } from '../../src/course.selectors';
import { CompleteLesson, CoursesState, ProgressState, SetCourses, SetQuery, ToggleHideCompleted } from '../../src/learning.state';
import { MyCoursesComponent } from '../../src/my-courses.component';

function setup() {
  TestBed.configureTestingModule({ providers: [provideStore([CoursesState, ProgressState])] });
  return TestBed.inject(Store);
}

const titles = (cards: { title: string }[]) => cards.map((c) => c.title);

describe('CourseSelectors', () => {
  it('courseCards joins courses with progress in state order, a course without progress has 0 done', () => {
    const store = setup();
    const cards = store.selectSnapshot(CourseSelectors.courseCards);
    expect(titles(cards)).toEqual(['TypeScript', 'Angular', 'RxJS', 'Git']);
    expect(cards[0]).toEqual({ id: 1, title: 'TypeScript', done: 6, total: 12, percent: 50 });
    expect(cards[1]).toEqual({ id: 2, title: 'Angular', done: 0, total: 3, percent: 0 });
  });

  it('percent is rounded to the nearest integer', () => {
    const store = setup();
    store.dispatch(new CompleteLesson(2));
    store.dispatch(new CompleteLesson(2));
    expect(store.selectSnapshot(CourseSelectors.courseById(2))?.percent).toBe(67);
  });

  it('done never goes above the number of lessons', () => {
    const store = setup();
    store.dispatch(new CompleteLesson(4));
    expect(store.selectSnapshot(CourseSelectors.courseById(4))).toEqual({ id: 4, title: 'Git', done: 4, total: 4, percent: 100 });
  });

  it('courseCards is not recomputed when only the search or the checkbox changes', () => {
    const store = setup();
    const before = store.selectSnapshot(CourseSelectors.courseCards);
    store.dispatch(new SetQuery('rx'));
    store.dispatch(new ToggleHideCompleted());
    expect(store.selectSnapshot(CourseSelectors.courseCards)).toBe(before);
    store.dispatch(new CompleteLesson(3));
    expect(store.selectSnapshot(CourseSelectors.courseCards)).not.toBe(before);
  });

  it('visibleCards is sorted by title and does not reorder courseCards', () => {
    const store = setup();
    expect(titles(store.selectSnapshot(CourseSelectors.visibleCards))).toEqual(['Angular', 'Git', 'RxJS', 'TypeScript']);
    expect(titles(store.selectSnapshot(CourseSelectors.courseCards))).toEqual(['TypeScript', 'Angular', 'RxJS', 'Git']);
  });

  it('the search ignores case and surrounding spaces', () => {
    const store = setup();
    store.dispatch(new SetQuery('  rX '));
    expect(titles(store.selectSnapshot(CourseSelectors.visibleCards))).toEqual(['RxJS']);
  });

  it('hideCompleted hides courses at 100%', () => {
    const store = setup();
    store.dispatch(new ToggleHideCompleted());
    expect(titles(store.selectSnapshot(CourseSelectors.visibleCards))).toEqual(['Angular', 'RxJS', 'TypeScript']);
  });

  it('totalPercent counts lessons over all courses, 0 when there are no courses', () => {
    const store = setup();
    expect(store.selectSnapshot(CourseSelectors.totalPercent)).toBe(37);
    store.dispatch(new SetCourses([]));
    expect(store.selectSnapshot(CourseSelectors.totalPercent)).toBe(0);
  });

  it('courseById(id) returns the card or null and follows progress', () => {
    const store = setup();
    const angular = CourseSelectors.courseById(2);
    expect(store.selectSnapshot(angular)?.done).toBe(0);
    store.dispatch(new CompleteLesson(2));
    expect(store.selectSnapshot(angular)?.done).toBe(1);
    expect(store.selectSnapshot(CourseSelectors.courseById(99))).toBeNull();
  });

  it('courseById(id) returns the same object while progress does not change', () => {
    const store = setup();
    const angular = CourseSelectors.courseById(2);
    const before = store.selectSnapshot(angular);
    store.dispatch(new SetQuery('ang'));
    expect(store.selectSnapshot(angular)).toBe(before);
  });
});

describe('MyCoursesComponent', () => {
  function render() {
    const store = setup();
    const fixture = TestBed.createComponent(MyCoursesComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const rows = () => [...el.querySelectorAll('li span')].map((s) => s.textContent?.trim());
    const total = () => el.querySelector('[data-testid="total"]')?.textContent?.trim();
    return { store, fixture, el, rows, total };
  }

  it('shows the overall progress and the sorted list', () => {
    const { rows, total } = render();
    expect(total()).toBe('Overall progress: 37%');
    expect(rows()).toEqual(['Angular: 0/3 (0%)', 'Git: 4/4 (100%)', 'RxJS: 0/8 (0%)', 'TypeScript: 6/12 (50%)']);
  });

  it('typing in the search filters the list through the store', () => {
    const { store, fixture, el, rows } = render();
    const input = el.querySelector('input[aria-label="Search courses"]') as HTMLInputElement;
    input.value = 'script';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(store.selectSnapshot(CourseSelectors.query)).toBe('script');
    expect(rows()).toEqual(['TypeScript: 6/12 (50%)']);
  });

  it('Complete lesson updates the row and the total, a finished course has the button disabled', () => {
    const { fixture, el, rows, total } = render();
    const buttons = [...el.querySelectorAll('li button')] as HTMLButtonElement[];
    expect(buttons[1]?.disabled).toBe(true);
    buttons[0]?.click();
    fixture.detectChanges();
    expect(rows()[0]).toBe('Angular: 1/3 (33%)');
    expect(total()).toBe('Overall progress: 41%');
  });

  it('the Hide completed checkbox hides finished courses', () => {
    const { fixture, el, rows } = render();
    (el.querySelector('[data-testid="hide-completed"]') as HTMLInputElement).click();
    fixture.detectChanges();
    expect(rows()).toEqual(['Angular: 0/3 (0%)', 'RxJS: 0/8 (0%)', 'TypeScript: 6/12 (50%)']);
  });
});
