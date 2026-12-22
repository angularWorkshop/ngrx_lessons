import { type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CoursePageComponent } from '../../src/course-page.component';
import { CourseProgressService } from '../../src/course-progress.service';
import { LessonSidebarComponent } from '../../src/lesson-sidebar.component';
import { LessonViewComponent } from '../../src/lesson-view.component';

function render<T>(component: Type<T>) {
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const find = (testId: string) => el.querySelector(`[data-testid="${testId}"]`) as HTMLElement | null;
  const text = (testId: string) => find(testId)?.textContent?.trim() ?? null;
  const items = () => [...el.querySelectorAll<HTMLElement>('[data-testid="lesson"]')];
  const current = () => items().find((li) => li.getAttribute('aria-current') === 'true')?.textContent?.trim() ?? null;
  const marked = () => items().filter((li) => li.textContent?.includes('✓')).map((li) => li.textContent?.replace('✓', '').trim());
  const click = (target: HTMLElement | null) => {
    if (!target) throw new Error('The element to click is not on the page');
    target.click();
    fixture.detectChanges();
  };
  return { fixture, el, find, text, items, current, marked, click, refresh: () => fixture.detectChanges() };
}

describe('CourseProgressService', () => {
  it('starts on the first lesson with nothing completed', () => {
    const progress = TestBed.inject(CourseProgressService);
    expect(progress.currentId()).toBe(1);
    expect(progress.currentLesson()?.title).toBe('Components');
    expect(progress.completedIds()).toEqual([]);
    expect(progress.completedCount()).toBe(0);
  });

  it('toggleComplete marks a lesson and unmarks it on the second call', () => {
    const progress = TestBed.inject(CourseProgressService);
    progress.toggleComplete(3);
    progress.toggleComplete(1);
    expect(progress.completedIds()).toEqual([3, 1]);
    expect(progress.isCompleted(3)).toBe(true);
    progress.toggleComplete(3);
    expect(progress.completedIds()).toEqual([1]);
    expect(progress.completedCount()).toBe(1);
  });

  it('next moves to the following lesson and stops on the last one; select ignores an unknown id', () => {
    const progress = TestBed.inject(CourseProgressService);
    progress.select(4);
    progress.next();
    expect(progress.currentLesson()?.title).toBe('Routing');
    expect(progress.isLast()).toBe(true);
    progress.next();
    expect(progress.currentId()).toBe(5);
    progress.select(42);
    expect(progress.currentId()).toBe(5);
  });
});

describe('CoursePageComponent: the sidebar and the lesson view share one state', () => {
  it('a click on a lesson in the sidebar opens it in the view and highlights it', () => {
    const page = render(CoursePageComponent);
    expect(page.text('lesson-title')).toBe('Components');
    page.click(page.items()[2] ?? null);
    expect(page.text('lesson-title')).toBe('Signals');
    expect(page.current()).toBe('Signals');
  });

  it('Mark as complete in the view puts ✓ in the sidebar and updates the counter', () => {
    const page = render(CoursePageComponent);
    expect(page.text('progress')).toBe('0 of 5 completed');
    page.click(page.find('complete'));
    expect(page.text('complete')).toBe('Completed');
    expect(page.marked()).toEqual(['Components']);
    expect(page.text('progress')).toBe('1 of 5 completed');
    page.click(page.find('complete'));
    expect(page.text('complete')).toBe('Mark as complete');
    expect(page.marked()).toEqual([]);
  });

  it('Next lesson in the view moves the highlight in the sidebar', () => {
    const page = render(CoursePageComponent);
    page.click(page.find('next'));
    page.click(page.find('next'));
    expect(page.text('lesson-title')).toBe('Signals');
    expect(page.current()).toBe('Signals');
  });

  it('Next lesson is disabled on the last lesson', () => {
    const page = render(CoursePageComponent);
    expect((page.find('next') as HTMLButtonElement).disabled).toBe(false);
    page.click(page.items()[4] ?? null);
    expect((page.find('next') as HTMLButtonElement).disabled).toBe(true);
  });

  it('a change made through the service shows up in both components', () => {
    const page = render(CoursePageComponent);
    const progress = TestBed.inject(CourseProgressService);
    progress.select(4);
    progress.toggleComplete(4);
    page.refresh();
    expect(page.text('lesson-title')).toBe('Services');
    expect(page.text('complete')).toBe('Completed');
    expect(page.current()).toBe('Services ✓');
    expect(page.text('progress')).toBe('1 of 5 completed');
  });
});

describe('the state outlives the components', () => {
  it('two separately created components see the same lesson and progress', () => {
    const sidebar = render(LessonSidebarComponent);
    const view = render(LessonViewComponent);
    sidebar.click(sidebar.items()[1] ?? null);
    view.refresh();
    expect(view.text('lesson-title')).toBe('Templates');
    view.click(view.find('complete'));
    sidebar.refresh();
    expect(sidebar.marked()).toEqual(['Templates']);
  });

  it('a lesson view created again after being destroyed shows the same lesson and status', () => {
    const first = render(LessonViewComponent);
    first.click(first.find('next'));
    first.click(first.find('complete'));
    first.fixture.destroy();
    const second = render(LessonViewComponent);
    expect(second.text('lesson-title')).toBe('Templates');
    expect(second.text('complete')).toBe('Completed');
  });
});
