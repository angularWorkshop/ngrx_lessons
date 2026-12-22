import { TestBed } from '@angular/core/testing';

import { SectionEditorComponent } from '../../src/section-editor.component';
import { SectionEditorService } from '../../src/section-editor.service';

const titlesOf = (lessons: readonly { title: string }[]) => lessons.map((lesson) => lesson.title);

function render() {
  const fixture = TestBed.createComponent(SectionEditorComponent);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const editor = TestBed.inject(SectionEditorService);
  const all = (testId: string) => [...el.querySelectorAll<HTMLElement>(`[data-testid="${testId}"]`)];
  const text = (testId: string) => el.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() ?? null;
  const titles = () => all('title').map((input) => (input as HTMLInputElement).value);
  const click = (target: HTMLElement | undefined) => {
    if (!target) throw new Error('The element to click is not on the page');
    target.click();
    fixture.detectChanges();
  };
  const settle = () => fixture.detectChanges();
  return { el, editor, all, text, titles, click, settle };
}

describe('SectionEditorService: every change gives the screen a new value', () => {
  it('add puts a new unpublished lesson at the end, and the page shows it without any click', () => {
    const { editor, titles, text, settle } = render();
    editor.add('  State in the URL ');
    editor.add('   ');
    settle();
    expect(editor.lessons().at(-1)).toEqual({ id: 5, title: 'State in the URL', published: false });
    expect(titles()).toEqual(['Why state matters', 'Signals recap', 'Derived state', 'Async data', 'State in the URL']);
    expect(text('published')).toBe('2 of 5 published');
  });

  it('a new lesson also appears in byTitle', () => {
    const { editor } = render();
    expect(titlesOf(editor.byTitle())).toEqual(['Async data', 'Derived state', 'Signals recap', 'Why state matters']);
    editor.add('Caching');
    expect(titlesOf(editor.byTitle())).toEqual(['Async data', 'Caching', 'Derived state', 'Signals recap', 'Why state matters']);
  });

  it('Publish updates the counter and the button text', () => {
    const { all, text, click } = render();
    expect(text('published')).toBe('2 of 4 published');
    click(all('publish')[1]);
    expect(text('published')).toBe('3 of 4 published');
    expect(all('publish')[1]?.textContent?.trim()).toBe('Unpublish');
  });

  it('reading byTitle does not reorder the lessons', () => {
    const { editor, titles, settle } = render();
    expect(titlesOf(editor.byTitle())[0]).toBe('Async data');
    settle();
    expect(titlesOf(editor.lessons())).toEqual(['Why state matters', 'Signals recap', 'Derived state', 'Async data']);
    expect(titles()).toEqual(['Why state matters', 'Signals recap', 'Derived state', 'Async data']);
  });
});

describe('SectionEditorService: undo sees the old state untouched', () => {
  it('a value read before rename keeps the old title, and undo brings it back', () => {
    const { editor } = render();
    const before = editor.lessons();
    editor.rename(2, 'Signals in 10 minutes');
    expect(editor.lessons()[1]?.title).toBe('Signals in 10 minutes');
    expect(before[1]?.title).toBe('Signals recap');
    editor.undo();
    expect(editor.lessons()[1]?.title).toBe('Signals recap');
  });

  it('Up swaps a lesson with the previous one, undo restores the order; the first lesson does not move', () => {
    const { editor } = render();
    editor.moveUp(1);
    expect(editor.canUndo()).toBe(false);
    editor.moveUp(3);
    expect(titlesOf(editor.lessons())).toEqual(['Why state matters', 'Derived state', 'Signals recap', 'Async data']);
    editor.undo();
    expect(titlesOf(editor.lessons())).toEqual(['Why state matters', 'Signals recap', 'Derived state', 'Async data']);
  });

  it('undo after Publish returns the old flag and the old counter', () => {
    const { editor } = render();
    editor.togglePublished(4);
    expect(editor.publishedCount()).toBe(3);
    editor.undo();
    expect(editor.lessons()[3]?.published).toBe(false);
    expect(editor.publishedCount()).toBe(2);
  });

  it('remove and several undos go back step by step until there is nothing to undo', () => {
    const { editor } = render();
    editor.remove(1);
    editor.add('Caching');
    expect(titlesOf(editor.lessons())).toEqual(['Signals recap', 'Derived state', 'Async data', 'Caching']);
    editor.undo();
    expect(titlesOf(editor.lessons())).toEqual(['Signals recap', 'Derived state', 'Async data']);
    editor.undo();
    expect(titlesOf(editor.lessons())).toEqual(['Why state matters', 'Signals recap', 'Derived state', 'Async data']);
    expect(editor.canUndo()).toBe(false);
    editor.undo();
    expect(editor.lessons()).toHaveLength(4);
  });
});

describe('SectionEditorComponent', () => {
  it('a title typed into the input goes through the service and can be undone with the Undo button', () => {
    const { el, editor, all, titles, click, settle } = render();
    expect((el.querySelector('[data-testid="undo"]') as HTMLButtonElement).disabled).toBe(true);
    const input = all('title')[0] as HTMLInputElement;
    input.value = 'Why state needs a home';
    input.dispatchEvent(new Event('change'));
    settle();
    expect(editor.lessons()[0]?.title).toBe('Why state needs a home');
    expect(editor.canUndo()).toBe(true);
    click(el.querySelector<HTMLElement>('[data-testid="undo"]') ?? undefined);
    expect(titles()[0]).toBe('Why state matters');
  });

  it('Up on the page moves the lesson and Undo puts it back', () => {
    const { el, all, titles, click } = render();
    click(all('up')[3]);
    expect(titles()).toEqual(['Why state matters', 'Signals recap', 'Async data', 'Derived state']);
    click(el.querySelector<HTMLElement>('[data-testid="undo"]') ?? undefined);
    expect(titles()).toEqual(['Why state matters', 'Signals recap', 'Derived state', 'Async data']);
  });
});
