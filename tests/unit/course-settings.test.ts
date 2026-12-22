import { TestBed } from '@angular/core/testing';

import type { CourseSettings } from '../../src/course-settings';
import { CourseSettingsApi } from '../../src/course-settings-api';
import { CourseSettingsPageComponent } from '../../src/course-settings-page.component';
import { CourseSettingsStore } from '../../src/course-settings-store';
import { FakeCourseSettingsApi, flush } from './fake-api';

const ANGULAR: CourseSettings = { title: 'Angular basics', price: 49, level: 'beginner' };
const RXJS: CourseSettings = { title: 'RxJS in depth', price: 79, level: 'advanced' };

function setup() {
  const api = new FakeCourseSettingsApi();
  TestBed.configureTestingModule({ providers: [{ provide: CourseSettingsApi, useValue: api }] });
  const store = TestBed.inject(CourseSettingsStore);
  return { api, store };
}

async function loaded() {
  const ctx = setup();
  void ctx.store.load('angular-basics');
  await ctx.api.lastLoad().respond(ANGULAR);
  return ctx;
}

describe('CourseSettingsStore', () => {
  it('load puts the server settings into saved and draft, loading is on while it runs', async () => {
    const { api, store } = setup();
    void store.load('angular-basics');
    expect(store.loading()).toBe(true);
    expect(api.lastLoad().args.courseId).toBe('angular-basics');
    await api.lastLoad().respond(ANGULAR);
    expect(store.saved()).toEqual(ANGULAR);
    expect(store.draft()).toEqual(ANGULAR);
    expect(store.dirty()).toBe(false);
    expect(store.loading()).toBe(false);
  });

  it('update changes the draft, and dirty compares by value: a change typed and undone is not dirty', async () => {
    const { store } = await loaded();
    store.update({ ...ANGULAR, price: 59 });
    expect(store.draft().price).toBe(59);
    expect(store.dirty()).toBe(true);
    store.update({ ...ANGULAR });
    expect(store.dirty()).toBe(false);
  });

  it('update with the same values keeps the same draft object', async () => {
    const { store } = await loaded();
    store.update({ ...ANGULAR, title: 'Angular for beginners' });
    const before = store.draft();
    store.update({ ...ANGULAR, title: 'Angular for beginners' });
    expect(store.draft()).toBe(before);
  });

  it('reset brings the draft back to the saved settings', async () => {
    const { store } = await loaded();
    store.update({ ...ANGULAR, level: 'advanced' });
    store.reset();
    expect(store.draft()).toEqual(ANGULAR);
    expect(store.dirty()).toBe(false);
  });

  it('save sends the draft once at a time; the server answer becomes saved and draft', async () => {
    const { api, store } = await loaded();
    store.update({ ...ANGULAR, title: '  Angular 22  ' });
    void store.save();
    void store.save();
    expect(api.saves).toHaveLength(1);
    expect(api.lastSave().args).toEqual({ courseId: 'angular-basics', settings: { ...ANGULAR, title: '  Angular 22  ' } });
    expect(store.saving()).toBe(true);
    await api.lastSave().respond({ ...ANGULAR, title: 'Angular 22' });
    expect(store.saved().title).toBe('Angular 22');
    expect(store.draft().title).toBe('Angular 22');
    expect(store.dirty()).toBe(false);
    expect(store.saving()).toBe(false);
  });

  it('edits typed while saving stay in the draft and stay unsaved', async () => {
    const { api, store } = await loaded();
    store.update({ ...ANGULAR, price: 59 });
    void store.save();
    store.update({ ...ANGULAR, price: 69 });
    await api.lastSave().respond({ ...ANGULAR, price: 59 });
    expect(store.saved().price).toBe(59);
    expect(store.draft().price).toBe(69);
    expect(store.dirty()).toBe(true);
  });
});

