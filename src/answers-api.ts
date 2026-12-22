import { Injectable } from '@angular/core';

/**
 * Ответ студента на домашнее задание. Сервера в StackBlitz нет, поэтому ответ собирается здесь же,
 * с задержкой как у сети: 600 мс.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class AnswersApi {
  save(text: string): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => (text.length <= 5000 ? resolve() : reject(new Error('Answer is too long'))), 600);
    });
  }
}
