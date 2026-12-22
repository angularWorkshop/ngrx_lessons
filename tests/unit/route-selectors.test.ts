import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { Store } from '@ngrx/store';

import { appProviders } from '../../src/app.config';
import {
  selectCourseId,
  selectCourseLessons,
  selectCurrentLesson,
  selectLessonId,
  selectNextLessonId,
  selectTab,
} from '../../src/route.selectors';

async function open(url: string) {
  TestBed.configureTestingModule({ providers: appProviders });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  const store = TestBed.inject(Store);
  return { harness, store };
}

function text(harness: RouterTestingHarness, testId: string): string | undefined {
  harness.detectChanges();
  return (harness.fixture.nativeElement as HTMLElement).querySelector(`[data-testid="${testId}"]`)?.textContent?.trim();
}

describe('the router is connected to the store', () => {
  it('the router state lives under the "router" key and follows the URL', async () => {
    const { store } = await open('/courses/7/lessons/3?tab=notes');
    const router = store.selectSignal((state: Record<string, unknown>) => state['router'] as { state?: { url: string } } | undefined);
    expect(router()?.state?.url).toBe('/courses/7/lessons/3?tab=notes');
  });

  it('selectCourseId and selectLessonId are numbers, courseId comes from the parent route', async () => {
    const { store } = await open('/courses/7/lessons/3');
    expect(store.selectSignal(selectCourseId)()).toBe(7);
    expect(store.selectSignal(selectLessonId)()).toBe(3);
  });

  it('the selectors follow the next navigation', async () => {
    const { harness, store } = await open('/courses/7/lessons/3');
    const lessonId = store.selectSignal(selectLessonId);
    await harness.navigateByUrl('/courses/8/lessons/12');
    expect(lessonId()).toBe(12);
    expect(store.selectSignal(selectCourseId)()).toBe(8);
  });
});

describe('route selectors', () => {
  it('a segment that is not a positive whole number gives null', async () => {
    const { harness, store } = await open('/courses/7/lessons/intro');
    const lessonId = store.selectSignal(selectLessonId);
    expect(lessonId()).toBeNull();
    await harness.navigateByUrl('/courses/7/lessons/0');
    expect(lessonId()).toBeNull();
    await harness.navigateByUrl('/courses/7/lessons/2.5');
    expect(lessonId()).toBeNull();
  });

  it('selectTab reads ?tab=, and a missing or unknown tab gives "video"', async () => {
    const { harness, store } = await open('/courses/7/lessons/3?tab=quiz');
    const tab = store.selectSignal(selectTab);
    expect(tab()).toBe('quiz');
    await harness.navigateByUrl('/courses/7/lessons/3');
    expect(tab()).toBe('video');
    await harness.navigateByUrl('/courses/7/lessons/3?tab=comments');
    expect(tab()).toBe('video');
  });

  it('selectCourseLessons gives the lessons of the course from the URL in course order', async () => {
    const { store } = await open('/courses/7/lessons/3');
    expect(store.selectSignal(selectCourseLessons)().map((lesson) => lesson.id)).toEqual([2, 3, 5]);
  });

  it('selectCourseLessons keeps the same array when only the tab changes', async () => {
    const { harness, store } = await open('/courses/7/lessons/3?tab=video');
    const lessons = store.selectSignal(selectCourseLessons);
    const first = lessons();
    await harness.navigateByUrl('/courses/7/lessons/3?tab=notes');
    await harness.navigateByUrl('/courses/7/lessons/5');
    expect(lessons()).toBe(first);
  });

  it('selectCurrentLesson finds the lesson; a lesson of another course or an unknown id gives null', async () => {
    const { harness, store } = await open('/courses/7/lessons/3');
    const current = store.selectSignal(selectCurrentLesson);
    expect(current()?.title).toBe('computed and effect');
    await harness.navigateByUrl('/courses/7/lessons/12');
    expect(current()).toBeNull();
    await harness.navigateByUrl('/courses/7/lessons/99');
    expect(current()).toBeNull();
  });

  it('selectNextLessonId is the next lesson by order, null on the last one', async () => {
    const { harness, store } = await open('/courses/7/lessons/2');
    const next = store.selectSignal(selectNextLessonId);
    expect(next()).toBe(3);
    await harness.navigateByUrl('/courses/7/lessons/3');
    expect(next()).toBe(5);
    await harness.navigateByUrl('/courses/7/lessons/5');
    expect(next()).toBeNull();
  });
});

describe('LessonPageComponent', () => {
  it('shows the lesson and the tab from the URL', async () => {
    const { harness } = await open('/courses/7/lessons/3?tab=notes');
    expect(text(harness, 'title')).toBe('computed and effect');
    expect(text(harness, 'tab')).toBe('Tab: notes');
  });

  it('the same page follows a move to another lesson of the course', async () => {
    const { harness } = await open('/courses/7/lessons/2');
    const page = harness.routeDebugElement?.componentInstance as unknown;
    await harness.navigateByUrl('/courses/7/lessons/5');
    expect(harness.routeDebugElement?.componentInstance).toBe(page);
    expect(text(harness, 'title')).toBe('Signal inputs');
  });

  it('the Next lesson link leads to the next lesson; there is no link on the last one, and an unknown lesson shows Lesson not found', async () => {
    const { harness } = await open('/courses/7/lessons/3');
    harness.detectChanges();
    const link = () => (harness.fixture.nativeElement as HTMLElement).querySelector('[data-testid="next"]');
    expect(link()?.getAttribute('href')).toBe('/courses/7/lessons/5');
    await harness.navigateByUrl('/courses/7/lessons/5');
    harness.detectChanges();
    expect(link()).toBeNull();
    await harness.navigateByUrl('/courses/7/lessons/99');
    expect(text(harness, 'not-found')).toBe('Lesson not found');
  });
});
