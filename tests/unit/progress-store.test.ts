import { Component, isSignal, isWritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AnalyticsApi } from '../../src/analytics-api';
import { LessonChecklistComponent } from '../../src/lesson-checklist.component';
import { ProgressAnalytics } from '../../src/progress-analytics';
import { ProgressBadgeComponent } from '../../src/progress-badge.component';
import { ProgressStore, type ProgressState } from '../../src/progress-store';

/** Fake AnalyticsApi: remembers every event instead of printing it. */
class FakeAnalyticsApi implements Pick<AnalyticsApi, 'track'> {
  readonly events: { event: string; value: number }[] = [];

  track(event: string, value: number): void {
    this.events.push({ event, value });
  }
}

function setup() {
  const analytics = new FakeAnalyticsApi();
  TestBed.configureTestingModule({ providers: [{ provide: AnalyticsApi, useValue: analytics }] });
  return { analytics, store: TestBed.inject(ProgressStore) };
}

describe('ProgressStore: the new signal API', () => {
  it('starts with 4 lessons, nothing completed, nothing opened, 0 percent', () => {
    const { store } = setup();
    expect(store.state().lessonIds).toEqual([1, 2, 3, 4]);
    expect(store.completedIds()).toEqual([]);
    expect(store.lastOpenedId()).toBeNull();
    expect(store.percent()).toBe(0);
  });

  it('complete, reopen and open change the signals right away, without waiting for Angular', () => {
    const { store } = setup();
    store.complete(1);
    store.complete(2);
    expect(store.completedIds()).toEqual([1, 2]);
    expect(store.percent()).toBe(50);
    store.reopen(1);
    expect(store.completedIds()).toEqual([2]);
    expect(store.percent()).toBe(25);
    store.open(3);
    expect(store.lastOpenedId()).toBe(3);
  });

  it('completing a completed lesson or reopening an open one changes nothing, not even the state object', () => {
    const { store } = setup();
    store.complete(1);
    const before = store.state();
    store.complete(1);
    store.reopen(4);
    expect(store.state()).toBe(before);
    expect(store.completedIds()).toEqual([1]);
  });

  it('every change makes a new state object, and an old snapshot stays as it was', () => {
    const { store } = setup();
    const before = store.snapshot;
    store.complete(1);
    expect(before.completedIds).toEqual([]);
    expect(store.snapshot).not.toBe(before);
    expect(store.snapshot.completedIds).toEqual([1]);
    expect(store.percent()).toBe(25);
  });

  it('state, completedIds, lastOpenedId and percent are read-only signals', () => {
    const { store } = setup();
    for (const value of [store.state, store.completedIds, store.lastOpenedId, store.percent]) {
      expect(isSignal(value)).toBe(true);
      expect(isWritableSignal(value)).toBe(false);
    }
  });
});

describe('ProgressStore: the old Observable API still works', () => {
  it('state$ gives the current state to a late subscriber, then every change', () => {
    const { store } = setup();
    store.complete(1);
    TestBed.tick();
    const seen: ProgressState[] = [];
    store.state$.subscribe((state) => seen.push(state));
    TestBed.tick();
    expect(seen.at(-1)?.completedIds).toEqual([1]);
    store.complete(2);
    store.open(2);
    TestBed.tick();
    expect(seen.at(-1)?.completedIds).toEqual([1, 2]);
    expect(seen.at(-1)).toBe(store.snapshot);
    expect(seen.at(-1)).toBe(store.state());
  });

  it('select can be called outside an injection context and skips repeated values', () => {
    const { store } = setup();
    const seen: (number | null)[] = [];
    store.select((state) => state.lastOpenedId).subscribe((id) => seen.push(id));
    TestBed.tick();
    store.open(2);
    TestBed.tick();
    store.complete(1);
    TestBed.tick();
    store.open(2);
    TestBed.tick();
    expect(seen).toEqual([null, 2]);
  });

  it('old ProgressAnalytics gets one event per percent change and none for opening a lesson', () => {
    const { analytics, store } = setup();
    TestBed.inject(ProgressAnalytics);
    TestBed.tick();
    store.complete(1);
    TestBed.tick();
    store.open(2);
    TestBed.tick();
    store.complete(1);
    TestBed.tick();
    store.complete(2);
    TestBed.tick();
    expect(analytics.events).toEqual([
      { event: 'course_progress', value: 0 },
      { event: 'course_progress', value: 25 },
      { event: 'course_progress', value: 50 },
    ]);
  });
});

@Component({
  imports: [ProgressBadgeComponent, LessonChecklistComponent],
  template: `<app-progress-badge /><app-lesson-checklist />`,
})
class CoursePageComponent {}

describe('components', () => {
  function render<T>(component: new () => T) {
    const ctx = setup();
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const text = (testId: string) => el.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() ?? null;
    const update = () => {
      TestBed.tick();
      fixture.detectChanges();
    };
    return { ...ctx, fixture, el, text, update };
  }

  it('ProgressBadgeComponent shows "N of 4 lessons · P%" after a store change', () => {
    const page = render(ProgressBadgeComponent);
    expect(page.text('progress')).toBe('0 of 4 lessons · 0%');
    page.store.complete(3);
    page.fixture.detectChanges();
    expect(page.text('progress')).toBe('1 of 4 lessons · 25%');
  });

  it('ProgressBadgeComponent shows Course complete only at 100%', () => {
    const page = render(ProgressBadgeComponent);
    [1, 2, 3].forEach((id) => page.store.complete(id));
    page.fixture.detectChanges();
    expect(page.text('done')).toBeNull();
    page.store.complete(4);
    page.fixture.detectChanges();
    expect(page.text('progress')).toBe('4 of 4 lessons · 100%');
    expect(page.text('done')).toBe('Course complete');
    page.store.reopen(2);
    page.fixture.detectChanges();
    expect(page.text('done')).toBeNull();
  });

  it('the old LessonChecklistComponent works unchanged next to the new badge', () => {
    const page = render(CoursePageComponent);
    page.update();
    const buttons = () => [...page.el.querySelectorAll<HTMLButtonElement>('[data-testid="toggle"]')];
    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Complete', 'Complete', 'Complete', 'Complete']);
    buttons()[1]?.click();
    page.update();
    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Complete', 'Reopen', 'Complete', 'Complete']);
    expect(page.text('progress')).toBe('1 of 4 lessons · 25%');
    page.el.querySelectorAll<HTMLElement>('[data-testid="lesson"] span')[2]?.click();
    page.update();
    expect(page.text('last-opened')).toBe('Last opened: 3');
    buttons()[1]?.click();
    page.update();
    expect(page.text('progress')).toBe('0 of 4 lessons · 0%');
  });
});
