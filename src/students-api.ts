import { Injectable } from '@angular/core';

export interface Student {
  id: number;
  name: string;
  email: string;
  progress: number;
}

const GROUPS: Record<number, Student[]> = {
  1: [
    { id: 11, name: 'Anna Petrova', email: 'anna@example.com', progress: 80 },
    { id: 12, name: 'Boris Kim', email: 'boris@example.com', progress: 45 },
    { id: 13, name: 'Maria Ivanova', email: 'maria@example.com', progress: 100 },
  ],
  2: [{ id: 21, name: 'Dmitry Anisimov', email: 'dmitry@example.com', progress: 10 }],
};

/**
 * Студенты учебной группы. Сервера в StackBlitz нет: ответ собирается здесь же с задержкой как у сети.
 * Этот файл менять не нужно.
 */
@Injectable({ providedIn: 'root' })
export class StudentsApi {
  listGroup(groupId: number): Promise<Student[]> {
    return new Promise((resolve) => setTimeout(() => resolve(GROUPS[groupId] ?? []), 300));
  }
}
