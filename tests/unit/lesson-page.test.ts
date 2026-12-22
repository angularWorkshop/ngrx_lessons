import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { appRouter } from '../../src/app.routes';
import { LessonPageComponent } from '../../src/lesson-page.component';
import { LessonsApi } from '../../src/lessons-api';
import { FakeLessonsApi, details, flush } from './fake-api';

async function open(url: string) {
  const api = new FakeLessonsApi();
  TestBed.configureTestingModule({ providers: [appRouter, { provide: LessonsApi, useValue: api }] });
  const harness = await RouterTestingHarness.create();
  const router = TestBed.inject(Router);
  const el = () => harness.routeNativeElement as HTMLElement;
  const text = (id: string) => el().querySelector(`[data-testid="${id}"]`)?.textContent?.trim();
  /** Renders, runs effects (this is when the resource sends its request) and renders again. */
  const settle = async () => {
    harness.detectChanges();
    TestBed.tick();
    await flush();
    harness.detectChanges();
  };
  const go = async (target: string) => {
    await harness.navigateByUrl(target);
    await settle();
  };
  await go(url);
  return { api, harness, router, el, text, settle, go };
}

describe('LessonPageComponent: route params as inputs', () => {
  it('path params arrive as numbers and the lesson is requested once', async () => {
    const { api, text, settle } = await open('/courses/2/lessons/5');
    expect(api.calls.map((call) => [call.courseId, call.lessonId])).toEqual([[2, 5]]);
    expect(text('loading')).toBe('Loading…');
    await api.call(0).resolve(details(2, 5));
    await settle();
    expect(text('title')).toBe('Lesson 5');
    expect(text('content')).toBe('Theory of lesson 5');
  });

  it('another lesson in the same course reuses the page: new inputs, new request, the old one is aborted', async () => {
    const { api, harness, go, text, settle } = await open('/courses/2/lessons/5');
    const page = harness.routeDebugElement?.componentInstance;
    await go('/courses/2/lessons/6');
    expect(harness.routeDebugElement?.componentInstance).toBe(page);
    expect(api.calls.map((call) => call.lessonId)).toEqual([5, 6]);
    expect(api.call(0).signal.aborted).toBe(true);
    await api.call(1).resolve(details(2, 6));
    await settle();
    expect(text('title')).toBe('Lesson 6');
  });

  it('the same lesson number in another course is a new request', async () => {
    const { api, go } = await open('/courses/2/lessons/5');
    await api.call(0).resolve(details(2, 5));
    await go('/courses/3/lessons/5');
    expect(api.calls.map((call) => [call.courseId, call.lessonId])).toEqual([
      [2, 5],
      [3, 5],
    ]);
  });

  it('a lesson id that is not a number sends nothing and shows Lesson not found', async () => {
    const { api, text } = await open('/courses/2/lessons/intro');
    expect(api.calls).toHaveLength(0);
    expect(text('not-found')).toBe('Lesson not found');
  });

  it('a failed request shows Failed to load lesson', async () => {
    const { api, text, settle } = await open('/courses/2/lessons/5');
    await api.call(0).reject(new Error('Server unavailable'));
    await settle();
    expect(text('error')).toBe('Failed to load lesson');
  });
});

describe('LessonPageComponent: query param tab', () => {
  it('?tab=notes shows the notes, an unknown tab shows the content', async () => {
    const { api, go, text, settle } = await open('/courses/2/lessons/5?tab=notes');
    await api.call(0).resolve(details(2, 5));
    await settle();
    expect(text('notes')).toBe('Notes of lesson 5');
    expect(text('content')).toBeUndefined();
    await go('/courses/2/lessons/5?tab=quiz');
    expect(text('content')).toBe('Theory of lesson 5');
  });

  it('when tab disappears from the URL the page goes back to the content', async () => {
    const { api, go, text, settle } = await open('/courses/2/lessons/5?tab=notes');
    await api.call(0).resolve(details(2, 5));
    await settle();
    await go('/courses/2/lessons/5');
    expect(text('content')).toBe('Theory of lesson 5');
    expect(text('notes')).toBeUndefined();
    expect(api.calls).toHaveLength(1);
  });

  it('the Next lesson link points to the next lesson and keeps the query params', async () => {
    const { el, router, settle } = await open('/courses/2/lessons/5?tab=notes');
    const link = el().querySelector('[data-testid="next"]') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/courses/2/lessons/6?tab=notes');
    link.click();
    await settle();
    expect(router.url).toBe('/courses/2/lessons/6?tab=notes');
  });
});

describe('LessonPageComponent outside a route', () => {
  it('inputs can be set directly: the page needs no route params', async () => {
    const api = new FakeLessonsApi();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: LessonsApi, useValue: api }] });
    const fixture = TestBed.createComponent(LessonPageComponent);
    fixture.componentRef.setInput('courseId', '1');
    fixture.componentRef.setInput('lessonId', '3');
    fixture.componentRef.setInput('tab', 'notes');
    fixture.detectChanges();
    TestBed.tick();
    expect(api.calls.map((call) => [call.courseId, call.lessonId])).toEqual([[1, 3]]);
    await api.call(0).resolve(details(1, 3));
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[data-testid="notes"]')?.textContent).toBe(
      'Notes of lesson 3',
    );
  });
});
