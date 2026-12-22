import { Injectable } from '@angular/core';

export interface LessonRow {
  id: number;
  title: string;
  /** Когда урок последний раз меняли на сервере. Сервер ставит сам, клиент не знает. */
  updatedAt: string;
}

/**
 * Уроки курса в редакторе автора. Сервера в StackBlitz нет, поэтому данные живут здесь же,
 * с задержкой как у сети: список 600 мс, сохранение 900 мс. Название «fail» сервер не принимает.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class LessonsApi {
  private rows: LessonRow[] = [
    { id: 1, title: 'What is state', updatedAt: '2026-12-01T10:00:00Z' },
    { id: 2, title: 'Service store', updatedAt: '2026-12-01T10:00:00Z' },
    { id: 3, title: 'Request race', updatedAt: '2026-12-01T10:00:00Z' },
  ];

  list(signal: AbortSignal): Promise<LessonRow[]> {
    return this.later(600, signal, () => this.rows.map((row) => ({ ...row })));
  }

  rename(id: number, title: string): Promise<LessonRow> {
    return this.later(900, undefined, () => {
      if (title === 'fail') throw new Error('Title rejected by the server');
      const row = { id, title, updatedAt: new Date().toISOString() };
      this.rows = this.rows.map((current) => (current.id === id ? row : current));
      return { ...row };
    });
  }

  private later<T>(ms: number, signal: AbortSignal | undefined, answer: () => T): Promise<T> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        try {
          resolve(answer());
        } catch (error) {
          reject(error);
        }
      }, ms);
      signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Request aborted', 'AbortError'));
      });
    });
  }
}
