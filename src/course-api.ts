import { Injectable } from '@angular/core';

export interface Section {
  id: number;
  title: string;
}

export interface Lesson {
  id: number;
  sectionId: number;
  title: string;
}

export interface CourseOutline {
  sections: Section[];
  lessons: Lesson[];
}

/**
 * Структура курса для редактора. Сервера в StackBlitz нет: ответ собирается здесь же с задержкой как у сети.
 * id разделов и id уроков независимы: раздел 1 и урок 1 — разные вещи.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class CourseApi {
  loadOutline(courseId: number): Promise<CourseOutline> {
    return new Promise((resolve) =>
      setTimeout(
        () =>
          resolve({
            sections: [
              { id: 1, title: `Course ${courseId}: basics` },
              { id: 2, title: 'Signals' },
            ],
            lessons: [
              { id: 1, sectionId: 1, title: 'Setup' },
              { id: 2, sectionId: 2, title: 'signal and computed' },
              { id: 3, sectionId: 2, title: 'effect' },
            ],
          }),
        300,
      ),
    );
  }
}
