import { Injectable } from '@angular/core';
import { BehaviorSubject, type Observable, distinctUntilChanged, map } from 'rxjs';

import { createMessages, type Message } from './messages';

@Injectable({ providedIn: 'root' })
export class InboxStore {
  private readonly subject = new BehaviorSubject<Message[]>(createMessages());

  readonly messages$: Observable<Message[]> = this.subject.asObservable();
  readonly unreadCount$: Observable<number> = this.messages$.pipe(
    map((list) => list.filter((m) => !m.read).length),
    distinctUntilChanged(),
  );

  get messages(): Message[] {
    return this.subject.value;
  }

  markRead(id: number): void {
    this.subject.next(this.messages.map((m) => (m.id === id && !m.read ? { ...m, read: true } : m)));
  }

  markAllRead(): void {
    this.subject.next(this.messages.map((m) => (m.read ? m : { ...m, read: true })));
  }

  archive(id: number): void {
    this.subject.next(this.messages.filter((m) => m.id !== id));
  }

  receive(message: Message): void {
    this.subject.next([message, ...this.messages]);
  }
}
