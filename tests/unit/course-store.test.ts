import { isWritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CoursePageComponent } from '../../src/course-page.component';
import { CourseStore } from '../../src/course-store';
import { LessonsApi } from '../../src/lessons-api';
import { FakeLessonsApi } from './fake-api';

function setup() {
  const api = new FakeLessonsApi();
  TestBed.configureTestingModule({ providers: [{ provide: LessonsApi, useValue: api }] });
  const store = TestBed.inject(CourseStore);
  TestBed.tick();
  return { api, store };
}

const components = { id: 1, title: 'Components' };
const signalsLesson = { id: 2, title: 'Signals' };
const observables = { id: 4, title: 'Observables' };

describe('CourseStore: one stream, one request', () => {
  it('requests the current course once, and lessons starts as an empty array', () => {
    const { api, store } = setup();
    expect(api.calls).toHaveLength(1);
    expect(api.call(0).courseId).toBe('angular');
    expect(store.lessons()).toEqual([]);
    expect(store.loading()).toBe(true);
  });

  it('the answer lands in lessons and loading ends', () => {
    const { api, store } = setup();
    api.call(0).respond([components, signalsLesson]);
    expect(store.lessons()).toEqual([components, signalsLesson]);
    expect(store.loading()).toBe(false);
  });

  it('lessons, loading and error are read-only signals', () => {
    const { store } = setup();
    expect(isWritableSignal(store.lessons)).toBe(false);
    expect(isWritableSignal(store.loading)).toBe(false);
    expect(isWritableSignal(store.error)).toBe(false);
    expect(isWritableSignal(store.courseId)).toBe(false);
  });

  it('selecting another course cancels the request in flight and asks for the new one', () => {
    const { api, store } = setup();
    store.selectCourse('rxjs');
    TestBed.tick();
    expect(api.calls).toHaveLength(2);
    expect(api.call(0).closed).toBe(true);
    expect(api.call(1).courseId).toBe('rxjs');
    api.call(1).respond([observables]);
    expect(store.lessons()).toEqual([observables]);
  });

  it('a late answer for the old course does not overwrite the new one', () => {
    const { api, store } = setup();
    store.selectCourse('rxjs');
    TestBed.tick();
    api.call(1).respond([observables]);
    api.call(0).respond([components, signalsLesson]);
    expect(store.lessons()).toEqual([observables]);
    expect(store.courseId()).toBe('rxjs');
  });

  it('selecting the same course again sends no request', () => {
    const { api, store } = setup();
    api.call(0).respond([components]);
    store.selectCourse('angular');
    TestBed.tick();
    expect(api.calls).toHaveLength(1);
  });

  it('a failed request sets error and an empty list, and the next course still loads', () => {
    const { api, store } = setup();
    api.call(0).respond([components]);
    store.selectCourse('ngrx');
    TestBed.tick();
    api.call(1).fail(new Error('Server unavailable'));
    expect(store.error()).toBe('Server unavailable');
    expect(store.lessons()).toEqual([]);
    expect(store.loading()).toBe(false);
    store.selectCourse('rxjs');
    TestBed.tick();
    expect(store.error()).toBeNull();
    api.call(2).respond([observables]);
    expect(store.lessons()).toEqual([observables]);
  });
});

describe('CoursePageComponent: two readers, still one request', () => {
  function render() {
    const ctx = setup();
    const fixture = TestBed.createComponent(CoursePageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const text = (testId: string) => el.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() ?? null;
    const titles = () => [...el.querySelectorAll('[data-testid="lesson"]')].map((li) => li.textContent?.trim());
    const update = () => {
      TestBed.tick();
      fixture.detectChanges();
    };
    return { ...ctx, fixture, el, text, titles, update };
  }

  it('the count and the list share one request and show the same lessons', () => {
    const page = render();
    expect(page.api.calls).toHaveLength(1);
    expect(page.text('loading')).toBe('Loading…');
    page.api.call(0).respond([components, signalsLesson]);
    page.update();
    expect(page.titles()).toEqual(['Components', 'Signals']);
    expect(page.text('count')).toBe('2 lessons');
    expect(page.api.calls).toHaveLength(1);
  });

  it('the course select switches the course with one new request', () => {
    const page = render();
    page.api.call(0).respond([components]);
    page.update();
    expect(page.text('count')).toBe('1 lesson');
    const select = page.el.querySelector<HTMLSelectElement>('[data-testid="course"]')!;
    select.value = 'rxjs';
    select.dispatchEvent(new Event('change'));
    page.update();
    expect(page.api.calls).toHaveLength(2);
    page.api.call(1).fail(new Error('Server unavailable'));
    page.update();
    expect(page.text('error')).toBe('Failed to load: Server unavailable');
    expect(page.text('count')).toBe('0 lessons');
  });

  it('closing and reopening the page sends no new request', () => {
    const page = render();
    page.api.call(0).respond([components]);
    page.fixture.destroy();
    const again = TestBed.createComponent(CoursePageComponent);
    again.detectChanges();
    TestBed.tick();
    expect(page.api.calls).toHaveLength(1);
    expect((again.nativeElement as HTMLElement).querySelector('[data-testid="count"]')?.textContent?.trim()).toBe('1 lesson');
  });
});
