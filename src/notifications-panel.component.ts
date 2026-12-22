import { Component, inject, type OnInit } from '@angular/core';

import { NOTIFICATIONS } from './notifications';

/**
 * Панель уведомлений: колокольчик со счётчиком и список. Она знает только токен NOTIFICATIONS,
 * поэтому при переезде не меняется.
 *
 * Этот файл менять не нужно.
 */
@Component({
  selector: 'app-notifications-panel',
  template: `
    <p data-testid="bell">Unread: {{ notifications.unreadCount() }}</p>
    @if (notifications.loading()) {
      <p data-testid="loading">Loading…</p>
    }
    @if (notifications.error(); as error) {
      <p data-testid="error">{{ error }}</p>
    }
    <button type="button" data-testid="read-all" (click)="notifications.markAllRead()">Mark all as read</button>
    <ul>
      @for (item of notifications.items(); track item.id) {
        <li [attr.data-id]="item.id" [class.unread]="!item.read">
          {{ item.text }}
          @if (!item.read) {
            <button type="button" (click)="notifications.markRead(item.id)">Read</button>
          }
        </li>
      }
    </ul>
  `,
})
export class NotificationsPanelComponent implements OnInit {
  protected readonly notifications = inject(NOTIFICATIONS);

  ngOnInit(): void {
    this.notifications.open();
  }
}
