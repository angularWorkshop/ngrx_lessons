import { TestBed } from '@angular/core/testing';
import { Store, provideState, provideStore } from '@ngrx/store';

import { buildStats, filterCourses } from '../../src/course-math';
import { CourseListComponent } from '../../src/course-list.component';
import { CoursesApiActions, CoursesPageActions } from '../../src/courses.actions';
import { coursesFeature } from '../../src/courses.feature';
import type { Course } from '../../src/courses.models';
import { selectCourseCards, selectCourseStats, selectFilteredCourses } from '../../src/courses.selectors';

// The real filterCourses and buildStats run, the test only counts the calls.
vi.mock('../../src/course-math', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/course-math')>();
  return { ...actual, filterCourses: vi.fn(actual.filterCourses), buildStats: vi.fn(actual.buildStats) };
});

const filterCalls = vi.mocked(filterCourses);
const statsCalls = vi.mocked(buildStats);

const course = (id: number, title: string, level: Course['level'], lessons: number): Course => ({ id, title, level, lessons });

function setup() {
  const courses = [
    course(1, 'RxJS in practice', 'advanced', 12),
    course(2, 'Angular basics', 'beginner', 20),
    course(3, 'Angular signals', 'advanced', 8),
    course(4, 'TypeScript for beginners', 'beginner', 15),
  ];
  TestBed.configureTestingModule({ providers: [provideStore(), provideState(coursesFeature)] });
  const store = TestBed.inject(Store);
  store.dispatch(CoursesApiActions.coursesLoaded({ courses }));
  const filtered = store.selectSignal(selectFilteredCourses);
  const cards = store.selectSignal(selectCourseCards);
  const stats = store.selectSignal(selectCourseStats);
  const readAll = () => [filtered(), cards(), stats()] as const;
  return { store, filtered, cards, stats, readAll };
}

const titles = (list: readonly { title: string }[]) => list.map((item) => item.title);

describe('composed selectors', () => {
  it('selectFilteredCourses applies the query and the level through filterCourses', () => {
    const { store, filtered } = setup();
    expect(titles(filtered())).toEqual(['Angular basics', 'Angular signals', 'RxJS in practice', 'TypeScript for beginners']);
    store.dispatch(CoursesPageActions.queryChanged({ query: ' angular ' }));
    store.dispatch(CoursesPageActions.levelChanged({ level: 'advanced' }));
    expect(titles(filtered())).toEqual(['Angular signals']);
  });

  it('selectCourseCards builds cards from the filtered courses and marks the enrolled ones', () => {
    const { store, cards } = setup();
    store.dispatch(CoursesPageActions.levelChanged({ level: 'beginner' }));
    store.dispatch(CoursesPageActions.enrolled({ courseId: 4 }));
    expect(cards()).toEqual([
      { id: 2, title: 'Angular basics', level: 'beginner', enrolled: false },
      { id: 4, title: 'TypeScript for beginners', level: 'beginner', enrolled: true },
    ]);
  });

  it('selectCourseStats counts all courses, not only the filtered ones', () => {
    const { store, stats } = setup();
    store.dispatch(CoursesPageActions.enrolled({ courseId: 1 }));
    store.dispatch(CoursesPageActions.enrolled({ courseId: 3 }));
    store.dispatch(CoursesPageActions.queryChanged({ query: 'typescript' }));
    expect(stats()).toEqual({ total: 4, enrolled: 2, lessonsLeft: 20 });
  });
});

