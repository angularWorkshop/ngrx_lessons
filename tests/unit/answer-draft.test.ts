import { TestBed } from '@angular/core/testing';

import { AUTOSAVE_DELAY_MS, AnswerDraft } from '../../src/answer-draft';
import { AnswerEditorComponent } from '../../src/answer-editor.component';
import { AnswersApi } from '../../src/answers-api';
import { FakeAnswersApi, flush } from './fake-api';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function setup(text = 'Signals hold values.') {
  const api = new FakeAnswersApi();
  TestBed.configureTestingModule({ providers: [AnswerDraft, { provide: AnswersApi, useValue: api }] });
  const draft = TestBed.inject(AnswerDraft);
  draft.load(text);
  /** Moves the fake clock and lets promises settle. A save loop fails here fast: Vitest stops after 10 000 timers. */
  const wait = async (ms: number) => {
    await vi.advanceTimersByTimeAsync(ms);
    await flush();
  };
  return { api, draft, wait };
}

describe('AnswerDraft: delay', () => {
  it('the delay is one second', () => {
    expect(AUTOSAVE_DELAY_MS).toBe(1000);
  });

  it('after load nothing is saved and the status is saved', async () => {
    const { api, draft, wait } = setup();
    await wait(5000);
    expect(api.saves).toHaveLength(0);
    expect(draft.status()).toBe('saved');
  });

  it('an edit is pending and goes to the server one second after the last keystroke', async () => {
    const { api, draft, wait } = setup();
    draft.edit('Signals hold values');
    expect(draft.status()).toBe('pending');
    await wait(999);
    expect(api.saves).toHaveLength(0);
    await wait(1);
    expect(api.texts()).toEqual(['Signals hold values']);
    expect(draft.status()).toBe('saving');
    await api.call(0).resolve();
    expect(draft.status()).toBe('saved');
  });

  it('each keystroke within the delay restarts it: one save with the last text', async () => {
    const { api, draft, wait } = setup('');
    draft.edit('S');
    await wait(600);
    draft.edit('Si');
    await wait(600);
    draft.edit('Sig');
    await wait(999);
    expect(api.saves).toHaveLength(0);
    await wait(1);
    expect(api.texts()).toEqual(['Sig']);
  });

  it('a long typing session leaves one timer and saves once at the end', async () => {
    const { api, draft, wait } = setup('');
    for (let i = 1; i <= 30; i++) {
      draft.edit('x'.repeat(i));
      await wait(200);
    }
    expect(api.saves).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(1);
    await wait(AUTOSAVE_DELAY_MS);
    expect(api.texts()).toEqual(['x'.repeat(30)]);
  });

  it('editing back to the saved text sends nothing', async () => {
    const { api, draft, wait } = setup('Signals');
    draft.edit('Signals!');
    draft.edit('Signals');
    expect(draft.status()).toBe('saved');
    await wait(2000);
    expect(api.saves).toHaveLength(0);
  });
});

describe('AnswerDraft: saves in flight', () => {
  it('edits during a save wait for it: then one more save with the latest text, never two at once', async () => {
    const { api, draft, wait } = setup('');
    draft.edit('one');
    await wait(1000);
    draft.edit('one two');
    await wait(1000);
    draft.edit('one two three');
    await wait(1000);
    expect(api.texts()).toEqual(['one']);
    await api.call(0).resolve();
    await wait(0);
    expect(api.texts()).toEqual(['one', 'one two three']);
    await api.call(1).resolve();
    expect(draft.savedText()).toBe('one two three');
    expect(draft.status()).toBe('saved');
  });

  it('an error shows in the status; the next edit is saved again after the delay', async () => {
    const { api, draft, wait } = setup('');
    draft.edit('answer');
    await wait(1000);
    await api.call(0).reject(new Error('Server unavailable'));
    expect(draft.status()).toBe('error');
    expect(draft.saveError()).toBe('Server unavailable');
    expect(draft.dirty()).toBe(true);
    draft.edit('answer!');
    expect(draft.status()).toBe('pending');
    await wait(1000);
    expect(api.texts()).toEqual(['answer', 'answer!']);
  });

  it('saveNow saves at once and cancels the waiting timer', async () => {
    const { api, draft, wait } = setup('');
    draft.edit('now');
    void draft.saveNow();
    expect(api.texts()).toEqual(['now']);
    await api.call(0).resolve();
    await wait(2000);
    expect(api.saves).toHaveLength(1);
  });
});

describe('AnswerEditorComponent', () => {
  function render() {
    const api = new FakeAnswersApi();
    TestBed.configureTestingModule({ providers: [{ provide: AnswersApi, useValue: api }] });
    const fixture = TestBed.createComponent(AnswerEditorComponent);
    fixture.componentRef.setInput('answer', 'Draft');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const status = () => el.querySelector('[data-testid="status"]')?.textContent?.trim();
    const type = (text: string) => {
      const area = el.querySelector('textarea') as HTMLTextAreaElement;
      area.value = text;
      area.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const wait = async (ms: number) => {
      await vi.advanceTimersByTimeAsync(ms);
      await flush();
      fixture.detectChanges();
    };
    return { api, fixture, status, type, wait };
  }

  it('the status line follows the draft: saved, unsaved, saving, error', async () => {
    const { api, fixture, status, type, wait } = render();
    expect(status()).toBe('All changes saved');
    type('Draft 2');
    expect(status()).toBe('Unsaved changes…');
    await wait(1000);
    expect(status()).toBe('Saving…');
    await api.call(0).reject(new Error('Server unavailable'));
    fixture.detectChanges();
    expect(status()).toBe('Could not save: Server unavailable');
  });

  it('closing the editor with unsaved changes saves them at once', async () => {
    const { api, fixture, type } = render();
    type('Last words');
    fixture.destroy();
    expect(api.texts()).toEqual(['Last words']);
  });
});
