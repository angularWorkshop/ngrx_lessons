import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { InboxStore } from './inbox-store';

/** Пишет число непрочитанных во вкладку браузера: «(2) Inbox». */
@Component({
  selector: 'app-title-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
export class TitleBadgeComponent {
  constructor() {
    inject(InboxStore)
      .unreadCount$.pipe(takeUntilDestroyed())
      .subscribe((count) => (document.title = count > 0 ? `(${count}) Inbox` : 'Inbox'));
  }
}
