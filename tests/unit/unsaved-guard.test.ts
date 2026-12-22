import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { LessonDraft } from '../../src/lesson-draft';
import { LessonEditorComponent } from '../../src/lesson-editor.component';
import { ConfirmService, LessonsApi, type LessonText } from '../../src/lesson-text';
import { LEAVE_MESSAGE, unsavedChangesGuard } from '../../src/unsaved-changes.guard';
import { FakeConfirm, FakeLessonsApi, flush } from './fakes';

const SIGNALS: LessonText = { title: 'Signals', body: 'A signal holds a value.' };

describe('LessonDraft', () => {
  function setup() {
    const api = new FakeLessonsApi();
    TestBed.configureTestingModule({ providers: [LessonDraft, { provide: LessonsApi, useValue: api }] });
    const draft = TestBed.inject(LessonDraft);
    draft.load(SIGNALS);
    return { api, draft };
  }

  it('after load the draft equals the saved text and is not dirty', () => {
    const { draft } = setup();
    expect(draft.draft()).toEqual(SIGNALS);
    expect(draft.dirty()).toBe(false);
  });

  it('an edit makes the draft dirty; editing it back to the saved text makes it clean again', () => {
    const { draft } = setup();
    draft.edit({ title: 'Signals and computed' });
    expect(draft.dirty()).toBe(true);
    draft.edit({ title: 'Signals' });
    expect(draft.dirty()).toBe(false);
  });

  it('save sends the draft, saving is true until the answer, then the draft is clean; a clean draft sends nothing', async () => {
    const { api, draft } = setup();
    await draft.save();
    expect(api.saves).toHaveLength(0);
    draft.edit({ body: 'A signal holds a value and notifies readers.' });
    void draft.save();
    void draft.save();
    expect(api.saves).toHaveLength(1);
    expect(api.call(0).text).toEqual({ title: 'Signals', body: 'A signal holds a value and notifies readers.' });
    expect(draft.saving()).toBe(true);
    await api.call(0).resolve();
    expect(draft.saving()).toBe(false);
    expect(draft.dirty()).toBe(false);
  });

  it('an edit made while saving stays unsaved after the save', async () => {
    const { api, draft } = setup();
    draft.edit({ title: 'Signals 1' });
    void draft.save();
    draft.edit({ title: 'Signals 2' });
    await api.call(0).resolve();
    expect(draft.saved().title).toBe('Signals 1');
    expect(draft.dirty()).toBe(true);
  });

  it('a failed save keeps the draft dirty and shows the error; discard returns the saved text', async () => {
    const { api, draft } = setup();
    draft.edit({ title: '' });
    void draft.save();
    await api.call(0).reject(new Error('Title is required'));
    expect(draft.dirty()).toBe(true);
    expect(draft.saveError()).toBe('Title is required');
    draft.discard();
    expect(draft.draft()).toEqual(SIGNALS);
    expect(draft.dirty()).toBe(false);
  });
});

@Component({ selector: 'app-lessons-list', template: '<p>Lessons</p>' })
class LessonsListComponent {}

async function openEditor() {
  const api = new FakeLessonsApi();
  const confirm = new FakeConfirm();
  TestBed.configureTestingModule({
    providers: [
      provideRouter(
        [
          {
            path: 'edit',
            component: LessonEditorComponent,
            canDeactivate: [unsavedChangesGuard],
            resolve: { lesson: () => SIGNALS },
          },
          { path: 'lessons', component: LessonsListComponent },
        ],
        withComponentInputBinding(),
      ),
      { provide: LessonsApi, useValue: api },
      { provide: ConfirmService, useValue: confirm },
    ],
  });
  const harness = await RouterTestingHarness.create('/edit');
  const router = TestBed.inject(Router);
  const editor = () => {
    const debug = harness.routeDebugElement;
    if (!debug) throw new Error('No page on screen');
    return debug.componentInstance as LessonEditorComponent;
  };
  const el = () => harness.routeNativeElement as HTMLElement;
  const type = (label: string, text: string) => {
    const field = el().querySelector(`[aria-label="${label}"]`) as HTMLInputElement | HTMLTextAreaElement;
    field.value = text;
    field.dispatchEvent(new Event('input'));
    harness.detectChanges();
  };
  const leave = async () => {
    await router.navigateByUrl('/lessons');
    harness.detectChanges();
  };
  return { api, confirm, harness, router, editor, el, type, leave };
}

describe('unsavedChangesGuard', () => {
  it('without changes the page is left without a question', async () => {
    const { confirm, router, leave } = await openEditor();
    await leave();
    expect(confirm.questions).toEqual([]);
    expect(router.url).toBe('/lessons');
  });

  it('with changes it asks once; No keeps the page and the draft, Yes leaves', async () => {
    const { confirm, harness, router, editor, type, leave } = await openEditor();
    type('Title', 'Signals in depth');
    expect(editor().hasUnsavedChanges()).toBe(true);
    await leave();
    expect(confirm.questions).toEqual([LEAVE_MESSAGE]);
    expect(router.url).toBe('/edit');
    expect(harness.routeDebugElement?.injector.get(LessonDraft).draft().title).toBe('Signals in depth');
    confirm.answer = true;
    await leave();
    expect(confirm.questions).toHaveLength(2);
    expect(router.url).toBe('/lessons');
  });

  it('after a successful save the page is left without a question', async () => {
    const { api, confirm, router, el, harness, type, leave } = await openEditor();
    type('Body', 'New body');
    (el().querySelector('[data-testid="save"]') as HTMLButtonElement).click();
    await api.call(0).resolve();
    harness.detectChanges();
    await leave();
    expect(confirm.questions).toEqual([]);
    expect(router.url).toBe('/lessons');
  });
});

describe('LessonEditorComponent', () => {
  it('loads the lesson from the route; Save and Discard are disabled until something changes; Unsaved changes shows', async () => {
    const { el, type } = await openEditor();
    const button = (id: string) => el().querySelector(`[data-testid="${id}"]`) as HTMLButtonElement;
    expect((el().querySelector('[aria-label="Title"]') as HTMLInputElement).value).toBe('Signals');
    expect(button('save').disabled).toBe(true);
    expect(button('discard').disabled).toBe(true);
    expect(el().querySelector('[data-testid="unsaved"]')).toBeNull();
    type('Title', 'Signals!');
    expect(button('save').disabled).toBe(false);
    expect(el().querySelector('[data-testid="unsaved"]')?.textContent).toContain('Unsaved changes');
  });

  it('closing the tab with unsaved changes is prevented, without changes it is not', async () => {
    const { type } = await openEditor();
    const closeTab = () => {
      const event = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(closeTab()).toBe(false);
    type('Title', 'Signals!');
    expect(closeTab()).toBe(true);
    await flush();
  });
});