describe('memoization', () => {
  it('reading the selectors again with the same state calls no projection', () => {
    const { store, readAll } = setup();
    readAll();
    filterCalls.mockClear();
    statsCalls.mockClear();
    const state = store.selectSignal((s) => s)();
    selectFilteredCourses(state);
    selectCourseStats(state);
    expect(filterCalls).not.toHaveBeenCalled();
    expect(statsCalls).not.toHaveBeenCalled();
  });

  it('a change outside the inputs (sidebar) recomputes nothing and keeps every reference', () => {
    const { store, readAll } = setup();
    const [filtered, cards, stats] = readAll();
    filterCalls.mockClear();
    statsCalls.mockClear();
    store.dispatch(CoursesPageActions.sidebarToggled());
    const [filtered2, cards2, stats2] = readAll();
    expect(filterCalls).not.toHaveBeenCalled();
    expect(statsCalls).not.toHaveBeenCalled();
    expect(filtered2).toBe(filtered);
    expect(cards2).toBe(cards);
    expect(stats2).toBe(stats);
  });

  it('a new query filters once and does not rebuild the stats', () => {
    const { store, readAll } = setup();
    const [, , stats] = readAll();
    filterCalls.mockClear();
    statsCalls.mockClear();
    store.dispatch(CoursesPageActions.queryChanged({ query: 'angular' }));
    const [filtered2, , stats2] = readAll();
    expect(filterCalls).toHaveBeenCalledTimes(1);
    expect(statsCalls).not.toHaveBeenCalled();
    expect(stats2).toBe(stats);
    expect(titles(filtered2)).toEqual(['Angular basics', 'Angular signals']);
  });

  it('typing the same query again does not filter again', () => {
    const { store, readAll } = setup();
    store.dispatch(CoursesPageActions.queryChanged({ query: 'angular' }));
    const [filtered] = readAll();
    filterCalls.mockClear();
    store.dispatch(CoursesPageActions.queryChanged({ query: 'angular' }));
    const [filtered2] = readAll();
    expect(filterCalls).not.toHaveBeenCalled();
    expect(filtered2).toBe(filtered);
  });

  it('enrolling does not filter again: only the cards and the stats are rebuilt', () => {
    const { store, readAll } = setup();
    const [filtered, cards] = readAll();
    filterCalls.mockClear();
    statsCalls.mockClear();
    store.dispatch(CoursesPageActions.enrolled({ courseId: 2 }));
    const [filtered2, cards2, stats2] = readAll();
    expect(filterCalls).not.toHaveBeenCalled();
    expect(statsCalls).toHaveBeenCalledTimes(1);
    expect(filtered2).toBe(filtered);
    expect(cards2).not.toBe(cards);
    expect(stats2.enrolled).toBe(1);
  });
});

describe('CourseListComponent', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(CourseListComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const rows = () => [...el.querySelectorAll('[data-testid="course"]')].map((row) => row.textContent?.trim());
    const statsText = () => el.querySelector('[data-testid="stats"]')?.textContent?.replace(/\s+/g, ' ').trim();
    return { ...ctx, fixture, el, rows, statsText };
  }

  it('shows a row per course and the stats line', () => {
    const { rows, statsText } = render();
    expect(rows()).toEqual([
      'Angular basics · beginner',
      'Angular signals · advanced',
      'RxJS in practice · advanced',
      'TypeScript for beginners · beginner',
    ]);
    expect(statsText()).toBe('Enrolled in 0 of 4 courses, 0 lessons to go');
  });

  it('typing in the search box dispatches Query Changed and narrows the list', () => {
    const { fixture, el, rows } = render();
    const input = el.querySelector('input') as HTMLInputElement;
    input.value = 'signals';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(rows()).toEqual(['Angular signals · advanced']);
  });

  it('Enroll marks the course and updates the stats', () => {
    const { fixture, el, rows, statsText } = render();
    const buttons = [...el.querySelectorAll('button')];
    expect(buttons.map((b) => b.textContent?.trim())).toEqual(['Enroll', 'Enroll', 'Enroll', 'Enroll']);
    buttons[1]?.click();
    fixture.detectChanges();
    expect(rows()[1]).toBe('Angular signals · advanced · enrolled');
    expect(el.querySelectorAll('button')).toHaveLength(3);
    expect(statsText()).toBe('Enrolled in 1 of 4 courses, 8 lessons to go');
  });
});
