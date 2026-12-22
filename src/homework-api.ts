import { Injectable } from '@angular/core';
import { Observable, map, timer } from 'rxjs';

export interface Submission {
  id: number;
  student: string;
  /** null — работа сдана, но ещё не проверена */
  score: number | null;
}

const SUBMISSIONS: Record<number, Submission[]> = {
  1: [
    { id: 1, student: 'Anna Petrova', score: 92 },
    { id: 2, student: 'Boris Kim', score: null },
    { id: 3, student: 'Maria Ivanova', score: 77 },
  ],
  2: [
    { id: 4, student: 'Dmitry Anisimov', score: null },
    { id: 5, student: 'Olga Smirnova', score: 65 },
  ],
  3: [],
};

/**
 * Сданные домашние задания группы. Сервера в StackBlitz нет: ответ приходит через 300–900 мс,
 * поэтому при быстром переключении групп ответы иногда приходят не по порядку.
 * Отписка от Observable отменяет запрос.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class HomeworkApi {
  submissions(groupId: number): Observable<Submission[]> {
    return timer(300 + Math.random() * 600).pipe(
      map(() => {
        const list = SUBMISSIONS[groupId];
        if (!list) throw new Error(`Group ${groupId} not found`);
        return list.map((submission) => ({ ...submission }));
      }),
    );
  }
}
