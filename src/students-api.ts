import { Injectable } from '@angular/core';
import { type Observable, map, timer } from 'rxjs';

export interface Group {
  id: number;
  name: string;
}

export interface Student {
  id: number;
  name: string;
}

export const GROUPS: Group[] = [
  { id: 1, name: 'Group A' },
  { id: 2, name: 'Group B' },
  { id: 3, name: 'Group C' },
];

const STUDENTS: Record<number, Student[]> = {
  1: [
    { id: 11, name: 'Anna Petrova' },
    { id: 12, name: 'Ivan Sokolov' },
    { id: 13, name: 'Maria Lebedeva' },
  ],
  2: [
    { id: 21, name: 'Oleg Smirnov' },
    { id: 22, name: 'Daria Volkova' },
  ],
  3: [{ id: 31, name: 'Pavel Orlov' }],
};

/**
 * Список студентов группы. Сервера в StackBlitz нет, ответ собирается здесь же.
 * Большая группа отвечает дольше: «Group A» — 900 мс, «Group B» — 600 мс, «Group C» — 300 мс.
 * Метод возвращает Observable, как HttpClient: отписка отменяет запрос.
 *
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class StudentsApi {
  getStudents(groupId: number): Observable<Student[]> {
    const students = STUDENTS[groupId] ?? [];
    return timer(students.length * 300).pipe(map(() => students.map((s) => ({ ...s }))));
  }
}
