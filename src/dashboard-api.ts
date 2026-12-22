import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import type { DashboardStats } from './dashboard.models';

/** Ошибка ответа сервера: HTTP-статус и текст. Статус 0 — сеть недоступна, ответа не было. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * API дашборда. Сервера в StackBlitz нет, ответ собирается здесь же с задержкой как у сети.
 * В тестах вместо него ненастоящий API: тест сам решает, чем и когда ответит каждая попытка.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class DashboardApi {
  loadStats(): Observable<DashboardStats> {
    return of({ activeStudents: 128, lessonsCompleted: 940 }).pipe(delay(500));
  }
}
