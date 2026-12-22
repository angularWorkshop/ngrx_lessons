import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import type { Notification } from './notifications';

const ITEMS: Notification[] = [
  { id: 1, text: 'New lesson: Signals in services', read: false },
  { id: 2, text: 'Your homework was reviewed', read: false },
  { id: 3, text: 'Course certificate is ready', read: true },
];

/**
 * API уведомлений. Сервера в StackBlitz нет, поэтому ответ собирается здесь же, с задержкой как у сети.
 * В тестах вместо него ненастоящий API, которому тест сам говорит, когда и чем ответить.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class NotificationsApi {
  list(): Observable<Notification[]> {
    return of(ITEMS).pipe(delay(500));
  }

  markRead(id: number): Observable<void> {
    return of(undefined).pipe(delay(300 + id));
  }

  markAllRead(): Observable<void> {
    return of(undefined).pipe(delay(400));
  }
}
