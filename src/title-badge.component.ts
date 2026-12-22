import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { InboxStore } from './inbox-store';

/**
 * Пишет число непрочитанных во вкладку браузера: «(2) Inbox».
 *
 * TODO: найди и исправь ошибку. Правила — в задании к уроку.
 */
@Component({
  selector: 'app-title-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
export class TitleBadgeComponent {
  constructor() {
    inject(InboxStore).unreadCount$.subscribe((count) => (document.title = count > 0 ? `(${count}) Inbox` : 'Inbox'));
  }
}
