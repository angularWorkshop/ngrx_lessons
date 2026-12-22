import { Injectable } from '@angular/core';
import { BehaviorSubject, type Observable, map } from 'rxjs';

import { createMessages, type Message } from './messages';

/**
 * Стор почты курса.
 *
 * TODO: найди и исправь ошибки. Счётчик непрочитанных врёт, вкладка браузера показывает
 * старое число, а «Mark all read» иногда не обновляет страницу. Ошибки есть и здесь,
 * и в обоих компонентах. Правила — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class InboxStore {
  readonly messages$ = new BehaviorSubject<Message[]>(createMessages());

  readonly unreadCount$: Observable<number> = this.messages$.pipe(map((list) => list.filter((m) => !m.read).length));

  get messages(): Message[] {
    return this.messages$.value;
  }

  markRead(id: number): void {
    this.messages$.next(this.messages.map((m) => (m.id === id && !m.read ? { ...m, read: true } : m)));
  }

  markAllRead(): void {
    const list = this.messages;
    for (const message of list) message.read = true;
    this.messages$.next(list);
  }

  archive(id: number): void {
    const list = this.messages;
    const index = list.findIndex((m) => m.id === id);
    if (index >= 0) list.splice(index, 1);
    this.messages$.next(list);
  }

  receive(message: Message): void {
    this.messages$.next([message, ...this.messages]);
  }
}
