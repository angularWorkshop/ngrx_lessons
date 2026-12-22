import { Injectable } from '@angular/core';

export interface Assignment {
  id: number;
  title: string;
  due: string;
}

const ASSIGNMENTS: Assignment[] = [
  { id: 1, title: 'Build a counter with signals', due: '2027-01-10' },
  { id: 2, title: 'Move the cart into a service', due: '2027-01-17' },
  { id: 3, title: 'Fix the request race', due: '2027-01-24' },
];

/**
 * Домашние задания курса. Сервера в StackBlitz нет, поэтому ответ собирается здесь же,
 * с задержкой как у сети, а каждый третий запрос падает, чтобы было видно ошибку.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class AssignmentsApi {
  private calls = 0;

  list(): Promise<Assignment[]> {
    this.calls++;
    const fail = this.calls % 3 === 0;
    return new Promise((resolve, reject) => {
      setTimeout(() => (fail ? reject(new Error('Server unavailable')) : resolve([...ASSIGNMENTS])), 600);
    });
  }
}
