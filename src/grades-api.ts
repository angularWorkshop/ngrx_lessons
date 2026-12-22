import { Injectable } from '@angular/core';

export interface Grade {
  lesson: string;
  score: number;
}

const GRADES: Record<number, Grade[]> = {
  1: [
    { lesson: 'Signals', score: 90 },
    { lesson: 'Services', score: 70 },
  ],
  2: [{ lesson: 'Signals', score: 55 }],
  3: [],
};

/**
 * Оценки студентов. Сервера в StackBlitz нет: ответ приходит через 300–900 мс,
 * поэтому при быстром переключении ответы иногда приходят не по порядку.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class GradesApi {
  forStudent(studentId: number): Promise<Grade[]> {
    const delay = 300 + Math.random() * 600;
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const grades = GRADES[studentId];
        if (grades) resolve([...grades]);
        else reject(new Error(`Student ${studentId} not found`));
      }, delay);
    });
  }
}
