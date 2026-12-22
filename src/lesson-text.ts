import { Injectable } from '@angular/core';

/** Текст урока в редакторе автора. */
export interface LessonText {
  title: string;
  body: string;
}

/**
 * Сохранение урока. Сервера в StackBlitz нет, поэтому ответ собирается здесь же, с задержкой как у сети: 700 мс.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class LessonsApi {
  save(text: LessonText): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => (text.title.trim() ? resolve() : reject(new Error('Title is required'))), 700);
    });
  }
}

/**
 * Вопрос пользователю «да / нет». В браузере — window.confirm, в тестах его подменяют.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  ask(message: string): Promise<boolean> {
    return Promise.resolve(window.confirm(message));
  }
}
