import { TestBed } from '@angular/core/testing';

import { LESSON_ID, LessonApi } from '../../src/lesson-api';
import { LessonPageComponent } from '../../src/lesson-page.component';
import { LessonViewersStore } from '../../src/lesson-viewers-store';
import { FakeLessonApi } from './fake-lesson-api';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);

function setup(lessonId = 7) {
  const api = new FakeLessonApi();
  TestBed.configureTestingModule({
    providers: [LessonViewersStore, { provide: LESSON_ID, useValue: lessonId }, { provide: LessonApi, useValue: api }],
  });
  return { api, store: TestBed.inject(LessonViewersStore) };
}

describe('LessonViewersStore: on creation', () => {
  it('creating the store joins the lesson and starts loading it, once', () => {
    const { api, store } = setup();
    expect(api.log).toEqual(['join 7', 'getLesson 7']);
    expect(store.loading()).toBe(true);
  });

  it('the lesson id comes from LESSON_ID', () => {
    const { api } = setup(12);
    expect(api.log).toEqual(['join 12', 'getLesson 12']);
  });

  it('the loaded lesson goes to lesson, loading is reset', async () => {
    const { api, store } = setup();
    await api.resolveLesson({ id: 7, title: 'Signals and computed' });
    expect(store.lesson()).toEqual({ id: 7, title: 'Signals and computed' });
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
  });

  it('a loading error goes to error', async () => {
    const { api, store } = setup();
    await api.rejectLesson(new Error('Lesson 7 not found'));
    expect(store.error()).toBe('Lesson 7 not found');
    expect(store.loading()).toBe(false);
    expect(store.lesson()).toBeNull();
  });
});

describe('LessonViewersStore: polling', () => {
  it('asks for the viewer count every 10 seconds, not earlier', async () => {
    const { api, store } = setup();
    api.viewers = 3;
    await wait(9_999);
    expect(api.count('countViewers')).toBe(0);
    await wait(1);
    expect(api.count('countViewers')).toBe(1);
    expect(store.viewers()).toBe(3);
    api.viewers = 5;
    await wait(10_000);
    expect(api.count('countViewers')).toBe(2);
    expect(store.viewers()).toBe(5);
  });

  it('when the store is destroyed it leaves the lesson once and stops polling', async () => {
    const { api } = setup();
    await wait(10_000);
    TestBed.resetTestingModule();
    expect(api.count('leave 7')).toBe(1);
    const polls = api.count('countViewers');
    await wait(60_000);
    expect(api.count('countViewers')).toBe(polls);
    expect(api.count('leave')).toBe(1);
  });

  it('nothing is sent until the store is created', async () => {
    const api = new FakeLessonApi();
    TestBed.configureTestingModule({
      providers: [LessonViewersStore, { provide: LESSON_ID, useValue: 7 }, { provide: LessonApi, useValue: api }],
    });
    await wait(30_000);
    expect(api.log).toEqual([]);
  });
});

describe('LessonPageComponent', () => {
  function configure() {
    const api = new FakeLessonApi();
    TestBed.configureTestingModule({ providers: [{ provide: LESSON_ID, useValue: 7 }, { provide: LessonApi, useValue: api }] });
    const open = () => {
      const fixture = TestBed.createComponent(LessonPageComponent);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const text = (selector: string) => el.querySelector(selector)?.textContent?.trim();
      return { fixture, text };
    };
    return { api, open };
  }

  it('shows Loading lesson…, then the title and the viewer count', async () => {
    const { api, open } = configure();
    const { fixture, text } = open();
    expect(text('[data-testid="loading"]')).toBe('Loading lesson…');
    await api.resolveLesson({ id: 7, title: 'Signals and computed' });
    api.viewers = 3;
    await wait(10_000);
    fixture.detectChanges();
    expect(text('[data-testid="loading"]')).toBeUndefined();
    expect(text('h1')).toBe('Signals and computed');
    expect(text('[data-testid="viewers"]')).toBe('3 watching now');
  });

  it('every open page has its own store: two pages join twice', () => {
    const { api, open } = configure();
    open();
    open();
    expect(api.count('join 7')).toBe(2);
    expect(api.count('getLesson 7')).toBe(2);
  });

  it('closing a page leaves the lesson and stops its polling, the other page keeps polling', async () => {
    const { api, open } = configure();
    const first = open();
    open();
    await wait(10_000);
    expect(api.count('countViewers')).toBe(2);
    first.fixture.destroy();
    expect(api.count('leave 7')).toBe(1);
    await wait(10_000);
    expect(api.count('countViewers')).toBe(3);
  });
});
