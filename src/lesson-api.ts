import { Injectable, InjectionToken } from '@angular/core';
import { Observable, map, timer } from 'rxjs';

export interface Lesson {
  id: number;
  title: string;
}

/** id урока открытой страницы. Его кладёт в providers маршрут урока. */
export const LESSON_ID = new InjectionToken<number>('LESSON_ID');

const TITLES: Record<number, string> = { 7: 'Signals and computed', 8: 'Effects', 12: 'Service stores' };

/**
 * API страницы урока. Сервера в StackBlitz нет: ответы собираются здесь же с задержкой как у сети.
 * join / leave отмечают, что студент открыл и закрыл урок; countViewers — сколько студентов сейчас на уроке.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class LessonApi {
  private readonly online = new Map<number, number>();

  getLesson(id: number): Promise<Lesson> {
    return new Promise((resolve, reject) =>
      setTimeout(() => {
        const title = TITLES[id];
        if (title) resolve({ id, title });
        else reject(new Error(`Lesson ${id} not found`));
      }, 300),
    );
  }

  join(id: number): void {
    this.online.set(id, (this.online.get(id) ?? 0) + 1);
  }

  leave(id: number): void {
    this.online.set(id, Math.max(0, (this.online.get(id) ?? 0) - 1));
  }

  countViewers(id: number): Observable<number> {
    return timer(200).pipe(map(() => this.online.get(id) ?? 0));
  }
}
