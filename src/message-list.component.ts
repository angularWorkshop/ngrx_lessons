import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { InboxStore } from './inbox-store';

/**
 * Список сообщений.
 *
 * TODO: найди и исправь ошибки. Правила — в задании к уроку.
 */
@Component({
  selector: 'app-message-list',
  imports: [AsyncPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p data-testid="unread">Unread: {{ store.unreadCount$ | async }}</p>
    <button data-testid="mark-all" (click)="store.markAllRead()">Mark all read</button>
    <ul>
      @for (message of store.messages$ | async; track message.id) {
        <li data-testid="message" [class.unread]="!message.read">
          {{ message.from }}: {{ message.subject }}
          @if (!message.read) {
            <button [attr.data-testid]="'read-' + message.id" (click)="markRead(message.id)">Mark read</button>
          }
          <button [attr.data-testid]="'archive-' + message.id" (click)="store.archive(message.id)">Archive</button>
        </li>
      }
    </ul>
  `,
})
export class MessageListComponent {
  protected readonly store = inject(InboxStore);

  protected markRead(id: number): void {
    const list = this.store.messages$.value;
    const message = list.find((m) => m.id === id);
    if (message) message.read = true;
    this.store.messages$.next(list);
  }
}