describe('CourseSettingsFormComponent with the store', () => {
  async function render() {
    const ctx = setup();
    const original = ctx.store.update.bind(ctx.store);
    let updates = 0;
    // Guard: a form and a store that keep updating each other must fail fast, not hang.
    vi.spyOn(ctx.store, 'update').mockImplementation((settings) => {
      updates += 1;
      if (updates > 50) {
        throw new Error('store.update was called more than 50 times: the form and the store keep updating each other');
      }
      original(settings);
    });
    const fixture = TestBed.createComponent(CourseSettingsPageComponent);
    fixture.detectChanges();
    await ctx.api.lastLoad().respond(ANGULAR);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const field = <T extends HTMLElement>(testId: string) => el.querySelector(`[data-testid="${testId}"]`) as T;
    const text = (testId: string) => el.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() ?? null;
    const type = (testId: string, value: string) => {
      const input = field<HTMLInputElement>(testId);
      input.value = value;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const choose = (value: string) => {
      const select = field<HTMLSelectElement>('level');
      select.value = value;
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    };
    const refresh = async () => {
      await flush();
      fixture.detectChanges();
    };
    return { ...ctx, fixture, el, field, text, type, choose, refresh, updates: () => updates };
  }

  it('the loaded settings appear in the inputs, and loading them writes nothing to the store', async () => {
    const page = await render();
    expect(page.field<HTMLInputElement>('title').value).toBe('Angular basics');
    expect(page.field<HTMLInputElement>('price').value).toBe('49');
    expect(page.field<HTMLSelectElement>('level').value).toBe('beginner');
    expect(page.text('dirty')).toBeNull();
    expect(page.updates()).toBe(0);
  });

  it('every change in a field writes to the store once, and the preview follows', async () => {
    const page = await render();
    page.type('title', 'Angular basics 2');
    expect(page.updates()).toBe(1);
    expect(page.store.draft().title).toBe('Angular basics 2');
    expect(page.text('preview-title')).toBe('Angular basics 2');
    expect(page.text('dirty')).toBe('Unsaved changes');
    page.type('title', 'Angular basics 22');
    expect(page.updates()).toBe(2);
  });

  it('price and level write a number and a level to the store', async () => {
    const page = await render();
    page.type('price', '59');
    page.choose('advanced');
    expect(page.store.draft()).toEqual({ title: 'Angular basics', price: 59, level: 'advanced' });
    expect(page.text('preview-details')).toBe('59 USD · advanced');
    expect(page.updates()).toBe(2);
  });

  it('what the user is typing is not overwritten: a trailing space stays in the input', async () => {
    const page = await render();
    page.type('title', 'Angular basics ');
    expect(page.field<HTMLInputElement>('title').value).toBe('Angular basics ');
    expect(page.store.draft().title).toBe('Angular basics ');
    page.type('title', 'Angular basics 2');
    expect(page.store.draft().title).toBe('Angular basics 2');
  });

  it('Reset puts the saved values back into the inputs without writing to the store', async () => {
    const page = await render();
    page.type('title', 'Draft title');
    page.choose('intermediate');
    expect(page.updates()).toBe(2);
    page.field<HTMLButtonElement>('reset').click();
    page.fixture.detectChanges();
    expect(page.field<HTMLInputElement>('title').value).toBe('Angular basics');
    expect(page.field<HTMLSelectElement>('level').value).toBe('beginner');
    expect(page.updates()).toBe(2);
    expect(page.text('dirty')).toBeNull();
    expect(page.field<HTMLButtonElement>('reset').disabled).toBe(true);
    expect(page.field<HTMLButtonElement>('save').disabled).toBe(true);
  });

  it('after Save the inputs show what the server stored and Unsaved changes disappears', async () => {
    const page = await render();
    page.type('title', '  Angular 22  ');
    expect(page.field<HTMLButtonElement>('save').disabled).toBe(false);
    page.field<HTMLButtonElement>('save').closest('form')?.dispatchEvent(new Event('submit'));
    page.fixture.detectChanges();
    expect(page.api.saves).toHaveLength(1);
    expect(page.field<HTMLButtonElement>('save').disabled).toBe(true);
    await page.api.lastSave().respond({ ...ANGULAR, title: 'Angular 22' });
    await page.refresh();
    expect(page.field<HTMLInputElement>('title').value).toBe('Angular 22');
    expect(page.text('dirty')).toBeNull();
    expect(page.updates()).toBe(1);
  });

  it('loading another course replaces the values in the form', async () => {
    const page = await render();
    void page.store.load('rxjs-in-depth');
    await page.api.lastLoad().respond(RXJS);
    page.fixture.detectChanges();
    expect(page.field<HTMLInputElement>('title').value).toBe('RxJS in depth');
    expect(page.field<HTMLInputElement>('price').value).toBe('79');
    expect(page.field<HTMLSelectElement>('level').value).toBe('advanced');
    expect(page.text('preview-title')).toBe('RxJS in depth');
    expect(page.updates()).toBe(0);
  });
});
