import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CoursesApi, EnrollmentApi } from '../../src/api';
import { CatalogPageComponent } from '../../src/catalog-page.component';
import { CatalogStore } from '../../src/catalog-store';
import { EnrollmentStore } from '../../src/enrollment-store';
import { HeaderComponent } from '../../src/header.component';
import { COURSES, FakeCoursesApi, FakeEnrollmentApi, flush } from './fakes';

function setup() {
  const courses = new FakeCoursesApi();
  const enrollment = new FakeEnrollmentApi();
  TestBed.configureTestingModule({
    providers: [
      { provide: CoursesApi, useValue: courses },
      { provide: EnrollmentApi, useValue: enrollment },
    ],
  });
  return { courses, enrollment };
}

@Component({
  selector: 'app-shell',
  imports: [HeaderComponent, CatalogPageComponent],
  template: `<app-header /><app-catalog-page />`,
})
class ShellComponent {}

async function renderShell() {
  const apis = setup();
  const fixture = TestBed.createComponent(ShellComponent);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const refresh = async () => {
    await flush();
    fixture.detectChanges();
  };
  await apis.courses.call(0).resolve(COURSES);
  await apis.enrollment.load(0).resolve([2]);
  await refresh();
  const card = (id: number) => el.querySelector(`[data-course="${id}"]`) as HTMLElement;
  const state = (id: number) => card(id).querySelector('.state')?.textContent?.trim() ?? card(id).querySelector('button')?.textContent?.trim();
  const myCourses = () => el.querySelector('[data-testid="my-courses"]')?.textContent?.trim();
  const search = async (text: string) => {
    const input = el.querySelector('input') as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await refresh();
  };
  return { ...apis, fixture, el, refresh, card, state, myCourses, search };
}

describe('EnrollmentStore', () => {
  it('loads the enrolled courses by itself, once, when it is created', async () => {
    const { enrollment } = setup();
    const store = TestBed.inject(EnrollmentStore);
    expect(enrollment.loadCalls).toHaveLength(1);
    await enrollment.load(0).resolve([2, 3]);
    expect(store.enrolledIds()).toEqual([2, 3]);
    expect(store.count()).toBe(2);
  });

  it('enroll(id) keeps the id in pendingIds while the request runs, then adds it to enrolledIds', async () => {
    const { enrollment } = setup();
    const store = TestBed.inject(EnrollmentStore);
    await enrollment.load(0).resolve([2]);
    void store.enroll(3);
    void store.enroll(3);
    expect(enrollment.enrollCalls.map((call) => call.args)).toEqual([[3]]);
    expect(store.pendingIds()).toEqual([3]);
    await enrollment.enrollCall(0).resolve();
    expect(store.enrolledIds()).toEqual([2, 3]);
    expect(store.pendingIds()).toEqual([]);
  });

  it('a failed enroll keeps the course out of enrolledIds and puts the message into error', async () => {
    const { enrollment } = setup();
    const store = TestBed.inject(EnrollmentStore);
    await enrollment.load(0).resolve([]);
    void store.enroll(4);
    await enrollment.enrollCall(0).reject(new Error('Course is full'));
    expect(store.enrolledIds()).toEqual([]);
    expect(store.pendingIds()).toEqual([]);
    expect(store.error()).toBe('Course is full');
  });
});

describe('CatalogStore', () => {
  it('cards follow the enrollment store, even when it changes after the catalog was created', async () => {
    const { courses, enrollment } = setup();
    const catalog = TestBed.inject(CatalogStore);
    await courses.call(0).resolve(COURSES);
    expect(catalog.cards().map((card) => card.enrolled)).toEqual([false, false, false, false]);
    await enrollment.load(0).resolve([2]);
    expect(catalog.cards().map((card) => card.enrolled)).toEqual([false, true, false, false]);
    void TestBed.inject(EnrollmentStore).enroll(1);
    expect(catalog.cards()[0]).toMatchObject({ id: 1, enrolled: false, enrolling: true });
    await enrollment.enrollCall(0).resolve();
    expect(catalog.cards()[0]).toMatchObject({ id: 1, enrolled: true, enrolling: false });
  });

  it('setQuery filters the cards by title and keeps the enrolled flags', async () => {
    const { courses, enrollment } = setup();
    const catalog = TestBed.inject(CatalogStore);
    await courses.call(0).resolve(COURSES);
    await enrollment.load(0).resolve([3]);
    catalog.setQuery('  ngrx ');
    expect(catalog.cards()).toEqual([{ id: 3, title: 'NgRx Store', enrolled: true, enrolling: false }]);
  });
});

describe('HeaderComponent', () => {
  it('on a page without the catalog shows the number of my courses', async () => {
    const { enrollment, courses } = setup();
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
    await enrollment.load(0).resolve([1, 2]);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent?.trim()).toBe('My courses: 2');
    expect(enrollment.loadCalls).toHaveLength(1);
    expect(courses.calls).toHaveLength(0);
  });
});

describe('header and catalog page together', () => {
  it('each list is requested once', async () => {
    const { courses, enrollment, state, myCourses } = await renderShell();
    expect(courses.calls).toHaveLength(1);
    expect(enrollment.loadCalls).toHaveLength(1);
    expect(state(2)).toBe('Enrolled');
    expect(myCourses()).toBe('My courses: 1');
  });

  it('Enroll goes through the enrollment API: Enrolling… while it runs, then Enrolled and the header grows', async () => {
    const { enrollment, card, state, myCourses, refresh, fixture } = await renderShell();
    (card(3).querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(enrollment.enrollCalls.map((call) => call.args)).toEqual([[3]]);
    expect(state(3)).toBe('Enrolling…');
    expect(myCourses()).toBe('My courses: 1');
    await enrollment.enrollCall(0).resolve();
    await refresh();
    expect(state(3)).toBe('Enrolled');
    expect(myCourses()).toBe('My courses: 2');
  });

  it('a failed enroll shows Could not enroll and brings the Enroll button back', async () => {
    const { enrollment, el, card, state, myCourses, refresh } = await renderShell();
    (card(4).querySelector('button') as HTMLButtonElement).click();
    await enrollment.enrollCall(0).reject(new Error('Course is full'));
    await refresh();
    expect(el.querySelector('[data-testid="error"]')?.textContent?.trim()).toBe('Could not enroll: Course is full');
    expect(state(4)).toBe('Enroll');
    expect(myCourses()).toBe('My courses: 1');
  });

  it('the header counts all my courses, whatever the catalog search shows', async () => {
    const { el, search, myCourses, enrollment, refresh, card } = await renderShell();
    (card(1).querySelector('button') as HTMLButtonElement).click();
    await enrollment.enrollCall(0).resolve();
    await refresh();
    await search('testing');
    expect([...el.querySelectorAll('[data-course]')].map((item) => item.querySelector('.title')?.textContent)).toEqual(['Testing Angular']);
    expect(myCourses()).toBe('My courses: 2');
  });
});
