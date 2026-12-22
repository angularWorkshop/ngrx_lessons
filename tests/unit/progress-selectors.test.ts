import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Store, provideState, provideStore } from '@ngrx/store';

import { calcProgress } from '../../src/calc-progress';
import { CourseProgressComponent } from '../../src/course-progress.component';
import { LayoutActions, LessonPageActions, ProgressApiActions } from '../../src/progress.actions';
import { progressFeature } from '../../src/progress.feature';
import { selectCourseProgress, type CourseProgressSelector } from '../../src/progress.selectors';

// The real functions run; the test counts calcProgress calls and records every selector the factory creates.
const created: { id: number; selector: CourseProgressSelector; release: ReturnType<typeof vi.fn> }[] = [];

vi.mock('../../src/calc-progress', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/calc-progress')>();
  return { ...actual, calcProgress: vi.fn(actual.calcProgress) };
});

vi.mock('../../src/progress.selectors', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/progress.selectors')>();
  return {
    ...actual,
    selectCourseProgress: vi.fn((id: number) => {
      const selector = actual.selectCourseProgress(id);
      const release = vi.fn(selector.release);
      selector.release = release;
      created.push({ id, selector, release });
      return selector;
    }),
  };
});

const calcCalls = vi.mocked(calcProgress);

function setup() {
  created.length = 0;
  TestBed.configureTestingModule({ providers: [provideStore(), provideState(progressFeature)] });
  const store = TestBed.inject(Store);
  store.dispatch(
    ProgressApiActions.coursesLoaded({
      courses: [
        { id: 1, title: 'Angular basics', lessonIds: [11, 12, 13, 14] },
        { id: 2, title: 'RxJS in practice', lessonIds: [21, 22] },
      ],
    }),
  );
  const state = () => store.selectSignal((s) => s)();
  return { store, state };
}

describe('selectCourseProgress(courseId)', () => {
  it('returns the progress of the course, or null for an unknown id', () => {
    const { store, state } = setup();
    store.dispatch(LessonPageActions.lessonCompleted({ courseId: 1, lessonId: 12 }));
    expect(selectCourseProgress(1)(state())).toEqual({ title: 'Angular basics', done: 1, total: 4, percent: 25 });
    expect(selectCourseProgress(99)(state())).toBeNull();
  });

  it('every call of the factory returns its own selector, nothing is cached in the module', () => {
    setup();
    const first = selectCourseProgress(1);
    const second = selectCourseProgress(1);
    expect(second).not.toBe(first);
  });

  it('selectors for two courses keep their own results', () => {
    const { state } = setup();
    const angular = selectCourseProgress(1);
    const rxjs = selectCourseProgress(2);
    const a = angular(state());
    const r = rxjs(state());
    calcCalls.mockClear();
    expect(angular(state())).toBe(a);
    expect(rxjs(state())).toBe(r);
    expect(calcCalls).not.toHaveBeenCalled();
  });

  it('a course with no completed lessons is not recomputed after a theme change or a lesson in another course', () => {
    const { store, state } = setup();
    const angular = selectCourseProgress(1);
    const before = angular(state());
    calcCalls.mockClear();
    store.dispatch(LayoutActions.themeToggled());
    store.dispatch(LessonPageActions.lessonCompleted({ courseId: 2, lessonId: 22 }));
    expect(angular(state())).toBe(before);
    expect(calcCalls).not.toHaveBeenCalled();
  });

  it('a lesson completed in another course does not recompute this course', () => {
    const { store, state } = setup();
    store.dispatch(LessonPageActions.lessonCompleted({ courseId: 1, lessonId: 11 }));
    const angular = selectCourseProgress(1);
    const before = angular(state());
    calcCalls.mockClear();
    store.dispatch(LessonPageActions.lessonCompleted({ courseId: 2, lessonId: 21 }));
    expect(angular(state())).toBe(before);
    expect(calcCalls).not.toHaveBeenCalled();
  });

  it('a lesson completed in this course recomputes it once', () => {
    const { store, state } = setup();
    const angular = selectCourseProgress(1);
    angular(state());
    calcCalls.mockClear();
    store.dispatch(LessonPageActions.lessonCompleted({ courseId: 1, lessonId: 13 }));
    expect(angular(state())?.percent).toBe(25);
    expect(calcCalls).toHaveBeenCalledTimes(1);
  });
});

@Component({
  imports: [CourseProgressComponent],
  template: `
    <app-course-progress [courseId]="first()" />
    @if (showSecond()) {
      <app-course-progress [courseId]="second()" />
    }
  `,
})
class HostComponent {
  readonly first = signal(1);
  readonly second = signal(2);
  readonly showSecond = signal(true);
}

describe('CourseProgressComponent', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const lines = () => [...el.querySelectorAll('[data-testid="progress"]')].map((p) => p.textContent?.trim());
    return { ...ctx, fixture, host: fixture.componentInstance, lines };
  }

  it('each component shows the progress of its own course', () => {
    const { store, fixture, lines } = render();
    store.dispatch(LessonPageActions.lessonCompleted({ courseId: 1, lessonId: 11 }));
    fixture.detectChanges();
    expect(lines()).toEqual(['Angular basics: 1 of 4 lessons (25%)', 'RxJS in practice: 0 of 2 lessons (0%)']);
  });

  it('an unknown course shows Course not found', () => {
    const { fixture, host, lines } = render();
    host.second.set(99);
    fixture.detectChanges();
    expect(lines()[1]).toBe('Course not found');
  });

  it('a component creates one selector for its course, not one per action or check', () => {
    const { store, fixture } = render();
    for (let i = 0; i < 5; i++) {
      store.dispatch(LayoutActions.themeToggled());
      fixture.detectChanges();
    }
    store.dispatch(LessonPageActions.lessonCompleted({ courseId: 1, lessonId: 14 }));
    fixture.detectChanges();
    expect(created.map((c) => c.id)).toEqual([1, 2]);
  });

  it('a new course id replaces the selector and releases the old one', () => {
    const { fixture, host, lines } = render();
    host.first.set(2);
    fixture.detectChanges();
    expect(created.map((c) => c.id)).toEqual([1, 2, 2]);
    expect(created[0]?.release).toHaveBeenCalled();
    expect(created[1]?.release).not.toHaveBeenCalled();
    expect(lines()[0]).toBe('RxJS in practice: 0 of 2 lessons (0%)');
  });

  it('a destroyed component releases its selector', () => {
    const { fixture, host } = render();
    host.showSecond.set(false);
    fixture.detectChanges();
    expect(created[1]?.release).toHaveBeenCalled();
    expect(created[0]?.release).not.toHaveBeenCalled();
  });
});
