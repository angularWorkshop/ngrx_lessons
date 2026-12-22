import { Injectable } from '@angular/core';

/**
 * Аналитика. Сервера в StackBlitz нет, поэтому событие просто печатается в консоль.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsApi {
  track(event: string, value: number): void {
    console.log(`[analytics] ${event}: ${value}`);
  }
}
