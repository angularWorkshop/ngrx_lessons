import { TestBed } from '@angular/core/testing';
import type { Observable } from 'rxjs';

import { InboxStore } from '../../src/inbox-store';
import { MessageListComponent } from '../../src/message-list.component';
import { TitleBadgeComponent } from '../../src/title-badge.component';

function record<T>(stream: Observable<T>): T[] {
  const values: T[] = [];
  stream.subscribe((v) => values.push(v));
  return values;
}

const unreadIds = (store: InboxStore) => store.messages.filter((m) => !m.read).map((m) => m.id);

describe('InboxStore: closed state', () => {
  it('messages$ and unreadCount$ are read-only streams', () => {
    const store = TestBed.inject(InboxStore);
    expect('next' in store.messages$).toBe(false);
    expect('next' in store.unreadCount$).toBe(false);
  });

  it('markRead replaces only that message and leaves the old list and objects untouched', () => {
    const store = TestBed.inject(InboxStore);
    const before = store.messages;
    const [first, second] = before;
    store.markRead(1);
    expect(store.messages).not.toBe(before);
    expect(first?.read).toBe(false);
    expect(store.messages[0]).toEqual({ ...first, read: true });
    expect(store.messages[1]).toBe(second);
  });

  it('markAllRead creates new objects for unread messages and keeps the old ones as they were', () => {
    const store = TestBed.inject(InboxStore);
    const before = store.messages;
    store.markAllRead();
    expect(unreadIds(store)).toEqual([]);
    expect(before.filter((m) => !m.read).map((m) => m.id)).toEqual([1, 3]);
    expect(store.messages[1]).toBe(before[1]);
  });

  it('archive and receive build a new list and never change the old one', () => {
    const store = TestBed.inject(InboxStore);
    const before = store.messages;
    store.archive(2);
    expect(store.messages.map((m) => m.id)).toEqual([1, 3, 4]);
    expect(before.map((m) => m.id)).toEqual([1, 2, 3, 4]);
    const afterArchive = store.messages;
    store.receive({ id: 5, from: 'Pavel', subject: 'Slides are ready', read: false });
    expect(store.messages.map((m) => m.id)).toEqual([5, 1, 3, 4]);
    expect(afterArchive.map((m) => m.id)).toEqual([1, 3, 4]);
  });

  it('unreadCount$ emits only when the count changes', () => {
    const store = TestBed.inject(InboxStore);
    const counts = record(store.unreadCount$);
    store.archive(2);
    store.markRead(1);
    store.markRead(1);
    store.receive({ id: 5, from: 'Pavel', subject: 'Slides are ready', read: true });
    store.markAllRead();
    expect(counts).toEqual([2, 1, 0]);
  });
});

describe('MessageListComponent', () => {
  function render() {
    const fixture = TestBed.createComponent(MessageListComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const find = (testId: string) => el.querySelector<HTMLElement>(`[data-testid="${testId}"]`);
    const click = (testId: string) => {
      find(testId)?.click();
      fixture.detectChanges();
    };
    const rows = () => el.querySelectorAll('[data-testid="message"]').length;
    return { find, click, rows, store: TestBed.inject(InboxStore) };
  }

  it('Mark read goes through the store: a new state, the counter and the button update', () => {
    const page = render();
    const before = page.store.messages;
    expect(page.find('unread')?.textContent?.trim()).toBe('Unread: 2');
    page.click('read-3');
    expect(page.find('unread')?.textContent?.trim()).toBe('Unread: 1');
    expect(page.find('read-3')).toBeNull();
    expect(before[2]?.read).toBe(false);
    expect(page.store.messages).not.toBe(before);
  });

  it('Mark all read and Archive update the page', () => {
    const page = render();
    page.click('mark-all');
    expect(page.find('unread')?.textContent?.trim()).toBe('Unread: 0');
    expect(page.find('read-1')).toBeNull();
    page.click('archive-4');
    expect(page.rows()).toBe(3);
  });
});

describe('TitleBadgeComponent', () => {
  it('writes the unread count into the tab title and follows the store', () => {
    const fixture = TestBed.createComponent(TitleBadgeComponent);
    fixture.detectChanges();
    const store = TestBed.inject(InboxStore);
    expect(document.title).toBe('(2) Inbox');
    store.markRead(1);
    expect(document.title).toBe('(1) Inbox');
    store.markAllRead();
    expect(document.title).toBe('Inbox');
  });

  it('stops listening to the store after it is destroyed', () => {
    const fixture = TestBed.createComponent(TitleBadgeComponent);
    fixture.detectChanges();
    const store = TestBed.inject(InboxStore);
    fixture.destroy();
    document.title = 'Course page';
    store.markRead(1);
    expect(document.title).toBe('Course page');
  });
});
